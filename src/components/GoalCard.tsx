import { useState } from "react";
import { useStoreActions, useStoreState } from "../store";
import { LuTarget } from "react-icons/lu";
import { format, parseISO } from "date-fns";
import EditGoal from "./modals/EditGoal";
import Delete from "./modals/Delete";
import AddContribution from "./modals/AddContribution";
import convCurrency from "../utils/convCurrency";
import DeleteButton from "./buttons/DeleteButton";
import EditButton from "./buttons/EditButton";
import type { Goal } from "../types";
import getCurrencyRate from "../utils/getCurrencyRate";

type PropType = {
  goal: Goal;
};

const GoalCard = ({ goal }: PropType) => {
  const symbol = useStoreState((state) => state.settings.symbol);
  const percent = (goal.savedAmount / goal.targetAmount) * 100;
  const [isEditGoalOpen, setIsEditGoalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const deleteGoal = useStoreActions((actions) => actions.targets.deleteGoal);
  const dateTime = parseISO(goal.targetDate);
  const [isAddContOpen, setIsAddContOpen] = useState(false);
  const latestDate = useStoreState((state) => state.ratesCache.latestDate);
  const cache = useStoreState((state) => state.ratesCache.cache);
  const currency = useStoreState((state) => state.settings.currency);
  const rateToUSD = getCurrencyRate(
    cache,
    goal.currency,
    undefined,
    latestDate,
  );
  const targetRate = getCurrencyRate(cache, currency, undefined, latestDate);
  const convTargetAmount = convCurrency(
    goal.targetAmount,
    currency,
    rateToUSD,
    targetRate,
  );
  const convSavedAmount = convCurrency(
    goal.savedAmount,
    currency,
    rateToUSD,
    targetRate,
  );
  const status =
    goal.savedAmount < goal.targetAmount ? "in progress" : "completed";
  const editFunction = () => {
    setIsEditGoalOpen(true);
  };

  return (
    <div className="">
      <div className="bg-LIGHT-GREEN border-BORDER text-GREEN2 flex h-25 items-center justify-center rounded-tl-xl rounded-tr-xl border-x border-t text-[5rem]">
        <LuTarget />
      </div>
      <div className="bg-CARD-BG border-BORDER flex flex-col gap-3 rounded-br-xl rounded-bl-xl border-x border-b px-3 py-3">
        <div className="flex justify-between">
          <p className="font-bold">{goal.name}</p>
          <p className="bg-BORDER text-GREEN rounded-md px-2 py-0.5 text-[0.8rem] font-medium">
            {status}
          </p>
        </div>

        <p className="text-[0.8rem]">{`Target: ${convTargetAmount.toLocaleString()}`}</p>
        <p className="text-[0.8rem]">
          Target Date: {dateTime ? format(dateTime, "d MMM yyyy") : "N/A"}
        </p>
        <p className="text-[1.2rem] font-bold">
          {`${symbol}${convSavedAmount.toLocaleString()} `}
          <span className="text-[0.7rem] font-normal">saved</span>
        </p>
        <div className="bg-RANGE-BG h-2 w-full rounded-md">
          <div
            className="bg-GREEN h-2 rounded-md"
            style={{ width: percent <= 100 ? `${percent}%` : "100%" }}
          ></div>
        </div>
        <p className="text-[0.7rem]">
          {symbol}
          {convSavedAmount <= convTargetAmount
            ? (convTargetAmount - convSavedAmount).toLocaleString()
            : 0}{" "}
          remaining
        </p>
        <div className="flex justify-between">
          <button
            className="green-button text-nowrap"
            onClick={() => setIsAddContOpen(true)}
          >
            + Add contribution
          </button>
          <div className="flex">
            <EditButton editFunction={editFunction} itemName="" />
            <DeleteButton setIsDeleteOpen={setIsDeleteOpen} itemName="" />
          </div>
        </div>
      </div>
      {isEditGoalOpen && (
        <EditGoal goal={goal} setIsEditGoalOpen={setIsEditGoalOpen} />
      )}
      {isDeleteOpen && (
        <Delete
          setIsDeleteOpen={setIsDeleteOpen}
          functionParam={goal.id}
          description={goal.name}
          headText={goal.name}
          deleteFunction={deleteGoal}
        />
      )}
      {isAddContOpen && (
        <AddContribution goal={goal} setIsAddContOpen={setIsAddContOpen} />
      )}
    </div>
  );
};

export default GoalCard;
