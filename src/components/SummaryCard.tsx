import type { ReactElement } from "react";
import { useStoreState } from "../store";

type SummaryCardPropsType = {
  amount: string;
  icon: ReactElement;
  color: string;
  text: string;
  change: number;
};

const SummaryCard = ({
  amount,
  icon,
  color,
  text,
  change,
}: SummaryCardPropsType) => {
  const symbol = useStoreState((state) => state.settings.symbol);
  return (
    <div className="bg-CARD-BG border-BORDER flex h-40 grow flex-col justify-evenly rounded-[20px] border p-3">
      <div className="flex flex-row items-center justify-between">
        <p className="text-[0.7rem]">{text}</p>
        {icon}
      </div>
      <p className="text-[1.2rem] font-bold" style={{ color: `${color}` }}>
        {amount}
      </p>
      {Number(change) && Number.isFinite(change) ? (
        <p className={`text-[0.7rem]`}>
          {" "}
          <span
            className={`${change < 0 ? "text-red-600" : "text-GREEN"} font-bold`}
          >
            {change > 0 ? "+" : "-"}
            {symbol}
            {Math.abs(change).toLocaleString()}{" "}
          </span>
          vs last cycle
        </p>
      ) : (
        <p className="text-[0.8rem]">No data for prior cycle</p>
      )}
    </div>
  );
};

export default SummaryCard;
