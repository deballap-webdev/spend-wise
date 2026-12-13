import { LuX } from "react-icons/lu";

type XbuttonPropsType = {
  disabled?: boolean;
  closeFunc: () => void;
};

const Xbutton = ({ closeFunc, disabled }: XbuttonPropsType) => {
  return (
    <button
      className="hover:bg-LIGHT-RED flex cursor-pointer items-center justify-center rounded-md p-2 hover:text-red-500 focus:outline-1 focus:outline-red-500"
      type="button"
      onClick={closeFunc}
      disabled={disabled}
    >
      <LuX />
    </button>
  );
};

export default Xbutton;
