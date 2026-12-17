import useFocusTrap from "../../hooks/useFocusTrap";
import { useStoreActions } from "../../store";
import Xbutton from "../buttons/Xbutton";

type ClearAllPropsType = {
  setIsClearAllOpen: (b: boolean) => void;
};

const ClearAll = ({ setIsClearAllOpen }: ClearAllPropsType) => {
  const modalRef = useFocusTrap(true);
  const setTransactions = useStoreActions(
    (actions) => actions.history.setTransactions,
  );
  const setGoals = useStoreActions((actions) => actions.targets.setGoals);
  const setBudgets = useStoreActions(
    (actions) => actions.allocations.setBudgets,
  );
  const handleClear = () => {
    setTransactions([]);
    setBudgets([]);
    setGoals([]);
    setIsClearAllOpen(false);
  };
  return (
    <div className="backDrop" ref={modalRef}>
      <div className="bg-BODY-BG my-auto flex w-100 flex-col gap-2 rounded-md p-3">
        <div className="flex justify-between">
          <p className="font-bold">Clear all finance data?</p>
          <Xbutton closeFunc={() => setIsClearAllOpen(false)} />
        </div>
        <p className="text-LIGHT-TEXT text-[0.8rem]">
          This removes all transactions, budgets, and goal contributions for
          this session. This cannot be undone
        </p>
        <div className="flex justify-end gap-2">
          <button
            className="border-DARK-GREEN hover:bg-GREEN cursor-pointer rounded-md border px-2 py-1 text-[0.8rem] hover:text-white"
            onClick={() => setIsClearAllOpen(false)}
          >
            Keep my data
          </button>
          <button
            className="cursor-pointer rounded-md border bg-red-600 px-2 py-1 text-[0.8rem] text-white hover:brightness-110 hover:filter"
            onClick={handleClear}
          >
            Clear All Data
          </button>
        </div>
      </div>
    </div>
  );
};

export default ClearAll;
