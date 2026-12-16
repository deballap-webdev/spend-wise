import { useStoreActions, useStoreState } from "../../store";
import Select from "../Select";
import { LuCheck } from "react-icons/lu";
import { useState } from "react";
import useEscapeModal from "../../hooks/useEscapeModal";
import Xbutton from "../buttons/Xbutton";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, type SubmitHandler } from "react-hook-form";
import { BudgetSchema } from "../../schemas/formSchema";
import handleAmount from "../../utils/handleAmount";
import useFocusTrap from "../../hooks/useFocusTrap";
import currencyApi from "../../api/currencyApi";
import { action } from "easy-peasy";

type BudgetInputType = z.input<typeof BudgetSchema>;
type BudgetOutputType = z.output<typeof BudgetSchema>;
type PropsType = {
  setIsAddBudgetOpen: (b: boolean) => void;
};

const AddBudget = ({ setIsAddBudgetOpen }: PropsType) => {
  const modalRef = useFocusTrap(true);
  const getFilteredCategories = useStoreState(
    (state) => state.getFilteredCategories,
  );
  const validCategories = getFilteredCategories("expense");
  const defaultCategory = useStoreState(
    (state) => state.settings.defaultCategory,
  );
  const initialCat = validCategories.some(
    (cat) => cat.value === defaultCategory,
  )
    ? defaultCategory
    : validCategories[0]?.value || "";

  const {
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<BudgetInputType, unknown, BudgetOutputType>({
    resolver: zodResolver(BudgetSchema),
    defaultValues: {
      category: initialCat,
    },
  });

  const addBudget = useStoreActions((actions) => actions.allocations.addBudget);
  const budgets = useStoreState((state) => state.allocations.budgets);
  const [exists, setExists] = useState(false);
  const currency = useStoreState((state) => state.settings.currency);
  const symbol = useStoreState((state) => state.settings.symbol);

  const latestDate = useStoreState((state) => state.ratesCache.latestDate);
  const [fetchError, setFetchError] = useState<null | string>(null);

  const setRatesCache = useStoreActions(
    (actions) => actions.ratesCache.setRateCache,
  );

  const onSubmit: SubmitHandler<BudgetOutputType> = async (data) => {
    const existingBudget = budgets.find(
      (budget) => budget.category === data.category,
    );
    if (existingBudget) {
      setExists(true);
      return;
    }

    if (!latestDate) {
      const todayStr = new Date().toISOString().split("T")[0];
      const rates = await currencyApi(todayStr, "ngn,eur");

      if ("err" in rates) {
        setFetchError(rates.message || "unable to fetch exchange rates");
        return;
      }

      if (Object.keys(rates).length) {
        setRatesCache({ [todayStr]: rates });
      }
    }

    const newBudget = {
      ...data,
      id: Date.now(),
      currency,
    };
    setExists(false);
    setFetchError(null);
    addBudget(newBudget);
    setIsAddBudgetOpen(false);
  };

  useEscapeModal(true, setIsAddBudgetOpen);

  return (
    <div
      className="backDrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) setIsAddBudgetOpen(false);
      }}
      ref={modalRef}
    >
      <form
        className="bg-BODY-BG flex w-50 min-w-max flex-col gap-3 rounded-md p-3"
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className="flex justify-between">
          <h3 className="font-bold">Add Budget</h3>
          <Xbutton closeFunc={() => setIsAddBudgetOpen(false)} />
        </div>
        <p className="text-LIGHT-TEXT -mt-2 text-[0.8rem]">
          Set a monthly limit for a spending category
        </p>
        {fetchError && (
          <p className="text-DANGER text-[0.8rem] font-semibold">
            {fetchError}
          </p>
        )}
        <div className="input-label">
          <label htmlFor="budgetCategory">Category</label>
          <Controller
            name="category"
            control={control}
            render={({ field }) => (
              <Select
                options={getFilteredCategories("expense")}
                id="budgetCategory"
                value={field.value}
                setValue={field.onChange}
              />
            )}
          />
          {errors?.category && (
            <p className="text-[0.8rem] text-red-500">
              {errors.category.message}
            </p>
          )}
        </div>
        <div className="input-label">
          <label htmlFor="limit">Monthly Limit {`(${symbol})`}</label>
          <Controller
            control={control}
            name="limit"
            render={({ field }) => (
              <input
                type="text"
                id="limit"
                value={field.value ?? ""}
                onChange={(e) => field.onChange(handleAmount(e))}
              />
            )}
          />
          {errors?.limit && (
            <p className="text-[0.8rem] text-red-500">{errors.limit.message}</p>
          )}
        </div>

        {exists && (
          <p className="text-[0.7rem] font-bold text-red-500">
            A budget already exists for the category Edit its limit instead
          </p>
        )}
        <div className="mt-4 flex justify-end gap-2">
          <button
            className="white-button"
            type="button"
            onClick={() => setIsAddBudgetOpen(false)}
          >
            Cancel
          </button>
          <button className="green-button" type="submit">
            <LuCheck /> Add Budget
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddBudget;
