import { useStoreState } from "../store";
import type { CategoryType } from "../types";

type ProgressBarPropsType = {
  color: string;
  category: CategoryType | Capitalize<CategoryType>;
};

const ProgressBar = ({ color, category }: ProgressBarPropsType) => {
  const percentage = useStoreState((state) => state.getPercentExpenseInCycle);
  const getTotalForCategoryInCycle = useStoreState(
    (state) => state.getTotalForCategoryInCycle,
  );
  const amount = getTotalForCategoryInCycle(
    category.toLowerCase() as CategoryType,
  );
  const symbol = useStoreState((state) => state.settings.symbol);
  return (
    <>
      <div
        className="flex items-center justify-between"
        data-testid="catContainer"
      >
        <div className="mb-1.5 flex items-center gap-2">
          <div
            className="h-2 w-2 rounded-[50%]"
            style={{ backgroundColor: `${color}` }}
          ></div>
          <div className="text-[0.8rem]">{category}</div>
        </div>

        <div className="text-[0.7rem] font-bold">
          {symbol}
          {amount.toLocaleString()}
        </div>
      </div>
      <div className="bg-RANGE-BG h-2 w-full rounded-lg">
        <div
          style={{
            width: `${percentage(`${category.toLowerCase() as CategoryType}`)}%`,
            backgroundColor: `${color}`,
          }}
          className="h-2 rounded-lg"
        ></div>
      </div>
    </>
  );
};

export default ProgressBar;
