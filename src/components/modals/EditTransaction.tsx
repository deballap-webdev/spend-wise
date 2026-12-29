import { useState } from "react";
import { LuCheck, LuRefreshCcw } from "react-icons/lu";
import Select from "../Select";
import { useStoreActions, useStoreState } from "../../store";
import currencyApi from "../../api/currencyApi";
import useEscapeModal from "../../hooks/useEscapeModal";
import handleAmount from "../../utils/handleAmount";
import Xbutton from "../buttons/Xbutton";
import convCurrency from "../../utils/convCurrency";
import type { Transaction, TransactionType } from "../../types";
import { Controller, useForm, type SubmitHandler } from "react-hook-form";
import { TransactionSchema } from "../../schemas/formSchema";
import type z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import useFocusTrap from "../../hooks/useFocusTrap";
import getCurrencyRate from "../../utils/getCurrencyRate";

type PropsType = {
  transaction: Transaction;
  setIsEditOpen: (b: boolean) => void;
};

type TransactionInput = z.input<typeof TransactionSchema>;
type TransactionOutput = z.output<typeof TransactionSchema>;

const EditTransaction = ({ transaction, setIsEditOpen }: PropsType) => {
  const modalRef = useFocusTrap(true);
  const currency = useStoreState((state) => state.settings.currency);
  const ratesCache = useStoreState((state) => state.ratesCache.cache);
  const latestDate = useStoreState((state) => state.ratesCache.latestDate);
  const targetCurrencyRate = getCurrencyRate(
    ratesCache,
    currency,
    transaction.date,
    latestDate,
  );

  const typeArray = useStoreState((state) => state.typeArray);
  const editTransaction = useStoreActions(
    (actions) => actions.history.editTransaction,
  );
  const setRateCache = useStoreActions(
    (actions) => actions.ratesCache.setRateCache,
  );
  const getFilteredCategories = useStoreState(
    (state) => state.getFilteredCategories,
  );
  const defaultCategory = useStoreState(
    (state) => state.settings.defaultCategory,
  );
  const symbol = useStoreState((state) => state.settings.symbol);

  const [fetchError, setFetchError] = useState<null | string>(null);

  const {
    setValue,
    control,
    register,
    formState: { errors, isSubmitting },
    handleSubmit,
  } = useForm<TransactionInput, unknown, TransactionOutput>({
    resolver: zodResolver(TransactionSchema),
    defaultValues: {
      type: transaction.type,
      description: transaction.description,
      category: transaction.category,
      note: transaction.note ?? "",

      amount: convCurrency(
        transaction.amount,
        currency,
        transaction.rateToUSD,
        targetCurrencyRate,
      ).toString(),

      date: transaction.date,
    },
  });

  // const some = convCurrency(2, "USD", )

  const onSubmit: SubmitHandler<TransactionOutput> = async (data) => {
    const updatedTransaction = {
      ...transaction,
      ...data,
    };

    const todayStr = new Date().toISOString().split("T")[0];
    const ratesDate = todayStr >= data.date ? data.date : todayStr;
    const rates = await currencyApi(ratesDate, "ngn,eur");

    if ("err" in rates) {
      if (rates.message) {
        setFetchError(rates.message);
      } else {
        setFetchError("Something went wrong");
      }
      return;
    }

    const rateToUSD =
      transaction.currency === "USD" ? 1 : rates[transaction.currency];

    const targetCurrencyRate = currency === "USD" ? 1 : rates[currency];

    const amountInUSD = data.amount / targetCurrencyRate;
    const finalSavedAmount =
      transaction.currency === "USD" ? amountInUSD : amountInUSD * rateToUSD;

    setRateCache({ [data.date]: rates });
    editTransaction({
      ...updatedTransaction,
      rateToUSD,
      amount: finalSavedAmount,
    });
    setIsEditOpen(false);
    setFetchError(null);
  };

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

  useEscapeModal(true, setIsEditOpen, isSubmitting);

  return (
    <div
      className="backDrop"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) setIsEditOpen(false);
      }}
      ref={modalRef}
    >
      <form
        className="bg-BODY-BG my-auto flex w-50 min-w-max flex-col gap-3 rounded-md p-3"
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className="flex justify-between">
          <h3 className="font-bold">Edit Transaction</h3>
          <Xbutton
            closeFunc={() => setIsEditOpen(false)}
            disabled={isSubmitting}
          />
        </div>

        {fetchError && (
          <p className="text-red-500">{fetchError} please try again</p>
        )}
        <p className="text-LIGHT-TEXT text-[0.8rem]">
          Update the details of your transaction
        </p>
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
                  id="EditTransType"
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
            <label htmlFor="amount">Amount {`(${symbol})`}</label>
            <Controller
              control={control}
              name="amount"
              render={({ field }) => (
                <input
                  type="text"
                  id="amount"
                  name="amount"
                  value={field.value}
                  onChange={(e) => field.onChange(handleAmount(e.target.value))}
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
              name="category"
              control={control}
              render={({ field }) => (
                <Select
                  options={getFilteredCategories(
                    field.value === "income" ? field.value : "expense",
                  )}
                  value={field.value}
                  setValue={field.onChange}
                  disabled={isSubmitting}
                  id="editTransCat"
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

        <div className="input-label">
          <label htmlFor="note">Notes</label>
          <p className="text-LIGHT-TEXT text-[0.8rem]">Optional</p>
          <textarea
            id="note"
            className="bg-INPUT-BG rounded-md px-2 py-1 text-[0.8rem]"
            placeholder="Anything else to remember?"
            rows={3}
            {...register("note")}
            disabled={isSubmitting}
          ></textarea>
        </div>

        <div className="mt-3 flex justify-end gap-2">
          <button
            type="button"
            className="white-button"
            onClick={() => setIsEditOpen(false)}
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
                <LuRefreshCcw className="animate-spin" /> Saving...
              </>
            ) : (
              <>
                <LuCheck />
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditTransaction;
