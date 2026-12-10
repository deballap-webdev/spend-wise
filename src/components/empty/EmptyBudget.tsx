type PropsType = {
  setIsAddBudgetOpen: (b: boolean) => void;
};
const EmptyBudget = ({ setIsAddBudgetOpen }: PropsType) => {
  return (
    <div className="my-20 flex flex-col items-center gap-1">
      <p className="text-[0.8rem] font-bold">No monthly budgets yet</p>
      <p className="text-LIGHT-TEXT text-[0.8rem]">
        Set a limit for your next month of spending
      </p>
      <button className="green-button" onClick={() => setIsAddBudgetOpen(true)}>
        {" "}
        + Add Budget
      </button>
    </div>
  );
};

export default EmptyBudget;
