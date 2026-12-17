import {
  LuFilm,
  LuBriefcase,
  LuCar,
  LuZap,
  LuHospital,
  LuBanana,
  LuShoppingCart,
} from "react-icons/lu";
import type { CategoryType } from "../types";
import type { ReactElement } from "react";

type IconLookUpType = Record<CategoryType, ReactElement>;

const getIcon = (category: CategoryType): ReactElement | "NA" => {
  const iconLookUp: IconLookUpType = {
    entertainment: <LuFilm className="icon text-PURPLE" />,
    food: <LuBanana className="icon text-GREEN" />,
    transport: <LuCar className="icon text-BLUE" />,
    bills: <LuZap className="icon text-MAIN-TEXT" />,
    health: <LuHospital className="icon text-[gray]" />,
    shopping: <LuShoppingCart className="icon text-[magenta]" />,
    income: <LuBriefcase className="icon text-GREEN2" />,
  };
  return iconLookUp[category] ? iconLookUp[category] : "NA";
};

export default getIcon;
