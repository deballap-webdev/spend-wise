import useActiveComponent from "../hooks/useActiveOutlet";
import SummaryCardWrapper from "../components/SummaryCardWrapper";
import BarChart from "../components/BarChart";
import ExpenseSummary from "../components/ExpenseSummary";
const Analytics = () => {
  useActiveComponent("Analytics");
  return (
    <main className="bg-BODY-BG flex min-h-[calc(100vh-80px)] grow flex-col gap-4 px-4 pt-4 pb-12">
      <SummaryCardWrapper />
      <BarChart />
      <ExpenseSummary />
    </main>
  );
};

export default Analytics;
