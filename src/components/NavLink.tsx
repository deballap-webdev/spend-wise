import { Link } from "react-router";
import { useStoreActions, useStoreState } from "../store";
import type { ReactElement } from "react";

type PropsType = {
  icon: ReactElement;
  text: string;
  path: string;
};

const NavLink = ({ icon, text, path }: PropsType) => {
  const activeOutlet = useStoreState((state) => state.ui.activeOutlet);
  const styleObj =
    activeOutlet === text ? { backgroundColor: "#009464", color: "#fff" } : {};
  const isCollapsed = useStoreState((state) => state.ui.isCollapsed);
  const setIsNavOpen = useStoreActions((actions) => actions.ui.setIsNavOpen);
  return (
    <Link
      to={path}
      className="text-LIGHT-TEXT focus-within: hover:bg-NAV-HOVER flex min-h-8 w-full flex-row items-center gap-2 rounded-lg px-4 py-2 hover:text-white"
      style={styleObj}
      title={text}
      onClick={() => setIsNavOpen(false)}
    >
      {icon}
      {!isCollapsed && <p>{text}</p>}
    </Link>
  );
};

export default NavLink;
