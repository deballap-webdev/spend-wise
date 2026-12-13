import { LuTarget } from "react-icons/lu";
import { Link } from "react-router";

type PropsType = {
  setIsCreateGoalOpen?: (b: boolean) => void;
};

const EmptyGoal = ({ setIsCreateGoalOpen }: PropsType) => {
  return (
    <div className="mt-10 flex flex-col items-center gap-3">
      <LuTarget />
      <p className="text-[0.8rem] font-bold">No savings goals yet</p>
      <p className="text-LIGHT-TEXT text-[0.8rem]">
        Your next milestone starts here
      </p>
      {setIsCreateGoalOpen ? (
        <button
          className="green-button"
          onClick={() => setIsCreateGoalOpen(true)}
        >
          + Create Goal
        </button>
      ) : (
        <Link to="/goals" className="bg-GREEN rounded-md px-2 py-1 text-white">
          + Create Goal
        </Link>
      )}
    </div>
  );
};

export default EmptyGoal;
