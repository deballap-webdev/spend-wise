import { render, screen } from "@testing-library/react";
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

const mockFunction = vi.fn();

describe("", () => {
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

  it("should change currenct currency", async () => {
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

    const dateRangePargraph = await screen.findByText<HTMLParagraphElement>(
      "Budget Cycle Started 13 Dec 2026 and ends 13 Jan 2027",
    );

    expect(dateRangePargraph).toBeInTheDocument();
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

  // it("should clear all data in cache", () => {

  // })
});
