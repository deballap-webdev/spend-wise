import type { Transaction } from "../types";
import TransactionItem from "./TransactionItem";
import EmptyTransarction from "./empty/EmptyTransaction";

type PropsType = {
  transactions: Transaction[];
  pageNumber: number;
  setPageNumber: (n: number) => void;
};

const TransactionList = ({
  transactions,
  pageNumber,
  setPageNumber,
}: PropsType) => {
  const itemsPerPage = 8;
  const totalPages = Math.ceil(transactions.length / itemsPerPage) || 1;
  const safePageNumber = pageNumber > totalPages ? totalPages : pageNumber;
  const startIndex = (safePageNumber - 1) * itemsPerPage;
  const endIndex = safePageNumber * itemsPerPage;
  const isFirstPage = safePageNumber === 1;
  const isLastPage = transactions ? endIndex >= transactions.length : false;
  return (
    <div className="overflow-x-auto">
      <div className="border-BORDER min-w-120 overflow-x-auto rounded-[15px] border">
        <div className="bg-ICON-BG border-b-BORDER flx flex h-10 border-collapse items-center justify-evenly gap-4 rounded-tl-md rounded-tr-md border-b p-4 text-[0.7rem]">
          <div className="w-3/10">TRANSACTION</div>
          <div className="w-1/5">CATEGORY</div>
          <div className="w-1/5">DATE</div>
          <div className="w-1/5">AMOUNT</div>
          <div className="w-1/10">ACTIONS</div>
        </div>
        {transactions.length !== 0 && (
          <>
            {transactions.slice(startIndex, endIndex).map((transaction) => (
              <TransactionItem transaction={transaction} key={transaction.id} />
            ))}
          </>
        )}
        {!transactions.length && <EmptyTransarction />}
        <div className="bg-CARD-BG flex justify-between rounded-br-lg rounded-bl-lg px-4 py-2 text-[0.7rem]">
          {transactions.length
            ? `Showing ${startIndex + 1} - ${endIndex <= transactions.length ? endIndex : transactions.length}  of ${transactions.length} transactions`
            : `0 transactions`}
          <div className="flex">
            <button
              className={`${!isFirstPage ? "white-button" : "rounded-md px-2 py-0.5"} mr-2`}
              disabled={isFirstPage}
              onClick={() => setPageNumber(pageNumber - 1)}
            >
              Previous
            </button>
            <button
              className={`${!isLastPage ? "white-button" : "rounded-md px-2 py-0.5"} mr-2`}
              disabled={isLastPage}
              onClick={() => setPageNumber(pageNumber + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransactionList;
