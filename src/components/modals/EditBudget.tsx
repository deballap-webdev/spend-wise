import { LuCheck } from "react-icons/lu";
import Select from "../Select";
import { useStoreActions, useStoreState } from "../../store";
import { useState } from "react";
import handleAmount from "../../utils/handleAmount";
import useEscapeModal from "../../hooks/useEscapeModal";
import Xbutton from "../buttons/Xbutton";
import convCurrency from "../../utils/convCurrency";
import type { Budget } from "../../types";
import { Controller, useForm, type SubmitHandler } from "react-hook-form";
import { BudgetSchema } from "../../schemas/formSchema";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import useFocusTrap from "../../hooks/useFocusTrap";
import getCurrencyRate from "../../utils/getCurrencyRate";

type BudgetInput = z.input<typeof BudgetSchema>;
type BudgetOutput = z.output<typeof BudgetSchema>;

type PropsType = {
  budget: Budget;
  setIsEditBudgetOpen: (b: boolean) => void;
  convLimit: number;
};

const EditBudget = ({ budget, setIsEditBudgetOpen, convLimit }: PropsType) => {
  const modalRef = useFocusTrap(true);
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<BudgetInput, unknown, BudgetOutput>({
    resolver: zodResolver(BudgetSchema),
    defaultValues: {
      limit: convLimit.toString(),
      category: budget.category,
    },
  });

  const getFilteredCategories = useStoreState(
    (state) => state.getFilteredCategories,
  );
  const categoryArray = getFilteredCategories("expense");
  const cache = useStoreState((state) => state.ratesCache.cache);
  const currency = useStoreState((state) => state.settings.currency);
  const latestDate = useStoreState((state) => state.ratesCache.latestDate);
  const rateToUSD = getCurrencyRate(
    cache,
    budget.currency,
    undefined,
    latestDate,
  );
  const targetRate = getCurrencyRate(cache, currency, undefined, latestDate);
  const editBudget = useStoreActions(
    (actions) => actions.allocations.editBudget,
  );
  const [exists, setExists] = useState(false);
  const symbol = useStoreState((state) => state.settings.symbol);
  const budgets = useStoreState((state) => state.allocations.budgets);

  const onSubmit: SubmitHandler<BudgetOutput> = (data) => {
    const existingBudget = budgets.find(
      (b) => b.category === data.category && b !== budget,
    );
    if (existingBudget) {
      setExists(true);
      return;
    }
    const updatedBudget = {
      ...budget,
      ...data,
      limit: convCurrency(data.limit, budget.currency, targetRate, rateToUSD),
    };
    setExists(false);
    editBudget(updatedBudget);
    setIsEditBudgetOpen(false);
  };

  useEscapeModal(true, setIsEditBudgetOpen);
  return (
    <div
      className="backDrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) setIsEditBudgetOpen(false);
      }}
      ref={modalRef}
    >
      <form
        className="bg-BODY-BG my-auto flex w-50 min-w-max flex-col gap-3 rounded-md p-3"
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className="flex justify-between">
          <h3 className="font-bold">Edit Budget</h3>
          <Xbutton closeFunc={() => setIsEditBudgetOpen(false)} />
        </div>
        <p className="text-LIGHT-TEXT -mt-2 mb-2 text-[0.8rem]">
          Update your monthly spending limit
        </p>
        <div className="input-label">
          <label htmlFor="category">Category</label>

          <Controller
            control={control}
            name="category"
            render={({ field }) => (
              <Select
                id="editCategory"
                options={categoryArray}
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
                name="limit"
                id="limit"
                value={field.value ?? ""}
                onChange={(e) => field.onChange(handleAmount(e.target.value))}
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
        <div className="flex justify-end gap-2">
          <button
            type="button"
            className="white-button"
            onClick={() => setIsEditBudgetOpen(false)}
          >
            Cancel
          </button>
          <button type="submit" className="green-button">
            <LuCheck /> Save Changes
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditBudget;
