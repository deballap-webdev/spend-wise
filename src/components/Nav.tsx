import {
  LuTrendingUp,
  LuLayoutDashboard,
  LuArrowLeftRight,
  LuWallet,
  LuTarget,
  LuSettings,
  LuChartNoAxesCombined,
  LuX,
  LuArrowLeft,
} from "react-icons/lu";
import NavLink from "./NavLink";
import { useStoreActions, useStoreState } from "../store";
import useEscapeModal from "../hooks/useEscapeModal";
import useFocusTrap from "../hooks/useFocusTrap";
const Nav = () => {
  const isCollapsed = useStoreState((state) => state.ui.isCollapsed);
  const setIsCollapsed = useStoreActions(
    (actions) => actions.ui.setIsCollapsed,
  );
  const isNavOpen = useStoreState((state) => state.ui.isNavOpen);
  const setIsNavOpen = useStoreActions((actions) => actions.ui.setIsNavOpen);
  const modalRef = useFocusTrap(isNavOpen);
  useEscapeModal(isNavOpen, setIsNavOpen);
  return (
    <div
      className={`fixed top-0 left-0 z-30 h-screen w-screen bg-[rgba(60,68,80,0.6)] backdrop-blur-sm md:sticky md:w-fit md:bg-none md:backdrop-blur-none ${isNavOpen ? "flex" : "hidden md:flex"}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) setIsNavOpen(false);
      }}
      ref={modalRef}
    >
      <nav
        className={`bg-NAV-BG over absolute z-50 h-full min-h-screen w-fit scrollbar-none flex-col justify-between overflow-y-auto px-3 py-4 md:relative ${isNavOpen ? "flex" : "hidden md:flex"}`}
      >
        <div className="flex flex-col items-center justify-start gap-1">
          <div className="mb-2 flex h-20 items-center gap-4 text-white">
            <div className="flex items-center gap-2">
              <LuTrendingUp className="h-10 w-15 rounded-lg bg-green-800 p-2 text-white" />
              {!isCollapsed && (
                <p className="text-[1.3rem] font-bold">SpendWise</p>
              )}
            </div>
            <button
              className="grid h-12 w-12 cursor-pointer place-content-center rounded-md text-xl md:hidden"
              onClick={() => setIsNavOpen(false)}
            >
              <LuX />
            </button>
          </div>
          <div className="self-start">
            {!isCollapsed && (
              <h3 className="text-LIGHT-TEXT mb-4 w-full px-4 text-[0.8rem]">
                workspace
              </h3>
            )}
            <NavLink icon={<LuLayoutDashboard />} text="Dashboard" path="/" />
            <NavLink
              icon={<LuArrowLeftRight />}
              text="Transactions"
              path="transactions"
            />
            <NavLink
              icon={<LuChartNoAxesCombined />}
              text="Analytics"
              path="analytics"
            />
            <NavLink icon={<LuWallet />} text="Budgets" path="budgets" />
            <NavLink icon={<LuTarget />} text="Goals" path="goals" />
            <NavLink icon={<LuSettings />} text="Settings" path="settings" />
          </div>
        </div>
      </nav>
      <button
        className={`border-BORDER cursor-button absolute top-18 ${!isNavOpen ? "-right-4" : isCollapsed && isNavOpen ? "left-34" : "left-64"} bg-CARD-BG z-100 flex h-6 w-6 items-center justify-center rounded-[50%] border ${isCollapsed ? "rotate-180" : "rotate-0"}`}
        onClick={() => setIsCollapsed(!isCollapsed)}
      >
        <LuArrowLeft title={isCollapsed ? "open nav-menu" : "close nav-menu"} />
      </button>
    </div>
  );
};

export default Nav;
