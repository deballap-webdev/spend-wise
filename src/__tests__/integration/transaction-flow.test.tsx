import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createStore, StoreProvider } from "easy-peasy";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { storeObject, type StoreModel } from "../../store";
import type { Transaction } from "../../types";
import Transactions from "../../pages/Transactions";
import RecentTransactions from "../../components/RecentTransactions";
import SummaryCardWrapper from "../../components/SummaryCardWrapper";
import currencyApi from "../../api/currencyApi";
import TransactionList from "../../components/TransactionList";

vi.mock("../../api/currencyApi", () => ({
  default: vi.fn(),
}));

const mockedCurrencyApi = vi.mocked(currencyApi);

const makeTestStore = () => createStore<StoreModel>(storeObject);

const makeTransaction = (
  overrides: Partial<Transaction> & { id: number },
): Transaction => ({
  description: `Transaction ${overrides.id}`,
  amount: 100,
  rateToUSD: 1,
  date: "2026-12-15",
  type: "expense",
  currency: "USD",
  category: "food",
  ...overrides,
});

// Helper that renders Transactions alongside RecentTransactions and SummaryCardWrapper
const renderTransactionsWorkspace = (store: ReturnType<typeof makeTestStore>) =>
  render(
    <StoreProvider store={store}>
      <MemoryRouter>
        <SummaryCardWrapper />
        <RecentTransactions />
        <Transactions />
      </MemoryRouter>
    </StoreProvider>,
  );

describe("Transactions Lifecycle & Filtering Flow", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    mockedCurrencyApi.mockResolvedValue({
      USD: 1,
      NGN: 1500,
      EUR: 0.92,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("adds a transaction and syncs TransactionList, RecentTransactions, and SummaryCardWrapper", async () => {
    const store = makeTestStore();
    await store.persist.resolveRehydration();

    renderTransactionsWorkspace(store);

    const addBtn = await screen.findByRole("button", {
      name: /\+ add transaction/i,
    });
    await userEvent.click(addBtn);

    const amountInput = screen.getByLabelText(/amount/i);
    const descInput = screen.getByLabelText(/description/i);
    const dateInput = screen.getByLabelText(/^date$/i);

    await userEvent.type(amountInput, "250");
    await userEvent.type(descInput, "Team lunch");
    await userEvent.clear(dateInput);
    await userEvent.type(dateInput, "2026-12-20");

    const submitBtn = screen.getByRole("button", {
      name: /^add transaction$/i,
    });
    await userEvent.click(submitBtn);

    const matches = await screen.findAllByText(/team lunch/i);
    expect(matches.length).toBeGreaterThanOrEqual(1);
    expect(store.getState().history.transactions).toHaveLength(1);

    expect(screen.getByText("Total Expenses")).toBeInTheDocument();
  });

  it("filters transactions by search, category, type, and date range", async () => {
    const store = makeTestStore();
    await store.persist.resolveRehydration();

    const todayStr = new Date().toISOString().split("T")[0];

    act(() => {
      store.getActions().history.setTransactions([
        makeTransaction({
          id: 1,
          description: "Morning coffee",
          category: "food",
          type: "expense",
          date: todayStr,
        }),
        makeTransaction({
          id: 2,
          description: "Monthly retainer",
          category: "income",
          type: "income",
          date: "2026-12-05",
        }),
        makeTransaction({
          id: 3,
          description: "City bus pass",
          category: "transport",
          type: "expense",
          date: "2026-12-06",
        }),
      ]);
    });

    render(
      <StoreProvider store={store}>
        <MemoryRouter>
          <Transactions />
        </MemoryRouter>
      </StoreProvider>,
    );

    await screen.findByText(/morning coffee/i);

    // 1. Search filter
    const searchInput = screen.getByPlaceholderText(/search transactions/i);
    await userEvent.clear(searchInput);
    await userEvent.type(searchInput, "coffee");
    expect(screen.getByText(/morning coffee/i)).toBeInTheDocument();
    expect(screen.queryByText(/city bus pass/i)).not.toBeInTheDocument();

    await userEvent.clear(searchInput);
    expect(screen.getByText(/city bus pass/i)).toBeInTheDocument();

    // 2. Category filter (#catFilter)
    const catSelect = document.querySelector("#catFilter") as HTMLSelectElement;
    await userEvent.selectOptions(catSelect, "transport");
    expect(screen.getByText(/city bus pass/i)).toBeInTheDocument();
    expect(screen.queryByText(/morning coffee/i)).not.toBeInTheDocument();

    await userEvent.selectOptions(catSelect, "All Categories");

    // 3. Type filter (#typeFilter)
    const typeSelect = document.querySelector(
      "#typeFilter",
    ) as HTMLSelectElement;
    await userEvent.selectOptions(typeSelect, "income");
    expect(screen.getByText(/monthly retainer/i)).toBeInTheDocument();
    expect(screen.queryByText(/city bus pass/i)).not.toBeInTheDocument();

    await userEvent.selectOptions(typeSelect, "All Types");

    // 4. Date filter (#dateFilter)
    const dateSelect = document.querySelector(
      "#dateFilter",
    ) as HTMLSelectElement;
    await userEvent.selectOptions(dateSelect, "today");
    expect(screen.getByText(/morning coffee/i)).toBeInTheDocument();
    expect(screen.queryByText(/monthly retainer/i)).not.toBeInTheDocument();

    // 5. No matching results shows EmptyTransaction
    await userEvent.selectOptions(dateSelect, "All Dates");
    await userEvent.type(searchInput, "nonexistent-item-xyz");
    expect(screen.getByText(/no transactions found/i)).toBeInTheDocument();
  });

  it("paginates with Next and Previous buttons when there are more than 8 transactions", async () => {
    const store = makeTestStore();
    await store.persist.resolveRehydration();

    const nineTransactions = Array.from({ length: 9 }, (_, idx) =>
      makeTransaction({
        id: idx + 1,
        description: `Item ${idx + 1}`,
        date: `2026-12-${String((idx % 25) + 1).padStart(2, "0")}`,
      }),
    );

    act(() => {
      store.getActions().history.setTransactions(nineTransactions);
    });

    render(
      <StoreProvider store={store}>
        <MemoryRouter>
          <Transactions />
        </MemoryRouter>
      </StoreProvider>,
    );

    await screen.findByText(/showing 1 - 8 of 9 transactions/i);

    const nextBtn = screen.getByRole("button", { name: /^next$/i });
    const prevBtn = screen.getByRole("button", { name: /^previous$/i });

    expect(prevBtn).toBeDisabled();
    expect(nextBtn).toBeEnabled();

    await userEvent.click(nextBtn);
    expect(
      screen.getByText(/showing 9 - 9 of 9 transactions/i),
    ).toBeInTheDocument();
    expect(prevBtn).toBeEnabled();
    expect(nextBtn).toBeDisabled();

    await userEvent.click(prevBtn);
    expect(
      screen.getByText(/showing 1 - 8 of 9 transactions/i),
    ).toBeInTheDocument();
  });

  it("edits and deletes a transaction and updates store and dependent views", async () => {
    const store = makeTestStore();
    await store.persist.resolveRehydration();

    act(() => {
      store.getActions().history.setTransactions([
        makeTransaction({
          id: 101,
          description: "Old gym pass",
          amount: 50,
          category: "health",
          type: "expense",
          date: "2026-12-10",
        }),
      ]);
    });

    renderTransactionsWorkspace(store);
    await screen.findAllByText(/old gym pass/i);

    // Edit flow: find edit button for the transaction row
    const editButtons = screen.getAllByRole("button", { name: /edit/i });
    await userEvent.click(editButtons[0]);

    const descInput = screen.getByLabelText(/description/i);
    await userEvent.clear(descInput);
    await userEvent.type(descInput, "Updated gym membership");

    const saveBtn = screen.getByRole("button", { name: /save changes/i });
    await userEvent.click(saveBtn);

    const updatedMatches = await screen.findAllByText(
      /updated gym membership/i,
    );
    expect(updatedMatches.length).toBeGreaterThanOrEqual(1);
    expect(store.getState().history.transactions[0].description).toBe(
      "Updated gym membership",
    );

    // Delete flow: open Delete modal and confirm
    const deleteButtons = screen.getAllByRole("button", { name: /delete/i });
    await userEvent.click(deleteButtons[0]);

    const confirmDeleteBtn = await screen.findByRole("button", {
      name: /delete transaction/i,
    });
    await userEvent.click(confirmDeleteBtn);

    expect(store.getState().history.transactions).toHaveLength(0);
    expect(
      screen.queryByText(/updated gym membership/i),
    ).not.toBeInTheDocument();
  });

  it("exports filtered transactions to CSV", async () => {
    const store = makeTestStore();
    await store.persist.resolveRehydration();

    const createObjectUrlSpy = vi
      .fn<(...args: unknown[]) => string>()
      .mockReturnValue("blob:mock-csv");
    const revokeObjectUrlSpy = vi.fn();

    Object.defineProperty(URL, "createObjectURL", {
      writable: true,
      value: createObjectUrlSpy,
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      writable: true,
      value: revokeObjectUrlSpy,
    });

    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});

    act(() => {
      store.getActions().history.setTransactions([
        makeTransaction({
          id: 201,
          description: "Exportable expense",
          amount: 45,
          date: "2026-12-12",
        }),
      ]);
    });

    render(
      <StoreProvider store={store}>
        <MemoryRouter>
          <Transactions />
        </MemoryRouter>
      </StoreProvider>,
    );

    await screen.findByText(/exportable expense/i);
    const exportBtn = screen.getByRole("button", { name: /export/i });
    await userEvent.click(exportBtn);
    expect(createObjectUrlSpy).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(revokeObjectUrlSpy).toHaveBeenCalledWith("blob:mock-csv");
  });
});
