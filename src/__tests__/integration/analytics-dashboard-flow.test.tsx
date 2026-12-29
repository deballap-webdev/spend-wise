import { act, render, screen, within } from "@testing-library/react";
import { createStore, StoreProvider } from "easy-peasy";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { storeObject, type StoreModel } from "../../store";
import type { CacheType, Transaction } from "../../types";
import Analytics from "../../pages/Analytics";
import Dashboard from "../../pages/Dashboard";

vi.mock("react-chartjs-2", () => ({
  Bar: ({
    data,
  }: {
    data: {
      labels: string[];
      datasets: Array<{ label: string; data: number[] }>;
    };
  }) => (
    <div data-testid="mock-bar-chart">
      <span data-testid="chart-labels">{data.labels.join(",")}</span>
      {data.datasets.map((ds) => (
        <div key={ds.label} data-testid={`dataset-${ds.label}`}>
          {ds.data.join(",")}
        </div>
      ))}
    </div>
  ),
}));

const makeTestStore = () => createStore<StoreModel>(storeObject);

const ratesCache: CacheType = {
  "2026-11-15": { USD: 1, NGN: 1500, EUR: 0.9 },
  "2026-12-10": { USD: 1, NGN: 1500, EUR: 0.9 },
  "2026-12-20": { USD: 1, NGN: 1600, EUR: 0.95 },
};

const sampleTransactions: Transaction[] = [
  {
    id: 1,
    description: "Monthly salary",
    amount: 500,
    rateToUSD: 1,
    date: "2026-12-10",
    type: "income",
    currency: "USD",
    category: "income",
  },
  {
    id: 2,
    description: "Groceries run",
    amount: 75000,
    rateToUSD: 1500,
    date: "2026-12-10",
    type: "expense",
    currency: "NGN",
    category: "food",
  },
  {
    id: 3,
    description: "Train pass",
    amount: 19,
    rateToUSD: 0.95,
    date: "2026-12-20",
    type: "expense",
    currency: "EUR",
    category: "transport",
  },
  {
    id: 4,
    description: "November salary",
    amount: 400,
    rateToUSD: 1,
    date: "2026-11-15",
    type: "income",
    currency: "USD",
    category: "income",
  },
  {
    id: 5,
    description: "November food",
    amount: 150000,
    rateToUSD: 1500,
    date: "2026-11-15",
    type: "expense",
    currency: "NGN",
    category: "food",
  },
  {
    id: 6,
    description: "Future concert ticket",
    amount: 80,
    rateToUSD: 1,
    date: "2027-01-10",
    type: "expense",
    currency: "USD",
    category: "entertainment",
  },
];

describe("Analytics and Dashboard Integration Flow", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-26T12:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("renders summary totals, prior-cycle deltas, category breakdown, and bar chart data on Analytics", () => {
    const store = makeTestStore();

    act(() => {
      store.getActions().ratesCache.setRateCache(ratesCache);
      store.getActions().history.setTransactions(sampleTransactions);
    });

    render(
      <StoreProvider store={store}>
        <MemoryRouter>
          <Analytics />
        </MemoryRouter>
      </StoreProvider>,
    );

    // Current cycle (Dec 2026 in default NGN):
    // Income = 500 * 1500 = 750,000
    // Expense = 75,000 (food) + (19 / 0.95) * 1600 (transport = 32,000) = 107,000
    // Balance = 750,000 - 107,000 = 643,000
    expect(screen.getByText("₦643,000")).toBeInTheDocument();
    expect(screen.getByText("₦750,000")).toBeInTheDocument();
    expect(screen.getAllByText("₦107,000").length).toBeGreaterThanOrEqual(1);

    // Prior-cycle deltas (Nov 2026 in NGN):
    // Prev income = 400 * 1500 = 600,000 -> changeInIncome = +150,000
    // Prev expense = 150,000 -> changeInExpense = -43,000
    // Prev bal = 450,000 -> changeInBal = +193,000
    expect(screen.getByText("+₦193,000")).toBeInTheDocument();
    expect(screen.getByText("+₦150,000")).toBeInTheDocument();
    expect(screen.getByText("-₦43,000")).toBeInTheDocument();

    // ExpenseSummary category rows & percentages:
    // Food = 75,000 / 107,000 (~70.09%), Transport = 32,000 / 107,000 (~29.91%)
    const expenseHeading = screen.getByRole("heading", {
      name: /expenses by category/i,
    });
    const expenseCard = expenseHeading.closest("div.bg-CARD-BG") as HTMLElement;

    expect(within(expenseCard).getByText("Food")).toBeInTheDocument();
    expect(within(expenseCard).getByText("₦75,000")).toBeInTheDocument();
    expect(within(expenseCard).getByText("Transport")).toBeInTheDocument();
    expect(within(expenseCard).getByText("₦32,000")).toBeInTheDocument();

    const catContainers = within(expenseCard).getAllByTestId("catContainer");
    const foodCont = catContainers.find((cont) =>
      expect(within(cont).getByText("Food")).toBeInTheDocument(),
    )?.nextElementSibling as HTMLElement;
    const foodBar = foodCont.querySelector(
      'div[style*="width"]',
    ) as HTMLElement;
    expect(parseFloat(foodBar.style.width)).toBeCloseTo(70.09, 1);

    // BarChart monthly datasets
    expect(screen.getByTestId("mock-bar-chart")).toBeInTheDocument();
    const incomeSeries = screen.getByTestId("dataset-Income").textContent ?? "";
    const expenseSeries =
      screen.getByTestId("dataset-Expenses").textContent ?? "";
    expect(incomeSeries.split(",")[11]).toBe("750000"); // Dec index 11
    expect(expenseSeries.split(",")[11]).toBe("107000");
  });

  it("updates Analytics figures and bars reactively when currency or budget cycle startDate changes", () => {
    const store = makeTestStore();

    act(() => {
      store.getActions().ratesCache.setRateCache(ratesCache);
      store.getActions().history.setTransactions(sampleTransactions);
    });

    render(
      <StoreProvider store={store}>
        <MemoryRouter>
          <Analytics />
        </MemoryRouter>
      </StoreProvider>,
    );

    act(() => {
      store.getActions().settings.setCurrency("USD");
    });

    expect(screen.getByText("$430")).toBeInTheDocument();
    expect(screen.getByText("$500")).toBeInTheDocument();
    expect(screen.getAllByText("$70").length).toBeGreaterThanOrEqual(1);

    act(() => {
      store.getActions().settings.setStartDate("2026-12-15");
    });

    expect(screen.getAllByText("$0")[0]).toBeInTheDocument();
    expect(screen.getAllByText("$20").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("-$50")[0]).toBeInTheDocument();
  });

  it("renders Dashboard with RecentTransactions excluding future items and showing empty state when cleared", () => {
    const store = makeTestStore();

    act(() => {
      store.getActions().ratesCache.setRateCache(ratesCache);
      store.getActions().history.setTransactions(sampleTransactions);
    });

    render(
      <StoreProvider store={store}>
        <MemoryRouter>
          <Dashboard />
        </MemoryRouter>
      </StoreProvider>,
    );

    const recentHeading = screen.getByRole("heading", {
      name: /recent transactions/i,
    });
    const recentCard = recentHeading.closest("div.bg-CARD-BG") as HTMLElement;

    // Future transaction ("Future concert ticket" on 2027-01-10) is excluded
    expect(
      within(recentCard).queryByText(/future concert ticket/i),
    ).not.toBeInTheDocument();
    // Most recent past transaction ("Train pass" on 2026-12-20) is present
    expect(within(recentCard).getByText(/train pass/i)).toBeInTheDocument();

    // Clearing transactions updates RecentTransactions to empty message
    act(() => {
      store.getActions().history.setTransactions([]);
    });

    expect(
      within(recentCard).getByText(/no transactions yet\./i),
    ).toBeInTheDocument();
  });
});
