import { useState } from "react";
import { useStoreState, useStoreActions } from "../../store";
import Select from "../Select";
import { LuCheck, LuRefreshCcw } from "react-icons/lu";
import handleAmount from "../../utils/handleAmount";
import currencyApi from "../../api/currencyApi";
import useEscapeModal from "../../hooks/useEscapeModal";
import Xbutton from "../buttons/Xbutton";
import type { TransactionType } from "../../types";
import { Controller, useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { TransactionSchema } from "../../schemas/formSchema";
import type z from "zod";
import useFocusTrap from "../../hooks/useFocusTrap";

type PropsType = {
  setIsModalOpen: (b: boolean) => void;
};

type TransactionInput = z.input<typeof TransactionSchema>;
type TransactionOutput = z.output<typeof TransactionSchema>;

const TransactionForm = ({ setIsModalOpen }: PropsType) => {
  const modalRef = useFocusTrap(true);
  const symbol = useStoreState((state) => state.settings.symbol);
  const getFilteredCategories = useStoreState(
    (state) => state.getFilteredCategories,
  );
  const typeArray = useStoreState((state) => state.typeArray);
  const addTransaction = useStoreActions(
    (actions) => actions.history.addTransaction,
  );
  const currency = useStoreState((state) => state.settings.currency);
  const setRateCache = useStoreActions(
    (state) => state.ratesCache.setRateCache,
  );
  const defaultCategory = useStoreState(
    (state) => state.settings.defaultCategory,
  );

  const defaultType = defaultCategory === "income" ? "income" : "expense";
  const validCategories = getFilteredCategories(defaultType);
  const initialCat = validCategories.some(
    (cat) => cat.value === defaultCategory,
  )
    ? defaultCategory
    : validCategories[0]?.value || "";

  const latestDate = useStoreState((state) => state.ratesCache.latestDate);
  const ratesCache = useStoreState((state) => state.ratesCache.cache);

  const [fetchError, setFetchError] = useState<null | string>(null);

  const {
    setValue,
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TransactionInput, unknown, TransactionOutput>({
    resolver: zodResolver(TransactionSchema),
    defaultValues: {
      category: initialCat,
      type: defaultType,
    },
  });

  const handleTypeChange = (nextType: TransactionType) => {
    const validCategories = getFilteredCategories(nextType);
    const editCategory = validCategories.some(
      (cat) => cat.value === defaultCategory,
    )
      ? defaultCategory
      : validCategories[0]?.value || "";

    setValue("type", nextType);
    setValue("category", editCategory);
  };

  const onSubmit: SubmitHandler<TransactionOutput> = async (data) => {
    const newTransaction = { ...data, currency, id: Date.now() };
    const response = await currencyApi(data.date, "ngn,eur");
    let rates = response;

    if ("err" in rates) {
      if (rates.message) {
        setFetchError(rates.message);
      } else {
        setFetchError("Something went wrong");
      }
      return;
    }

    if (!Object.keys(rates).length) {
      if (latestDate) {
        rates = ratesCache[latestDate];
      } else {
        setFetchError(
          "Unable to fetch exchange rates for this date. Please try again",
        );
        return;
      }
    }
    const rateToUSD = currency === "USD" ? 1 : rates[currency];
    setRateCache({ [data.date]: rates });
    addTransaction({ ...newTransaction, rateToUSD });
    setFetchError(null);
    setIsModalOpen(false);
  };

  useEscapeModal(true, setIsModalOpen, isSubmitting);
  return (
    <div
      className="backDrop"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting)
          setIsModalOpen(false);
      }}
      ref={modalRef}
    >
      <form
        className="bg-BODY-BG fixed top-5 mx-auto flex min-w-75 flex-col gap-3 rounded-md px-4 py-2 md:w-100"
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className="flex justify-between">
          <h3 className="text-[1.2rem] font-bold">Add Transaction</h3>
          <Xbutton
            closeFunc={() => setIsModalOpen(false)}
            disabled={isSubmitting}
          />
        </div>
        {fetchError && (
          <p className="text-red-500">{fetchError} please try again</p>
        )}
        <div className="flex gap-3">
          <div className="input-label w-1/2">
            <label htmlFor="type">Type</label>
            <Controller
              control={control}
              name="type"
              render={({ field }) => (
                <Select
                  options={typeArray}
                  value={field.value}
                  setValue={handleTypeChange}
                  disabled={isSubmitting}
                  id="transType"
                />
              )}
            />
            {errors?.type && (
              <p className="text-[0.8rem] text-red-500">
                {errors.type.message}
              </p>
            )}
          </div>
          <div className="input-label w-1/2">
            <label htmlFor="amount">{`Amount (${symbol})`}</label>
            <Controller
              control={control}
              name="amount"
              render={({ field }) => (
                <input
                  type="text"
                  id="amount"
                  value={field.value}
                  inputMode="decimal"
                  onChange={(e) => field.onChange(handleAmount(e))}
                  disabled={isSubmitting}
                />
              )}
            />
            {errors?.amount && (
              <p className="text-[0.8rem] text-red-500">
                {errors.amount.message}
              </p>
            )}
          </div>
        </div>
        <div className="input-label">
          <label htmlFor="desc">Description</label>
          <input
            type="text"
            id="desc"
            placeholder="What was this transaction for?"
            {...register("description")}
            disabled={isSubmitting}
          />
          {errors?.description && (
            <p className="text-[0.8rem] text-red-500">
              {errors.description.message}
            </p>
          )}
        </div>
        <div className="flex gap-3">
          <div className="input-label w-1/2">
            <label htmlFor="category">Category</label>
            <Controller
              control={control}
              name="category"
              render={({ field }) => (
                <Select
                  options={getFilteredCategories(
                    field.value === "income" ? "income" : "expense",
                  )}
                  value={field.value}
                  setValue={field.onChange}
                  disabled={isSubmitting}
                  id="transCat"
                />
              )}
            />
            {errors?.category && (
              <p className="text-[0.8rem] text-red-500">
                {errors.category.message}
              </p>
            )}
          </div>
          <div className="input-label w-1/2">
            <label htmlFor="date">Date</label>
            <input
              type="date"
              id="date"
              {...register("date")}
              disabled={isSubmitting}
            />
            {errors?.date && (
              <p className="text-[0.8rem] text-red-500">
                {errors.date.message}
              </p>
            )}
          </div>
        </div>
        <div className="input-label w-full">
          <label htmlFor="notes">Notes</label>
          <p className="text-LIGHT-TEXT text-[0.8rem]">Optional</p>
          <textarea
            id="notes"
            placeholder="Anything else to remember?"
            className="bg-INPUT-BG border-BORDER w-full rounded-md border px-3 py-2"
            rows={4}
            {...register("note")}
            disabled={isSubmitting}
          ></textarea>
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              className="white-button"
              onClick={() => setIsModalOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="green-button"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <LuRefreshCcw className="animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <LuCheck /> Add Transaction
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default TransactionForm;
