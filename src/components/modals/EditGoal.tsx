import handleAmount from "../../utils/handleAmount";
import { LuCheck } from "react-icons/lu";
import { useStoreActions, useStoreState } from "../../store";
import convCurrency from "../../utils/convCurrency";
import useEscapeModal from "../../hooks/useEscapeModal";
import Xbutton from "../buttons/Xbutton";
import type { Goal } from "../../types";
import { Controller, useForm, type SubmitHandler } from "react-hook-form";
import { GoalSchema } from "../../schemas/formSchema";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import useFocusTrap from "../../hooks/useFocusTrap";
import getCurrencyRate from "../../utils/getCurrencyRate";

type PropsType = {
  setIsEditGoalOpen: (b: boolean) => void;
  goal: Goal;
};

type GoalInput = z.input<typeof GoalSchema>;
type GoalOutput = z.output<typeof GoalSchema>;

const EditGoal = ({ setIsEditGoalOpen, goal }: PropsType) => {
  const modalRef = useFocusTrap(true);
  const convAmount = (amount: number) =>
    convCurrency(Number(amount), goal.currency, targetRate, rateToUSD);
  const currency = useStoreState((state) => state.settings.currency);
  const latestDate = useStoreState((state) => state.ratesCache.latestDate);
  const cache = useStoreState((state) => state.ratesCache.cache);
  const rateToUSD = getCurrencyRate(
    cache,
    goal.currency,
    undefined,
    latestDate,
  );
  const targetRate = getCurrencyRate(cache, currency, undefined, latestDate);
  const editGoal = useStoreActions((actions) => actions.targets.editGoal);
  const symbol = useStoreState((state) => state.settings.symbol);

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<GoalInput, unknown, GoalOutput>({
    resolver: zodResolver(GoalSchema),
    defaultValues: {
      targetDate: goal.targetDate,
      targetAmount: convCurrency(
        goal.targetAmount,
        currency,
        rateToUSD,
        targetRate,
      ).toString(),
      savedAmount: convCurrency(
        goal.savedAmount,
        currency,
        rateToUSD,
        targetRate,
      ).toString(),
      name: goal.name,
    },
  });

  const onSubmit: SubmitHandler<GoalOutput> = (data) => {
    const updatedGoal = {
      ...goal,
      ...data,
      savedAmount: convAmount(data.savedAmount),
      targetAmount: convAmount(data.targetAmount),
    };

    editGoal(updatedGoal);
    setIsEditGoalOpen(false);
  };
  useEscapeModal(true, setIsEditGoalOpen);
  return (
    <div
      className="backDrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) setIsEditGoalOpen(false);
      }}
      ref={modalRef}
    >
      <form
        className="bg-BODY-BG my-auto flex w-50 min-w-max flex-col gap-3 rounded-md p-2"
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className="flex justify-between">
          <h3 className="font-bold">Edit Goal</h3>
          <Xbutton closeFunc={() => setIsEditGoalOpen(false)} />
        </div>

        <p className="text-LIGHT-TEXT -mt-2 text-[0.8rem]">
          Adjust your savings goal
        </p>
        <div className="flex flex-col gap-1">
          <label htmlFor="goalName" className="text-[0.8rem] font-medium">
            Goal Name
          </label>
          <input
            type="text"
            id="goalName"
            placeholder="e.g Emergency Fund"
            className="border-BORDER bg-INPUT-BG rounded-md border px-2 py-2 text-[0.8rem]"
            {...register("name")}
          />
          {errors?.name && (
            <p className="text-[0.8rem] text-red-500">{errors.name.message}</p>
          )}
        </div>
        <div className="flex gap-3">
          <div className="flex w-1/2 flex-col gap-1">
            <label htmlFor="targetAmount" className="text-[0.8rem] font-medium">
              Target Amount {`(${symbol})`}
            </label>
            <Controller
              control={control}
              name="targetAmount"
              render={({ field }) => (
                <input
                  type="text"
                  id="targetAmount"
                  name="targetAmount"
                  placeholder="0.00"
                  className="border-BORDER bg-INPUT-BG rounded-md border px-2 py-2 text-[0.8rem]"
                  value={field.value ?? ""}
                  onChange={(e) => field.onChange(handleAmount(e.target.value))}
                />
              )}
            />
            {errors?.targetAmount && (
              <p className="text-[0.8rem] text-red-500">
                {errors.targetAmount.message}
              </p>
            )}
          </div>
          <div className="flex w-1/2 flex-col gap-1">
            <label htmlFor="savedAmount" className="text-[0.8rem] font-medium">
              Current Saved Amount {`(${symbol})`}
            </label>
            <Controller
              control={control}
              name="savedAmount"
              render={({ field }) => (
                <input
                  type="text"
                  id="savedAmount"
                  name="savedAmount"
                  placeholder="0"
                  className="border-BORDER bg-INPUT-BG rounded-md border px-2 py-2 text-[0.8rem]"

                  value={field.value ?? ""}
                  onChange={(e) => field.onChange(handleAmount(e.target.value))}
                />
              )}
            />
            {errors?.savedAmount && (
              <p className="text-[0.8rem] text-red-500">
                {errors.savedAmount.message}
              </p>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="targetDate" className="text-[0.8rem] font-medium">
            Target Date
          </label>
          <input
            type="date"
            id="targetDate"
            className="border-BORDER bg-INPUT-BG rounded-md border px-2 py-2 text-[0.8rem]"
            {...register("targetDate")}
          />
          {errors?.targetDate && (
            <p className="text-[0.8rem] text-red-500">
              {errors.targetDate.message}
            </p>
          )}
        </div>
        <div className="flex justify-end gap-2">
          <button
            className="white-button"
            type="button"
            onClick={() => setIsEditGoalOpen(false)}
          >
            Cancel
          </button>
          <button className="green-button" type="submit">
            <LuCheck />
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditGoal;
