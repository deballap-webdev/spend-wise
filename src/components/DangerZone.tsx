import { useState } from "react";
import ClearAll from "./modals/ClearAll";
const DangerZone = () => {
  const [isClearAllOpen, setIsClearAllOpen] = useState(false);
  return (
    <div className="bg-CARD-BG border-BORDER max-w-200 rounded-[15px] border">
      <p className="border-BORDER border-b p-3 font-bold text-red-500">
        Danger Zone
      </p>
      <div className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-bold">Clear All Data</p>
          <p className="text-LIGHT-TEXT hidden text-[0.7rem] sm:block">
            Permanetly remove all transactions, budgets, and savings progress
            from this session
          </p>
        </div>
        <button
          className="w-fit cursor-pointer rounded-md bg-red-600 px-2 py-0.5 text-nowrap text-white hover:brightness-110 hover:filter"
          onClick={() => setIsClearAllOpen(true)}
        >
          Clear all
        </button>
      </div>
      {isClearAllOpen && <ClearAll setIsClearAllOpen={setIsClearAllOpen} />}
    </div>
  );
};

export default DangerZone;
