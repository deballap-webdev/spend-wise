import { getByText, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Preferences from "../../components/Preferences";
import { storeObject, type StoreModel } from "../../store";
import { StoreProvider, createStore } from "easy-peasy";
import TransactionForm from "../../components/modals/TransactionForm";
import SummaryCard from "../../components/SummaryCard";
import { LuWallet } from "react-icons/lu";
import Budgets from "../../pages/Budgets";
import { MemoryRouter } from "react-router";
import App from "../../App";
import type { Goal, Transaction, Budget } from "../../types";
import ClearAll from "../../components/modals/ClearAll";
import Transactions from "../../pages/Transactions";
import Goals from "../../pages/Goals";

const mockGoals: Goal[] = [
  {
    id: 1,
    currency: "NGN",
    savedAmount: 20000,
    targetAmount: 80000,
    targetDate: "2027-12-24",
    name: "Christmas presents",
  },

  {
    id: 2,
    currency: "USD",
    savedAmount: 0,
    targetAmount: 2000,
    targetDate: "2027-12-31",
    name: "Work gadgets",
  },

  {
    id: 3,
    currency: "EUR",
    savedAmount: 5,
    targetAmount: 30,
    targetDate: "2027-08-05",
    name: "Pet Bunny",
  },
];

export const mockTransactions: Transaction[] = [
  {
    id: 1,
    description: "Grocery run on start date",
    amount: 50,
    rateToUSD: 1,
    date: "2026-11-30",
    type: "expense",
    currency: "USD",
    category: "food",
  },

  {
    id: 2,
    description: "Bus fare mid December",
    amount: 15000,
    rateToUSD: 1500,
    date: "2026-12-15",
    type: "expense",
    currency: "NGN",
    category: "transport",
  },

  {
    id: 3,
    description: "Freelance payout",
    amount: 200,
    rateToUSD: 0.92,
    date: "2026-12-22",
    type: "income",
    currency: "EUR",
    category: "income",
    note: "Client invoice #104",
  },

  {
    id: 4,
    description: "Transaction on Dec 30 boundary",
    amount: 75,
    rateToUSD: 1,
    date: "2026-12-30",
    type: "expense",
    currency: "USD",
    category: "shopping",
  },

  {
    id: 5,
    description: "New Year eve dinner",
    amount: 120,
    rateToUSD: 1,
    date: "2026-12-31",
    type: "expense",
    currency: "USD",
    category: "entertainment",
  },

  {
    id: 6,
    description: "January health checkup",
    amount: 90,
    rateToUSD: 1,
    date: "2027-01-05",
    type: "expense",
    currency: "USD",
    category: "health",
  },

  {
    id: 7,
    description: "November bills",
    amount: 110,
    rateToUSD: 1,
    date: "2026-11-10",
    type: "expense",
    currency: "USD",
    category: "bills",
  },
  {
    id: 8,
    description: "Prior year December bonus",
    amount: 500,
    rateToUSD: 1,
    date: "2025-12-20",
    type: "income",
    currency: "USD",
    category: "income",
  },
];

const mockBudgets: Budget[] = [
  {
    id: 1,
    limit: 80000,
    currency: "NGN",
    category: "shopping",
  },
  {
    id: 2,
    limit: 300,
    currency: "USD",
    category: "transport",
  },
  {
    id: 3,
    limit: 500,
    currency: "EUR",
    category: "food",
  },
];

const mockFunction = vi.fn();

describe("Settings Integration Test", () => {
  const makeTestStore = () => createStore<StoreModel>(storeObject);
  beforeEach(() => localStorage.clear());

  it("should change default transaction category", async () => {
    const store = makeTestStore();

    const { unmount } = render(
      <StoreProvider store={store}>
        <Preferences />
      </StoreProvider>,
    );

    const defCategorySelect = screen.getByDisplayValue(/food/i);
    expect(defCategorySelect).toBeInTheDocument();

    await userEvent.selectOptions(defCategorySelect, "Entertainment");

    expect(store.getState().settings.defaultCategory).toBe("entertainment");

    unmount();

    render(
      <StoreProvider store={store}>
        <TransactionForm setIsModalOpen={mockFunction} />
      </StoreProvider>,
    );

    const defaultCatSelect = screen.getByDisplayValue(/entertainment/i);
    expect(defaultCatSelect).toBeInTheDocument();
  });

  it("should change current currency", async () => {
    const store = makeTestStore();
    const { unmount } = render(
      <StoreProvider store={store}>
        <Preferences />
      </StoreProvider>,
    );

    const selectCurrency = screen.getByDisplayValue(/nigerian naira/i);
    expect(selectCurrency).toBeInTheDocument();

    await userEvent.selectOptions(selectCurrency, "USD");

    expect(store.getState().settings.currency).toBe("USD");
    expect(store.getState().settings.symbol).toBe("$");

    unmount();

    render(
      <StoreProvider store={store}>
        <SummaryCard
          amount="200"
          icon={<LuWallet />}
          text="Income"
          color="black"
          change={200}
        />
      </StoreProvider>,
    );

    const summarySpan = screen.getByText("+$200");
    expect(summarySpan).toBeInTheDocument();
  });

  it("should change the start date for budget cycle", async () => {
    const store = makeTestStore();
    const { unmount, container } = render(
      <StoreProvider store={store}>
        <Preferences />
      </StoreProvider>,
    );

    const datePicker = container.querySelector(
      "#budgetStartDate",
    ) as HTMLInputElement;

    await userEvent.clear(datePicker);
    await userEvent.type(datePicker, "2026-12-13");

    expect(store.getState().settings.startDate).toBe("2026-12-13");

    unmount();
    render(
      <StoreProvider store={store}>
        <MemoryRouter>
          <Budgets />
        </MemoryRouter>
      </StoreProvider>,
    );

    const dateRangeParagraph = await screen.findByText<HTMLParagraphElement>(
      "Budget Cycle Started 13 Dec 2026 and ends 13 Jan 2027",
    );

    expect(dateRangeParagraph).toBeInTheDocument();
  });

  it("should toggle light and dark mode", async () => {
    const store = makeTestStore();
    const { unmount } = render(
      <StoreProvider store={store}>
        <MemoryRouter initialEntries={["/settings"]}>
          <App />
        </MemoryRouter>
      </StoreProvider>,
    );

    expect(store.getState().settings.isDark).toBe(false);
    expect(document.documentElement).not.toHaveClass("dark");

    const darkModeBtn = screen.getByRole("switch", {
      name: /toggle dark mode/i,
    });
    expect(darkModeBtn).toHaveAttribute("aria-checked", "false");

    await userEvent.click(darkModeBtn);
    expect(darkModeBtn).toHaveAttribute("aria-checked", "true");

    expect(store.getState().settings.isDark).toBe(true);
    expect(document.documentElement).toHaveClass("dark");

    unmount();
    document.documentElement.classList.remove("dark");
  });

  it("should clear all data in cache", async () => {
    const store = makeTestStore();
    await store.persist.resolveRehydration();

    const { unmount } = render(
      <StoreProvider store={store}>
        <MemoryRouter initialEntries={["/settings"]}>
          <App />
        </MemoryRouter>
      </StoreProvider>,
    );

    expect(store.getState().history.transactions).toEqual([]);
    expect(store.getState().allocations.budgets).toEqual([]);
    expect(store.getState().targets.goals).toEqual([]);

    store.getActions().history.setTransactions(mockTransactions);
    store.getActions().allocations.setBudgets(mockBudgets);
    store.getActions().targets.setGoals(mockGoals);

    expect(store.getState().history.transactions).toEqual(mockTransactions);
    expect(store.getState().allocations.budgets).toEqual(mockBudgets);
    expect(store.getState().targets.goals).toEqual(mockGoals);

    const openClearModalBtn = screen.getByRole("button", {
      name: /clear all/i,
    });

    await userEvent.click(openClearModalBtn);

    const clearAllWarning = screen.getByText(
      "This removes all transactions, budgets, and goal contributions for this session. This cannot be undone",
    );

    expect(clearAllWarning).toBeInTheDocument();

    const keepBtn = screen.getByRole("button", {
      name: /keep my data/i,
    });

    await userEvent.click(keepBtn);

    expect(clearAllWarning).not.toBeInTheDocument();
    expect(keepBtn).not.toBeInTheDocument();

    expect(store.getState().history.transactions).toEqual(mockTransactions);
    expect(store.getState().allocations.budgets).toEqual(mockBudgets);
    expect(store.getState().targets.goals).toEqual(mockGoals);

    await userEvent.click(openClearModalBtn);

    const clearBtn = screen.getByRole("button", {
      name: /clear all data/i,
    });

    await userEvent.click(clearBtn);

    expect(clearAllWarning).not.toBeInTheDocument();
    expect(clearBtn).not.toBeInTheDocument();

    expect(store.getState().history.transactions).toEqual([]);
    expect(store.getState().allocations.budgets).toEqual([]);
    expect(store.getState().targets.goals).toEqual([]);

    unmount();

    const { unmount: removeTrans } = render(
      <StoreProvider store={store}>
        <MemoryRouter>
          <Transactions />
        </MemoryRouter>
      </StoreProvider>,
    );
    const noTransText = await screen.findByText("No transactions found");
    expect(noTransText).toBeInTheDocument();

    removeTrans();

    const { unmount: removeGoals } = render(
      <StoreProvider store={store}>
        <MemoryRouter>
          <Goals />
        </MemoryRouter>
      </StoreProvider>,
    );

    const noBudgetsText = await screen.findByText("No savings goals yet");
    expect(noBudgetsText).toBeInTheDocument();

    removeGoals();
    const { unmount: removeBudgets } = render(
      <StoreProvider store={store}>
        <MemoryRouter>
          <Budgets />
        </MemoryRouter>
      </StoreProvider>,
    );
    const noGoalsText = await screen.findByText("No monthly budgets yet");
    expect(noGoalsText).toBeInTheDocument();

    removeBudgets();
  });
});
