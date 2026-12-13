import axios, { AxiosError } from "axios";
import store from "../store";
import { parseISO } from "date-fns";
import type { CacheItemType, CacheType, CurrencyType } from "../types";

const currencyApi = async (
  date: string,
  quote: string,
): Promise<
  | CacheItemType
  | {
      err: boolean;
      message?: string;
    }
> => {
  const state = store.getState();
  const cache = state.ratesCache.cache;
  const todayStr = new Date().toISOString().split("T")[0];
  const ratesDate =
    parseISO(todayStr).getTime() <= parseISO(date).getTime() ? date : todayStr;

  if (cache[date]) {
    return cache[date];
  }
  try {
    const response = await axios.get(
      `https://api.frankfurter.dev/v2/rates?base=USD&quotes=${quote}&from=${ratesDate}&to=${ratesDate}`,
    );
    let rates: CacheItemType = { NGN: 1, EUR: 1, USD: 1 };
    for (let i = 0; i < response.data.length; i++) {
      rates[`${response.data[i].quote}` as CurrencyType] = response.data[i]
        .rate as number;
    }
    return rates;
  } catch (err) {
    if (err instanceof AxiosError && err.response) {
      console.error(err.response.data);
      return {
        message: err.response.data.message,
        err: true,
      };
    } else if (err instanceof Error) {
      return {
        message: err.message as string,
        err: true,
      };
    } else {
      return {
        err: true,
        message: "Something went wrong",
      };
    }
  }
};

export default currencyApi;
