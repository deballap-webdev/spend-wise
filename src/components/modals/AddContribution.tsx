import { useStoreActions, useStoreState } from "../../store";
import handleAmount from "../../utils/handleAmount";
import convCurrency from "../../utils/convCurrency";
import useEscapeModal from "../../hooks/useEscapeModal";
import Xbutton from "../buttons/Xbutton";
import type { Goal } from "../../types";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, type SubmitHandler } from "react-hook-form";
import { ContributionSchema } from "../../schemas/formSchema";
import useFocusTrap from "../../hooks/useFocusTrap";
import getCurrencyRate from "../../utils/getCurrencyRate";

type PropsType = {
  goal: Goal;
  setIsAddContOpen: (b: boolean) => void;
};

type ContributionInput = z.input<typeof ContributionSchema>;
type ContributionOutput = z.output<typeof ContributionSchema>;

const AddContribution = ({ goal, setIsAddContOpen }: PropsType) => {
  const modalRef = useFocusTrap(true);
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ContributionInput, unknown, ContributionOutput>({
    resolver: zodResolver(ContributionSchema),
  });

  const onSubmit: SubmitHandler<ContributionOutput> = (data) => {
    const updatedGoal = {
      ...goal,
      savedAmount:
        Number(goal.savedAmount) +
        convCurrency(data.amount, goal.currency, targetRate, rateToUSD),
    };

    editGoal(updatedGoal);
    setIsAddContOpen(false);
  };

  const symbol = useStoreState((state) => state.settings.symbol);
  const editGoal = useStoreActions((actions) => actions.targets.editGoal);
  const cache = useStoreState((state) => state.ratesCache.cache);
  const latestDate = useStoreState((state) => state.ratesCache.latestDate);
  const currency = useStoreState((state) => state.settings.currency);
  const rateToUSD = getCurrencyRate(
    cache,
    goal.currency,
    undefined,
    latestDate,
  );
  const targetRate = getCurrencyRate(cache, currency, undefined, latestDate);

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
    <div className="backDrop" ref={modalRef}>
      <form
        className="bg-BODY-BG my-auto flex h-fit w-100 flex-col gap-3 rounded-md p-3"
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className="flex justify-between">
          <h3 className="font-bold">Add Contribution</h3>
          <Xbutton closeFunc={() => setIsAddContOpen(false)} />
        </div>
        <p className="text-LIGHT-TEXT text-[0.8rem]">
          {goal.name} • {symbol}
          {(convtargetAmount - convSavedAmount).toFixed(2)} remaining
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

                value={field.value ?? ""}
                onChange={(e) => field.onChange(handleAmount(e.target.value))}
              />
            )}
          />
          {errors?.amount && (
            <p className="text-[0.8rem] text-red-500">
              {errors.amount.message}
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
