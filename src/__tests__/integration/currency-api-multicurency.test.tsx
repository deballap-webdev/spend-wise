import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios, { AxiosError } from "axios";
import { createStore, StoreProvider } from "easy-peasy";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import currencyApi from "../../api/currencyApi";
import EditTransaction from "../../components/modals/EditTransaction";
import TransactionForm from "../../components/modals/TransactionForm";
import { storeObject, type StoreModel } from "../../store";
import type { CacheType, Transaction } from "../../types";
import store from "../../store";

vi.mock("axios", async () => {
  const actual = await vi.importActual<typeof import("axios")>("axios");

  return {
    ...actual,
    default: {
      ...actual.default,
      get: vi.fn(),
    },
  };
});

const mockedAxios = vi.mocked(axios, true);

const baseCache: CacheType = {
  "2026-12-20": { USD: 1, NGN: 1500, EUR: 0.92 },
};

const sampleTransaction: Transaction = {
  id: 1,
  description: "Flight booking",
  amount: 200,
  rateToUSD: 1,
  date: "2026-12-20",
  type: "expense",
  currency: "USD",
  category: "transport",
};

const resetStore = () => {
  act(() => {
    store.getActions().history.setTransactions([]);
    store.getActions().ratesCache.setRateCache({});
    store.getActions().settings.setCurrency("NGN");
    store.getActions().settings.setDefaultCategory("food");
  });
};

describe("currencyApi and Multi-Currency Form Flows", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(new Date("2026-12-28T12:00:00Z"));
    resetStore();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  describe("currencyApi behavior", () => {
    it("returns cached rates without calling axios when date exists in ratesCache", async () => {
      act(() => {
        store.getActions().ratesCache.setRateCache(baseCache);
      });

      const result = await currencyApi("2026-12-20", "ngn,eur");

      expect(result).toEqual({ USD: 1, NGN: 1500, EUR: 0.92 });
      expect(mockedAxios.get).not.toHaveBeenCalled();
    });

    it("clamps future dates to todayStr and normalizes fetched currency rates", async () => {
      mockedAxios.get.mockResolvedValueOnce({
        data: [
          { quote: "NGN", rate: 1620 },
          { quote: "EUR", rate: 0.94 },
        ],
      });

      const result = await currencyApi("2027-02-10", "ngn,eur");

      expect(mockedAxios.get).toHaveBeenCalledTimes(1);
      expect(String(mockedAxios.get.mock.calls[0][0])).toContain("2026-12-28");
      expect(result).toEqual({
        USD: 1,
        NGN: 1620,
        EUR: 0.94,
      });
    });

    it("returns { err: true, message } for AxiosError and generic Error", async () => {
      const axiosErr = new AxiosError("Request failed");
      axiosErr.response = {
        data: { message: "Upstream rate limit" },
        status: 429,
        statusText: "Too Many Requests",
        headers: {},
        config: { headers: {} as never },
      };

      mockedAxios.get.mockRejectedValueOnce(axiosErr);
      const axiosErrResult = await currencyApi("2026-12-25", "ngn,eur");
      expect(axiosErrResult).toEqual({
        err: true,
        message: "Upstream rate limit",
      });

      mockedAxios.get.mockRejectedValueOnce(new Error("Network down"));
      const genericErrResult = await currencyApi("2026-12-25", "ngn,eur");
      expect(genericErrResult).toEqual({
        err: true,
        message: "Network down",
      });
    });
  });

  describe("TransactionForm multi-currency flow", () => {
    it("fetches rate, caches it, and adds transaction with rateToUSD on success", async () => {
      await store.persist.resolveRehydration();
      const setIsModalOpen = vi.fn();

      mockedAxios.get.mockResolvedValueOnce({
        data: [
          { quote: "NGN", rate: 1550 },
          { quote: "EUR", rate: 0.91 },
        ],
      });

      render(
        <StoreProvider store={store}>
          <TransactionForm setIsModalOpen={setIsModalOpen} />
        </StoreProvider>,
      );

      await userEvent.type(screen.getByLabelText(/amount/i), "31000");
      await userEvent.type(
        screen.getByLabelText(/description/i),
        "Market supply",
      );

      await userEvent.clear(screen.getByLabelText(/^date$/i));
      await userEvent.type(screen.getByLabelText(/^date$/i), "2026-12-22");
      await userEvent.click(
        screen.getByRole("button", { name: /^add transaction$/i }),
      );

      const transactions = store.getState().history.transactions;
      expect(transactions).toHaveLength(1);
      expect(transactions[0]).toMatchObject({
        description: "Market supply",
        amount: 31000,
        currency: "NGN",
        rateToUSD: 1550,
        date: "2026-12-22",
      });
      expect(store.getState().ratesCache.cache["2026-12-22"]).toEqual({
        USD: 1,
        NGN: 1550,
        EUR: 0.91,
      });
      expect(setIsModalOpen).toHaveBeenCalledWith(false);
    });
  });

  it("displays an error and does not add transaction when currencyApi fails", async () => {
    await store.persist.resolveRehydration();
    const setIsModalOpen = vi.fn();

    mockedAxios.get.mockRejectedValueOnce(new Error("FX lookup failed"));

    render(
      <StoreProvider store={store}>
        <TransactionForm setIsModalOpen={setIsModalOpen} />
      </StoreProvider>,
    );

    act(() => {
      store.getActions().settings.setCurrency("USD");
    });

    await userEvent.type(screen.getByLabelText(/amount/i), "150");
    await userEvent.type(screen.getByLabelText(/description/i), "Hotel stay");
    await userEvent.clear(screen.getByLabelText(/^date$/i));
    await userEvent.type(screen.getByLabelText(/^date$/i), "2026-12-23");
    await userEvent.click(
      screen.getByRole("button", { name: /^add transaction$/i }),
    );

    expect(await screen.findByText(/fx lookup failed/i)).toBeInTheDocument();
    expect(store.getState().history.transactions).toHaveLength(0);
    expect(setIsModalOpen).not.toHaveBeenCalled();
  });
});

describe("EditTransaction multi-currency flow", () => {
  it("updates date", async () => {
    await store.persist.resolveRehydration();
    const setIsEditOpen = vi.fn();

    act(() => {
      store.getActions().ratesCache.setRateCache(baseCache);
      store.getActions().history.setTransactions([sampleTransaction]);
    });

    mockedAxios.get.mockResolvedValueOnce({
      data: [
        { quote: "NGN", rate: 1500 },
        { quote: "EUR", rate: 0.92 },
      ],
    });

    render(
      <StoreProvider store={store}>
        <EditTransaction
          transaction={sampleTransaction}
          setIsEditOpen={setIsEditOpen}
        />
      </StoreProvider>,
    );

    await userEvent.clear(screen.getByLabelText(/^date$/i));
    await userEvent.type(screen.getByLabelText(/^date$/i), "2026-12-24");
    await userEvent.click(
      screen.getByRole("button", { name: /save changes/i }),
    );

    const updated = store.getState().history.transactions[0];
    expect(updated.date).toBe("2026-12-24");
    expect(store.getState().ratesCache.cache["2026-12-24"]).toEqual({
      USD: 1,
      NGN: 1500,
      EUR: 0.92,
    });
    expect(setIsEditOpen).toHaveBeenCalledWith(false);
  });
});

it("shows error and keeps original transaction when currency lookup fails during edit", async () => {
  await store.persist.resolveRehydration();
  const setIsEditOpen = vi.fn();

  act(() => {
    store.getActions().history.setTransactions([sampleTransaction]);
  });

  mockedAxios.get.mockRejectedValueOnce(new Error("Rate unavailable"));

  render(
    <StoreProvider store={store}>
      <EditTransaction
        transaction={sampleTransaction}
        setIsEditOpen={setIsEditOpen}
      />
    </StoreProvider>,
  );

  await userEvent.clear(screen.getByLabelText(/^date$/i));
  await userEvent.type(screen.getByLabelText(/^date$/i), "2026-12-25");
  await userEvent.click(screen.getByRole("button", { name: /save changes/i }));

  expect(await screen.findByText(/rate unavailable/i)).toBeInTheDocument();
  expect(store.getState().history.transactions[0]).toEqual(sampleTransaction);
  expect(setIsEditOpen).not.toHaveBeenCalled();
});
