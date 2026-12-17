import { LuX } from "react-icons/lu";

type XbuttonPropsType = {
  disabled?: boolean;
  closeFunc: () => void;
};

const Xbutton = ({ closeFunc, disabled }: XbuttonPropsType) => {
  return (
    <button
      className="hover:bg-LIGHT-RED hover:text-DANGER focus:outline-DANGER flex cursor-pointer items-center justify-center rounded-md p-2 focus:outline-1"
      type="button"
      onClick={closeFunc}
      disabled={disabled}
    >
      <LuX />
    </button>
  );
};

export default Xbutton;
