import { LuCheck } from "react-icons/lu";
import handleAmount from "../../utils/handleAmount";
import { useStoreActions, useStoreState } from "../../store";
import useEscapeModal from "../../hooks/useEscapeModal";
import Xbutton from "../buttons/Xbutton";
import { GoalSchema } from "../../schemas/formSchema";
import type z from "zod";
import { Controller, useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import useFocusTrap from "../../hooks/useFocusTrap";
import { useState } from "react";
import currencyApi from "../../api/currencyApi";

type GoalInput = z.input<typeof GoalSchema>;
type GoalOutput = z.output<typeof GoalSchema>;

type PropsType = {
  setIsCreateGoalOpen: (b: boolean) => void;
};

const CreateGoal = ({ setIsCreateGoalOpen }: PropsType) => {
  const modalRef = useFocusTrap(true);
  const {
    control,
    register,
    formState: { errors },
    handleSubmit,
  } = useForm<GoalInput, unknown, GoalOutput>({
    resolver: zodResolver(GoalSchema),
  });

  const addGoal = useStoreActions((actions) => actions.targets.addGoal);
  const currency = useStoreState((state) => state.settings.currency);
  const symbol = useStoreState((state) => state.settings.symbol);

  const latestDate = useStoreState((state) => state.ratesCache.latestDate);
  const [fetchError, setFetchError] = useState<null | string>(null);

  const setRatesCache = useStoreActions(
    (actions) => actions.ratesCache.setRateCache,
  );

  const onSubmit: SubmitHandler<GoalOutput> = async (data) => {
    const newGoal = {
      ...data,
      id: Date.now(),
      currency,
    };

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

    addGoal(newGoal);
    setIsCreateGoalOpen(false);
    setFetchError(null);
  };

  useEscapeModal(true, setIsCreateGoalOpen);
  return (
    <div
      className="backDrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setIsCreateGoalOpen(false);
        }
      }}
      ref={modalRef}
    >
      <form
        className="bg-BODY-BG my-auto flex w-50 min-w-max flex-col gap-3 rounded-md p-2"
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className="flex justify-between">
          <h3 className="font-bold">Create Goal</h3>
          <Xbutton closeFunc={() => setIsCreateGoalOpen(false)} />
        </div>

        <p className="text-LIGHT-TEXT -mt-2 text-[0.8rem]">
          Give your next milestone a name
        </p>
        {fetchError && (
          <p className="text-DANGER text-[0.8rem] font-semibold">
            {fetchError}
          </p>
        )}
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
            <p className="text-DANGER text-[0.8rem]">{errors.name.message}</p>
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
              <p className="text-DANGER text-[0.8rem]">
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
                  placeholder="0"
                  className="border-BORDER bg-INPUT-BG rounded-md border px-2 py-2 text-[0.8rem]"

                  value={field.value ?? ""}
                  onChange={(e) => field.onChange(handleAmount(e.target.value))}
                />
              )}
            />
            {errors?.savedAmount && (
              <p className="text-DANGER text-[0.8rem]">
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
            <p className="text-DANGER text-[0.8rem]">
              {errors.targetDate.message}
            </p>
          )}
        </div>
        <div className="flex justify-end gap-2">
          <button
            className="white-button"
            type="button"
            onClick={() => setIsCreateGoalOpen(false)}
          >
            Cancel
          </button>
          <button className="green-button" type="submit">
            <LuCheck />
            Create Goal
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateGoal;
