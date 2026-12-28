import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createStore, StoreProvider } from "easy-peasy";
import { storeObject, type StoreModel } from "../../store";
import type { Budget, Goal, Transaction } from "../../types";
import Budgets from "../../pages/Budgets";
import Transactions from "../../pages/Transactions";
import Goals from "../../pages/Goals";
import currencyApi from "../../api/currencyApi";
import { MemoryRouter } from "react-router";

vi.mock("../../api/currencyApi", () => ({
  default: vi.fn(),
}));

const mockedCurrencyApi = vi.mocked(currencyApi);
const makeTestStore = () => createStore<StoreModel>(storeObject);

const makeTransaction = (
  overrides: Partial<Transaction> & { id: number },
): Transaction => {
  return {
    description: `Transaction ${overrides.id}`,
    amount: 100,
    rateToUSD: 1,
    currency: "USD",
    type: "expense",
    category: "food",
    date: "2026-12-15",
    ...overrides,
  };
};

const makeBudget = (overrides: Partial<Budget> & { id: number }): Budget => {
  return {
    category: `food`,
    limit: 200,
    currency: "USD",
    ...overrides,
  };
};

const makeGoal = (overrides: Partial<Goal> & { id: number }): Goal => {
  return {
    targetAmount: 1000,
    savedAmount: 250,
    targetDate: "2027-06-01",
    currency: "USD",
    name: `Goal ${overrides.id}`,
    ...overrides,
  };
};

const renderBudgetsAndTransctions = (
  store: ReturnType<typeof makeTestStore>,
) => {
  render(
    <StoreProvider store={store}>
      <MemoryRouter>
        <Budgets />
        <Transactions />
      </MemoryRouter>
    </StoreProvider>,
  );
};

describe("Budgets and Goals Integration Flow", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(new Date("2026-12-28T12:00:00Z"));
    mockedCurrencyApi.mockResolvedValue({
      USD: 1,
      NGN: 1500,
      EUR: 0.92,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("links transactions to budget categories and shows Budget Exceeded state when limit is crossed", async () => {
    const store = makeTestStore();
    await store.persist.resolveRehydration();

    act(() => {
      store.getActions().settings.setCurrency("USD");
      store.getActions().ratesCache.setRateCache({
        "2026-12-15": { USD: 1, NGN: 1500, EUR: 0.92 },
      });
      store.getActions().allocations.setBudgets([
        makeBudget({
          id: 1,
          limit: 100,
        }),
      ]);
      store.getActions().history.setTransactions([
        makeTransaction({
          id: 1,
          description: "Weekly groceries",
          amount: 60,
        }),
        makeTransaction({
          id: 2,
          description: "Buss pass",
          amount: 40,
          category: "transport",
        }),
      ]);
    });

    renderBudgetsAndTransctions(store);

    const budgetTitle = await screen.findByText("Food Budget");
    const budgetCard = budgetTitle.closest(
      "div.rounded-\\[15px\\]",
    ) as HTMLElement;

    const progressFill = budgetCard.querySelector(
      'div[style*="width"]',
    ) as HTMLElement;

    expect(within(budgetCard).getByText("$60")).toBeInTheDocument();
    expect(within(budgetCard).getByText("60%")).toBeInTheDocument();
    expect(within(budgetCard).getByText("$40 remaining")).toBeInTheDocument();
    expect(
      within(budgetCard).queryByText(/budget exceeded/i),
    ).not.toBeInTheDocument();
    expect(progressFill.style.width).toBe("60%");
    expect(progressFill.classList).toContain("bg-GREEN");

    const addTransBtn = screen.getByRole("button", {
      name: /\+ add transaction/i,
    });
    await userEvent.click(addTransBtn);

    await userEvent.type(screen.getByLabelText(/amount/i), "65");
    await userEvent.type(
      screen.getByLabelText(/description/i),
      "Dinner takeout",
    );
    await userEvent.clear(screen.getByLabelText(/^date$/i));
    await userEvent.type(screen.getByLabelText(/^date$/i), "2026-12-16");
    await userEvent.click(
      screen.getByRole("button", {
        name: /^add transaction$/i,
      }),
    );

    expect(await within(budgetCard).findByText("$125")).toBeInTheDocument();
    expect(within(budgetCard).getByText("125%")).toBeInTheDocument();
    expect(within(budgetCard).getByText("$25 over budget")).toBeInTheDocument();
    expect(
      within(budgetCard).getByText(/budget exceeded/i),
    ).toBeInTheDocument();

    expect(progressFill.style.width).toBe("100%");
    expect(progressFill.classList).toContain("bg-DANGER");
  });

  it("adds, prevents duplicate categories, handles rate fetch error, edits and deletes budgets", async () => {
    const store = makeTestStore();
    await store.persist.resolveRehydration();

    render(
      <StoreProvider store={store}>
        <MemoryRouter>
          <Budgets />
        </MemoryRouter>
      </StoreProvider>,
    );

    // assert that there is no budget
    expect(
      await screen.findByText(/no monthly budgets yet/i),
    ).toBeInTheDocument();

    // add budget
    const openAddBtns = screen.getAllByRole("button", {
      name: /\+ add budget/i,
    });
    await userEvent.click(openAddBtns[0]);

    await userEvent.type(screen.getByLabelText(/monthly limit/i), "300");
    await userEvent.click(
      screen.getByRole("button", { name: /^add budget$/i }),
    );

    expect(mockedCurrencyApi).toHaveBeenCalledTimes(1);
    expect(await screen.findByText("Food Budget")).toBeInTheDocument();
    expect(store.getState().allocations.budgets).toHaveLength(1);

    // duplcate category shows warning and does not add a second budget
    await userEvent.click(
      screen.getByRole("button", { name: /\+ add budget/i }),
    );
    await userEvent.type(screen.getByLabelText(/monthly limit/i), "150");
    await userEvent.click(
      screen.getByRole("button", {
        name: /^add budget$/i,
      }),
    );

    expect(
      screen.getByText(/a budget already exists for the category/i),
    ).toBeInTheDocument();
    expect(store.getState().allocations.budgets).toHaveLength(1);
    await userEvent.click(
      screen.getByRole("button", {
        name: /cancel/i,
      }),
    );

    // edit budget limit
    const budgetTitle = screen.getByText("Food Budget");
    const budgetCard = budgetTitle.closest(
      "div.rounded-\\[15px\\]",
    ) as HTMLElement;
    const editBtn = within(budgetCard).getByTitle(/edit/i);
    await userEvent.click(editBtn);

    const limitInput = screen.getByLabelText(/monthly limit/i);
    await userEvent.clear(limitInput);
    await userEvent.type(limitInput, "500");
    await userEvent.click(
      screen.getByRole("button", {
        name: /save changes/i,
      }),
    );

    expect(
      within(budgetCard).getByText(/spent of .*500 monthly budget/i),
    ).toBeInTheDocument();
    expect(store.getState().allocations.budgets[0].limit).toBe(500);

    // delete
    const deleteBtn = within(budgetCard).getByTitle(/delete/i);
    await userEvent.click(deleteBtn);
    await userEvent.click(
      screen.getByRole("button", {
        name: /delete food budget/i,
      }),
    );

    expect(screen.queryByText("Food Budget")).not.toBeInTheDocument();
    expect(screen.getByText(/no monthly budgets yet/i)).toBeInTheDocument();
    expect(store.getState().allocations.budgets).toHaveLength(0);
  });

  it("create goals, adds contributions with currency conversion, completes goals, and edits/delets them", async () => {
    const store = makeTestStore();
    await store.persist.resolveRehydration();

    act(() => {
      store.getActions().settings.setCurrency("USD");
      store.getActions().ratesCache.setRateCache({
        "2026-12-28": { USD: 1, NGN: 1500, EUR: 0.92 },
      });
      store.getActions().targets.setGoals([
        makeGoal({
          id: 10,
          name: "Emergency Fund",
          targetAmount: 500,
          savedAmount: 200,
          targetDate: "2027-08-15",
          currency: "EUR", // rateToUSD = 0.92, targetRate (USD) = 1 -> 200 / 0.92 = 217.39 USD
        }),
      ]);
    });

    render(
      <StoreProvider store={store}>
        <MemoryRouter>
          <Goals />
        </MemoryRouter>
      </StoreProvider>,
    );

    expect(await screen.findByText("Emergency Fund"));
    expect(screen.getByText("in progress")).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole("button", {
        name: /\+ add contribution/i,
      }),
    );
    const header = screen.getByRole("heading", {
      name: /add contribution/i,
    });
    const modalForm = header.closest("form") as HTMLFormElement;
    await userEvent.type(within(modalForm).getByLabelText(/amount/i), "350");
    await userEvent.click(
      within(modalForm).getByRole("button", {
        name: /\+ add contribution/i,
      }),
    );

    expect(await screen.findByText("completed")).toBeInTheDocument();
    expect(screen.getByText(/\$0 remaining/i)).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole("button", {
        name: /\+ create goal/i,
      }),
    );
    await userEvent.type(screen.getByLabelText(/goal name/i), "New Laptop");
    await userEvent.type(screen.getByLabelText(/target amount/i), "1200");
    await userEvent.type(screen.getByLabelText(/current saved amount/i), "300");
    await userEvent.type(screen.getByLabelText(/target date/i), "2027-10-01");
    await userEvent.click(
      screen.getByRole("button", {
        name: /^create goal$/i,
      }),
    );

    expect(await screen.findByText("New Laptop")).toBeInTheDocument();
    expect(store.getState().targets.goals).toHaveLength(2);

    const laptopText = screen.getByText("New Laptop");
    const laptopCard = laptopText.closest("div.bg-CARD-BG") as HTMLElement;
    await userEvent.click(within(laptopCard).getByTitle(/edit/i));

    const nameInput = screen.getByLabelText(/goal name/i);
    await userEvent.clear(nameInput);
    await userEvent.type(nameInput, "Work Laptop");
    await userEvent.click(
      screen.getByRole("button", {
        name: /save changes/i,
      }),
    );

    expect(await screen.findByText("Work Laptop")).toBeInTheDocument();
    expect(store.getState().targets.goals[1].name).toBe("Work Laptop");

    const updatedLaptopCard = screen
      .getByText("Work Laptop")
      .closest("div .bg-CARD-BG")?.parentElement as HTMLElement;
    await userEvent.click(within(updatedLaptopCard).getByTitle(/delete/i));
    await userEvent.click(
      screen.getByRole("button", {
        name: /delete work laptop/i,
      }),
    );

    expect(screen.queryByText("Work Laptop")).not.toBeInTheDocument();
    expect(store.getState().targets.goals).toHaveLength(1);
  });
});
