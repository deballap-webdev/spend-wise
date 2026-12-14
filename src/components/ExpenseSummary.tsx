import { useStoreState } from "../store";
import type { CategoryType } from "../types";
import ProgressBar from "./ProgressBar";

type colorLookUpType = Record<CategoryType, string>;

const ExpenseSummary = () => {
  const getTotalAmountInCycle = useStoreState(
    (state) => state.getTotalAmountInCycle,
  );
  const symbol = useStoreState((state) => state.settings.symbol);
  const categoryArray = useStoreState((state) => state.categoryArray);
  const colorLookUp: Partial<colorLookUpType> = {
    food: "#00a979",
    entertainment: "#a975ce",
    transport: "#3496de",
    bills: "#dfa635",
    health: "grey",
    shopping: "magenta",
  };

  return (
    <div className="bg-CARD-BG border-BORDER rounded-[15px] border p-4">
      <h3 className="mr-8">Expenses by Category</h3>
      <div className="flex flex-col gap-3 py-4">
        {categoryArray.map((cat) => (
          <ProgressBar
            key={cat.value}
            category={cat.label}
            color={colorLookUp[cat.value] || ""}
          />
        ))}
      </div>
      <div className="border-BORDER flex items-center justify-between border-t pt-4">
        <p className="text-LIGHT-TEXT text-[0.8rem]">Total category spend</p>
        <p className="text-[0.8rem] font-bold">
          {symbol}
          {getTotalAmountInCycle("expense").toLocaleString()}
        </p>
      </div>
    </div>
  );
};

export default ExpenseSummary;
