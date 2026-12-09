import useActiveComponent from "../hooks/useActiveOutlet";
import SummaryCardWrapper from "../components/SummaryCardWrapper";
import RecentTransactions from "../components/RecentTransactions";
import ExpenseSummary from "../components/ExpenseSummary";
import BarChart from "../components/BarChart";
import { Link } from "react-router";
import GoalCard from "../components/GoalCard";
import { useStoreState } from "../store";
const Dashboard = () => {
  const goals = useStoreState((state) => state.targets.goals);
  useActiveComponent("Dashboard");
  return (
    <main className="bg-BODY-BG flex flex-col gap-4 px-4 pt-4 pb-12">
      <h2>Your money, at a glance.</h2>
      <SummaryCardWrapper />
      <div className="flex flex-wrap gap-3">
        <RecentTransactions />
        <div className="relative min-w-fit grow basis-0">
          <Link
            to="analytics"
            className="hover:bg-LIGHT-GREEN absolute top-4 right-1.5 flex h-8 w-8 items-center justify-center rounded-md"
          >
            •••
          </Link>
          <ExpenseSummary />
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        <div className="min-w-200px grow-2 basis-0">
          <BarChart />
        </div>
        {goals.length && (
          <div className="grow basis-0">
            <GoalCard goal={goals[0]} />{" "}
          </div>
        )}
      </div>
    </main>
  );
};

export default Dashboard;
