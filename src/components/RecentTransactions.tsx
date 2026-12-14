import { useStoreState } from "../store";
import RecentTransRow from "./RecentTransRow";
import { Link } from "react-router";
const RecentTransactions = () => {
  const recentTrans = useStoreState(
    (state) => state.history.recentTransactions,
  );
  return (
    <div className="bg-CARD-BG border-BORDER min-w-fit grow-2 basis-0 rounded-[15px] border">
      <div className="flex flex-row justify-between p-4">
        <h3 className="font-bold">Recent Transactions</h3>
        <Link
          className="text-green-500 hover:underline hover:decoration-1"
          to="transactions"
        >
          {"View all ›"}
        </Link>
      </div>
      {recentTrans.map((trans) => (
        <RecentTransRow key={trans.id} trans={trans} />
      ))}
      {recentTrans.length === 0 && (
        <p className="text-LIGHT-TEXT mt-8 text-center text-[clamp(2vh,1rem,2.5vh)]">
          No transactions yet.
        </p>
      )}
    </div>
  );
};

export default RecentTransactions;
