import { persist, action, type Action } from "easy-peasy";
import type { Goal } from "../types";

type TargetsModelType = {
  goals: Goal[];
  addGoal: Action<TargetsModelType, Goal>;
  deleteGoal: Action<TargetsModelType, number>;
  editGoal: Action<TargetsModelType, Goal>;
  setGoals: Action<TargetsModelType, Goal[] | []>;
};

const targetsModel: TargetsModelType = persist(
  {
    goals: [],
    addGoal: action((state, payload) => {
      state.goals.push(payload);
    }),
    deleteGoal: action((state, payload) => {
      state.goals = state.goals.filter((goal) => goal.id !== payload);
    }),
    editGoal: action((state, payload) => {
      state.goals = state.goals.map((goal) =>
        goal.id === payload.id ? payload : goal,
      );
    }),
    setGoals: action((state, payload) => {
      state.goals = payload;
    }),
  },
  {
    storage: localStorage,
  },
);

export default targetsModel;
