import { LuTrash2 } from "react-icons/lu";
type DeleteButtonPropsType = {
  setIsDeleteOpen: (b: boolean) => void;
  itemName: string;
};

const DeleteButton = ({ setIsDeleteOpen, itemName }: DeleteButtonPropsType) => {
  return (
    <button
      title={`delete ${itemName}`}
      onClick={() => setIsDeleteOpen(true)}
      className="hover:bg-LIGHT-RED grid cursor-pointer place-content-center rounded-md p-2 text-red-500"
    >
      <LuTrash2 />
    </button>
  );
};

export default DeleteButton;
