import { LuPencil } from "react-icons/lu";

type EditButtonPropsType = {
  editFunction: () => void;
  itemName: string;
};

const EditButton = ({ editFunction, itemName }: EditButtonPropsType) => {
  return (
    <button
      title={`edit ${itemName}`}
      className="hover:bg-LIGHT-GREEN flex cursor-pointer items-center justify-end rounded-md p-2"
      onClick={() => editFunction()}
    >
      <LuPencil />
    </button>
  );
};

export default EditButton;
