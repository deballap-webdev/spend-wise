import { useStoreActions, useStoreState } from "../../store";
import { useState } from "react";
import handleAmount from "../../utils/handleAmount";
import convCurrency from "../../utils/convCurrency";
import useEscapeModal from "../../hooks/useEscapeModal";
import Xbutton from "../buttons/Xbutton";
import type { Goal } from "../../types";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, type SubmitHandler } from "react-hook-form";
import { ContributionSchema } from "../../schemas/formSchema";

type PropsType = {
  goal: Goal;
  setIsAddContOpen: (b: boolean) => void;
};

type ContributionInput = z.input<typeof ContributionSchema>;
type ContributionOutput = z.output<typeof ContributionSchema>;

const AddContribution = ({ goal, setIsAddContOpen }: PropsType) => {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ContributionInput, unknown, ContributionOutput>({
    resolver: zodResolver(ContributionSchema),
  });

  const onSubmit: SubmitHandler<ContributionOutput> = (data) => {
    if (data.amount <= 0) {
      setInvalid(true);
      return;
    }

    const updatedGoal = {
      ...goal,
      savedAmount:
        Number(goal.savedAmount) +
        convCurrency(data.amount, goal.currency, targetRate, rateToUSD),
    };

    editGoal(updatedGoal);
    setIsAddContOpen(false);
    setInvalid(false);
  };

  const symbol = useStoreState((state) => state.settings.symbol);
  const editGoal = useStoreActions((actions) => actions.targets.editGoal);
  const [invalid, setInvalid] = useState(false);
  const cache = useStoreState((state) => state.ratesCache.cache);
  const latestDate = useStoreState((state) => state.ratesCache.latestDate);
  const currency = useStoreState((state) => state.settings.currency);
  const rateToUSD = latestDate ? cache[latestDate][goal.currency] : 1;
  const targetRate = latestDate ? cache[latestDate][currency] : 1;

  const convSavedAmount = convCurrency(
    goal.savedAmount,
    currency,
    rateToUSD,
    targetRate,
  );

  const convtargetAmount = convCurrency(
    goal.targetAmount,
    currency,
    rateToUSD,
    targetRate,
  );

  useEscapeModal(true, setIsAddContOpen);
  return (
    <div className="backDrop">
      <form
        className="bg-BODY-BG flex w-100 flex-col gap-3 rounded-md p-3"
        onSubmit={() => handleSubmit(onSubmit)}
      >
        <div className="flex justify-between">
          <h3 className="font-bold">Add Contribution</h3>
          <Xbutton closeFunc={() => setIsAddContOpen(false)} />
        </div>
        <p className="text-LIGHT-TEXT text-[0.8rem]">
          {goal.name} • {symbol}
          {convtargetAmount - convSavedAmount} remaining
        </p>
        <div className="input-label">
          <label htmlFor="contributeAmount">Amount{`(${symbol})`}</label>
          <Controller
            control={control}
            name="amount"
            render={({ field }) => (
              <input
                type="text"
                placeholder="0.00"
                id="contributeAmount"
                min="0.01"
                required
                value={field.value}
                onChange={(e) => field.onChange(handleAmount(e))}
              />
            )}
          />

          {invalid && (
            <p className="text-[0.7rem] text-red-500">
              Please enter a value greater than 0
            </p>
          )}
        </div>
        <div className="flex justify-end gap-3">
          <button
            type="button"
            className="white-button"
            onClick={() => setIsAddContOpen(false)}
          >
            Cancel
          </button>
          <button className="green-button" type="submit">
            + Add Contribution
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddContribution;
