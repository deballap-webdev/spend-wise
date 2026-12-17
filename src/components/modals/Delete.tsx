import { LuTrash2 } from "react-icons/lu";
import useEscapeModal from "../../hooks/useEscapeModal";
import Xbutton from "../buttons/Xbutton";
import useFocusTrap from "../../hooks/useFocusTrap";

type DeletePropsType<T> = {
  description: string;
  setIsDeleteOpen: (b: boolean) => void;
  deleteFunction: (p: T) => void;
  functionParam: T;
  headText: string;
};

const Delete = <T,>({
  description,
  setIsDeleteOpen,
  deleteFunction,
  functionParam,
  headText,
}: DeletePropsType<T>) => {
  const modalRef = useFocusTrap(true);
  useEscapeModal(true, setIsDeleteOpen);

  return (
    <div
      className="backDrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) setIsDeleteOpen(false);
      }}
      ref={modalRef}
    >
      <div className="bg-BODY-BG my-auto flex flex-col gap-3 rounded-md p-3">
        <div className="flex justify-between">
          <h3 className="font-bold">Delete {headText}?</h3>
          <Xbutton closeFunc={() => setIsDeleteOpen(false)} />
        </div>
        <p className="text-LIGHT-TEXT -mt-2 text-[0.8rem]">{`${description} will be removed from your workspace. This cannot be undone`}</p>

        <div className="flex flex-wrap justify-end gap-2">
          <button
            className="border-BORDER rounded-md border px-2 py-0.5"
            onClick={() => setIsDeleteOpen(false)}
          >
            Cancel
          </button>
          <button
            className="flex items-center gap-1 rounded-md bg-red-600 px-2 py-0.5 text-white"
            onClick={() => {
              deleteFunction(functionParam);
              setIsDeleteOpen(false);
            }}
          >
            <LuTrash2 />
            Delete {headText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Delete;
