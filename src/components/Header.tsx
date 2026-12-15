import { useStoreActions, useStoreState } from "../store";
import { LuMenu } from "react-icons/lu";

const Header = () => {
  const outlet = useStoreState((state) => state.ui.activeOutlet);
  const isNavOpen = useStoreState((state) => state.ui.isNavOpen);
  const setIsNavOpen = useStoreActions((actions) => actions.ui.setIsNavOpen);
  return (
    <header className="border-b-BORDER bg-INPUT-BG sticky top-0 z-10 flex w-full flex-row items-center gap-6 border-b p-4 text-[clamp(1vh_0.7rem_1.5vh)]">
      <button
        className="hover:bg-LIGHT-GREEN grid h-10 w-10 cursor-pointer place-content-center rounded-md text-2xl sm:hidden"
        onClick={() => setIsNavOpen(true)}
        style={{ display: isNavOpen ? "none" : "" }}
      >
        <LuMenu />
      </button>
      <p>{`Workspace > ${outlet}`} </p>
    </header>
  );
};

export default Header;
