import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createStore, StoreProvider } from "easy-peasy";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { storeObject, type StoreModel } from "../../store";
import type { Goal } from "../../types";
import TransactionForm from "../../components/modals/TransactionForm";
import AddBudget from "../../components/modals/AddBudget";
import CreateGoal from "../../components/modals/CreateGoal";
import AddContribution from "../../components/modals/AddContribution";
import currencyApi from "../../api/currencyApi";

vi.mock("../../api/currencyApi", () => ({
  default: vi.fn(),
}));

const mockedCurrencyApi = vi.mocked(currencyApi);
const makeTestStore = () => createStore<StoreModel>(storeObject);

const sampleGoal: Goal = {
  id: 1,
  name: "Emergency Fund",
  targetAmount: 1000,
  savedAmount: 200,
  targetDate: "2027-12-01",
  currency: "USD",
};

describe("Modals Schema Validation, Focus Trap & Close Behaviors", () => {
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

  describe("Schema validation blocks invalid submissions", () => {
    it("shows errors and prevents submission on TransactionForm when empty", async () => {
      const store = makeTestStore();
      const setIsModalOpen = vi.fn();

      render(
        <StoreProvider store={store}>
          <TransactionForm setIsModalOpen={setIsModalOpen} />
        </StoreProvider>,
      );

      await userEvent.click(
        screen.getByRole("button", { name: /^add transaction$/i }),
      );

      expect(
        await screen.findByText(/enter a valid amount/i),
      ).toBeInTheDocument();
      expect(screen.getByText(/description is required/i)).toBeInTheDocument();
      expect(screen.getByText(/select a date/i)).toBeInTheDocument();
      expect(store.getState().history.transactions).toHaveLength(0);
      expect(mockedCurrencyApi).not.toHaveBeenCalled();
      expect(setIsModalOpen).not.toHaveBeenCalled();
    });

    it("shows error and prevents submission on AddBudget when limit is missing or zero", async () => {
      const store = makeTestStore();
      const setIsAddBudgetOpen = vi.fn();

      render(
        <StoreProvider store={store}>
          <AddBudget setIsAddBudgetOpen={setIsAddBudgetOpen} />
        </StoreProvider>,
      );

      await userEvent.click(
        screen.getByRole("button", { name: /^add budget$/i }),
      );

      expect(
        await screen.findByText(/enter a valid budget limit/i),
      ).toBeInTheDocument();
      expect(store.getState().allocations.budgets).toHaveLength(0);
      expect(mockedCurrencyApi).not.toHaveBeenCalled();
      expect(setIsAddBudgetOpen).not.toHaveBeenCalled();

      await userEvent.type(screen.getByLabelText(/monthly limit/i), "0");
      await userEvent.click(
        screen.getByRole("button", { name: /^add budget$/i }),
      );

      expect(
        await screen.findByText(/budget limit must be greater than 0/i),
      ).toBeInTheDocument();
      expect(store.getState().allocations.budgets).toHaveLength(0);
    });

    it("shows errors and prevents submission on CreateGoal when fields are empty or zero target", async () => {
      const store = makeTestStore();
      const setIsCreateGoalOpen = vi.fn();

      render(
        <StoreProvider store={store}>
          <CreateGoal setIsCreateGoalOpen={setIsCreateGoalOpen} />
        </StoreProvider>,
      );

      await userEvent.click(
        screen.getByRole("button", { name: /^create goal$/i }),
      );

      expect(
        await screen.findByText(/goal name is required/i),
      ).toBeInTheDocument();
      expect(
        screen.getByText(/enter a valid target amount/i),
      ).toBeInTheDocument();
      expect(
        screen.getByText(/enter a valid saved amount/i),
      ).toBeInTheDocument();
      expect(screen.getByText(/select a target date/i)).toBeInTheDocument();
      expect(store.getState().targets.goals).toHaveLength(0);
      expect(setIsCreateGoalOpen).not.toHaveBeenCalled();

      await userEvent.type(screen.getByLabelText(/goal name/i), "Trip");
      await userEvent.type(screen.getByLabelText(/target amount/i), "0");
      await userEvent.type(screen.getByLabelText(/current saved amount/i), "0");
      await userEvent.type(screen.getByLabelText(/target date/i), "2027-05-01");
      await userEvent.click(
        screen.getByRole("button", { name: /^create goal$/i }),
      );

      expect(
        await screen.findByText(/target amount must be greater than 0/i),
      ).toBeInTheDocument();
      expect(store.getState().targets.goals).toHaveLength(0);
    });

    it("shows error and prevents submission on AddContribution when amount is empty or zero", async () => {
      const store = makeTestStore();

      act(() => {
        store.getActions().targets.setGoals([sampleGoal]);
      });
      const setIsAddContOpen = vi.fn();

      render(
        <StoreProvider store={store}>
          <AddContribution
            goal={sampleGoal}
            setIsAddContOpen={setIsAddContOpen}
          />
        </StoreProvider>,
      );

      const heading = screen.getByRole("heading", {
        name: /add contribution/i,
      });
      const modalForm = heading.closest("form") as HTMLFormElement;

      await userEvent.click(
        within(modalForm).getByRole("button", {
          name: /\+ add contribution$/i,
        }),
      );

      expect(
        await within(modalForm).findByText(
          /enter a valid contribution amount/i,
        ),
      ).toBeInTheDocument();
      expect(store.getState().targets.goals[0].savedAmount).toBe(200);
      expect(setIsAddContOpen).not.toHaveBeenCalled();

      await userEvent.type(within(modalForm).getByLabelText(/amount/i), "0");
      await userEvent.click(
        within(modalForm).getByRole("button", {
          name: /\+ add contribution$/i,
        }),
      );

      expect(
        await within(modalForm).findByText(
          /contribution must be greater than 0/i,
        ),
      ).toBeInTheDocument();
      expect(store.getState().targets.goals[0].savedAmount).toBe(200);
    });
  });

  describe("Focus trapping behavior", () => {
    it("focuses first focusable element and wraps Tab / Shift+Tab inside AddBudget", async () => {
      const store = makeTestStore();

      const { container } = render(
        <StoreProvider store={store}>
          <AddBudget setIsAddBudgetOpen={vi.fn()} />
        </StoreProvider>,
      );

      const backdrop = container.querySelector(".backDrop") as HTMLElement;

      const focusable = Array.from(
        backdrop.querySelectorAll<HTMLElement>(
          'input, [href], textarea, button, select, [tabindex]:not([tabindex="-1"])',
        ),
      );

      const firstElement = focusable[0];
      const lastElement = focusable[focusable.length - 1];

      expect(document.activeElement).toBe(firstElement);
      lastElement.focus();
      expect(document.activeElement).toBe(lastElement);

      fireEvent.keyDown(window, { key: "Tab" });

      expect(document.activeElement).toBe(firstElement);

      fireEvent.keyDown(window, { key: "Tab", shiftKey: true });

      expect(document.activeElement).toBe(lastElement);
    });
  });

  describe("Closing via X button, Cancel, backdrop click, and Escape", () => {
    it("closes AddBudget via X button, Cancel button, backdrop click, and Escape key", async () => {
      const store = makeTestStore();
      const setClose1 = vi.fn();

      const { container, unmount } = render(
        <StoreProvider store={store}>
          <AddBudget setIsAddBudgetOpen={setClose1} />
        </StoreProvider>,
      );

      const modalForm = screen
        .getByRole("heading", { name: /add budget/i })
        .closest("form") as HTMLFormElement;
      const allButtons = within(modalForm).getAllByRole("button");
      await userEvent.click(allButtons[0]); // Xbutton

      expect(setClose1).toHaveBeenCalledWith(false);

      await userEvent.click(
        within(modalForm).getByRole("button", { name: /^cancel$/i }),
      );
      expect(setClose1).toHaveBeenCalledWith(false);

      const backdrop = container.querySelector(".backDrop") as HTMLElement;
      fireEvent.click(backdrop);
      expect(setClose1).toHaveBeenCalledWith(false);

      fireEvent.keyDown(window, { key: "Escape" });
      expect(setClose1).toHaveBeenCalledWith(false);
      unmount();
    });

    it("closes AddContribution via X button, Cancel, and Escape key", async () => {
      const store = makeTestStore();
      const setClose = vi.fn();

      render(
        <StoreProvider store={store}>
          <AddContribution goal={sampleGoal} setIsAddContOpen={setClose} />
        </StoreProvider>,
      );

      const modalForm = screen
        .getByRole("heading", { name: /add contribution/i })
        .closest("form") as HTMLFormElement;
      const buttons = within(modalForm).getAllByRole("button");

      await userEvent.click(buttons[0]); // Xbutton
      expect(setClose).toHaveBeenCalledWith(false);
      await userEvent.click(
        within(modalForm).getByRole("button", { name: /^cancel$/i }),
      );

      expect(setClose).toHaveBeenCalledWith(false);
      fireEvent.keyDown(window, { key: "Escape" });
      expect(setClose).toHaveBeenCalledWith(false);
    });
  });
});
