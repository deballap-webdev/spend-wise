import useActiveComponent from "../hooks/useActiveOutlet";
import { useState } from "react";
import { useStoreRehydrated } from "easy-peasy";
import { useStoreState } from "../store";
import AddBudget from "../components/modals/AddBudget";
import BudgetCard from "../components/BudgetCard";
import EmptyBudget from "../components/empty/EmptyBudget";
import GoalCard from "../components/GoalCard";
import Loading from "../components/empty/Loading";
import { getCycleDates } from "../utils/filterTransByBudgetCycle";
import { format } from "date-fns";
import EmptyGoal from "../components/empty/EmptyGoal";

const Budgets = () => {
  useActiveComponent("Budgets");
  const [isAddBudgetOpen, setIsAddBudgetOpen] = useState(false);
  const budgets = useStoreState((state) => state.allocations.budgets);
  const goals = useStoreState((state) => state.targets.goals);
  const startDate = useStoreState((state) => state.settings.startDate);
  const cycleStart = getCycleDates(startDate).cycleStart;
  const cycleEnd = getCycleDates(startDate).cycleEnd;
  const isRehydrated = useStoreRehydrated();
  if (!isRehydrated) return <Loading />;
  return (
    <main className="bg-BODY-BG min-h-[calc(100vh-80px)] grow px-4 pt-4 pb-12">
      <div className="flex items-center justify-between">
        <div className="mb-6">
          <h2 className="text-[1.2rem] font-bold">Monthly Budgets</h2>
          <p className="text-LIGHT-TEXT text-[0.8rem]">
            Stay on top of your spending
          </p>
        </div>
        <button
          className="green-button"
          onClick={() => setIsAddBudgetOpen(true)}
        >
          + Add Budget
        </button>
      </div>

      <p className="dateRange mb-2 text-[0.8rem] font-bold">
        Budget Cycle Started {format(cycleStart, "d MMM yyyy")} and ends{" "}
        {format(cycleEnd, "d MMM yyyy")}
      </p>
      <div className="flex flex-wrap gap-3">
        {budgets.map((budget) => (
          <BudgetCard budget={budget} key={budget.id} />
        ))}
      </div>

      {isAddBudgetOpen && <AddBudget setIsAddBudgetOpen={setIsAddBudgetOpen} />}
      {budgets.length === 0 && (
        <EmptyBudget setIsAddBudgetOpen={setIsAddBudgetOpen} />
      )}

      <h3 className="my-4 text-[0.8rem] font-bold">Saving Goals</h3>
      <div className="flex flex-wrap gap-3">
        {goals.map((goal) => (
          <GoalCard goal={goal} key={goal.id} />
        ))}
      </div>

      {goals.length === 0 && <EmptyGoal />}
    </main>
  );
};

export default Budgets;
