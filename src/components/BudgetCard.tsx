import { LuTriangleAlert } from "react-icons/lu";
import getIcon from "../utils/getIcon";
import properCase from "../utils/properCase";
import { useStoreState, useStoreActions } from "../store";
import { useState } from "react";
import EditBudget from "./modals/EditBudget";
import Delete from "./modals/Delete";
import convCurrency from "../utils/convCurrency";
import EditButton from "./buttons/EditButton";
import DeleteButton from "./buttons/DeleteButton";
import type { Budget } from "../types";
import getCurrencyRate from "../utils/getCurrencyRate";

type BudgetCardPropsType = {
  budget: Budget;
};

const BudgetCard = ({ budget }: BudgetCardPropsType) => {
  const currency = useStoreState((state) => state.settings.currency);
  const icon = getIcon(budget.category);
  const getTotalForCategoryInCycle = useStoreState(
    (state) => state.getTotalForCategoryInCycle,
  );
  const amount = getTotalForCategoryInCycle(budget.category);
  const symbol = useStoreState((state) => state.settings.symbol);
  const [isEditBudgetOpen, setIsEditBugetOPen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const deleteBudget = useStoreActions(
    (actions) => actions.allocations.deleteBudget,
  );
  const cache = useStoreState((state) => state.ratesCache.cache);
  const latestDate = useStoreState((state) => state.ratesCache.latestDate);
  const rateToUSD = getCurrencyRate(
    cache,
    budget.currency,
    undefined,
    latestDate,
  );
  const targetRate = getCurrencyRate(cache, currency, undefined, latestDate);
  const convLimit = convCurrency(budget.limit, currency, rateToUSD, targetRate);
  const percent = parseFloat(((amount / convLimit) * 100).toFixed(2));
  return (
    <div className="bg-CARD-BG border-BORDER flex w-100 flex-col gap-3 rounded-[15px] border p-4">
      <div className="flex flex-wrap items-center justify-between">
        <div className="flex items-center gap-3">
          {icon}
          <p className="font-bold">{properCase(budget.category)} Budget</p>
        </div>
        <div className="flex items-center gap-2">
          {percent > 100 && (
            <div className="bg-LIGHT-RED text-DANGER flex items-center gap-1 rounded-sm px-2 py-1 text-[0.7rem] font-bold">
              <LuTriangleAlert /> Budget Exceeded
            </div>
          )}
          <EditButton
            editFunction={() => setIsEditBugetOPen(true)}
            itemName=""
          />
          <DeleteButton setIsDeleteOpen={setIsDeleteOpen} itemName="" />
        </div>
      </div>
      <p className="text-[1.2rem] font-bold">
        {symbol}
        {amount.toLocaleString()}
      </p>
      <p className="text-LIGHT-TEXT -mt-2 text-[0.8rem]">
        spent of {symbol}
        {convLimit.toLocaleString()} monthly budget
      </p>
      <div className="bg-RANGE-BG mt-3 h-2 rounded-md">
        <div
          className={`bg-GREEN h-2 rounded-md ${percent < 100 ? `bg-DANGER` : ""}`}
          style={{
            width: percent < 100 ? `${percent}%` : "100%",
          }}
        ></div>
      </div>
      <div className="flex flex-row-reverse justify-between">
        <p
          className={`text-[0.8rem] font-medium ${percent < 100 ? "text-GREEN2" : percent === 100 ? "text-WARNING" : "text-DANGER"}`}
        >
          {percent}%
        </p>
        <p className="text-[0.8rem]">
          {amount <= convLimit
            ? `${symbol}${(convLimit - amount).toLocaleString()} remaining`
            : `${symbol}${(amount - convLimit).toLocaleString()} over budget`}
        </p>
      </div>
      {isEditBudgetOpen && (
        <EditBudget
          setIsEditBudgetOpen={setIsEditBugetOPen}
          budget={budget}
          convLimit={convLimit}
        />
      )}
      {isDeleteOpen && (
        <Delete
          deleteFunction={deleteBudget}
          functionParam={budget.id}
          description={properCase(`${budget.category} Budget`)}
          headText={properCase(`${budget.category} Budget`)}
          setIsDeleteOpen={setIsDeleteOpen}
        />
      )}
    </div>
  );
};

export default BudgetCard;
