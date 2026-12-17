import SummaryCard from "./SummaryCard";
import { LuWallet, LuArrowDown, LuArrowUp } from "react-icons/lu";
import { useStoreState } from "../store";

const SummaryCardWrapper = () => {
  const symbol = useStoreState((state) => state.settings.symbol);
  const getTotalAmountInCycle = useStoreState(
    (state) => state.getTotalAmountInCycle,
  );
  const isDark = useStoreState((state) => state.settings.isDark);
  const totalExpenses = getTotalAmountInCycle("expense");
  const totalIncome = getTotalAmountInCycle("income");
  const changeInBal = useStoreState((state) => state.changeInBal);
  const changeInIncome = useStoreState((state) => state.changeInIncome);
  const changeInExpense = useStoreState((state) => state.changeInExpense);
  return (
    <div className="flex w-full flex-row flex-wrap gap-3">
      <SummaryCard
        text="Total Balance"
        amount={`${symbol}${(totalIncome - totalExpenses).toLocaleString()}`}
        change={changeInBal}
        icon={<LuWallet className="icon" />}
        color={isDark ? "#f1f5f9" : "#0f172a"}
      />
      <SummaryCard
        text="Total Income"
        amount={`${symbol}${totalIncome.toLocaleString()}`}
        change={changeInIncome}
        icon={<LuArrowDown className="bg-LIGHT-GREEN h-8 w-8 rounded-lg p-2" />}
        color="#009464"
      />
      <SummaryCard
        text="Total Expenses"
        amount={`${symbol}${totalExpenses.toLocaleString()}`}
        change={changeInExpense}
        icon={<LuArrowUp className="bg-LIGHT-RED h-8 w-8 rounded-lg p-2" />}
        color="#de4544"
      />
    </div>
  );
};

export default SummaryCardWrapper;
