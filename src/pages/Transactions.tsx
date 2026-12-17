import useActiveComponent from "../hooks/useActiveOutlet";
import { useState, useEffect } from "react";
import { useStoreRehydrated } from "easy-peasy";
import { isThisWeek, isThisMonth, isToday } from "date-fns";
import { LuSearch, LuDownload } from "react-icons/lu";
import TransactionList from "../components/TransactionList";
import TransactionForm from "../components/modals/TransactionForm";
import Select from "../components/Select";
import { parseISO } from "date-fns";
import properCase from "../utils/properCase";
import Loading from "../components/empty/Loading";
import useEscapeModal from "../hooks/useEscapeModal";
import exportToCSV from "../utils/CSV";
import { useStoreState } from "../store";

type DateFilterType = "All Dates" | "Today" | "This Week" | "This Month";

const Transactions = () => {
  useActiveComponent("Transactions");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const typeArray = useStoreState((state) => state.typeArray);
  const categoryArray = useStoreState((state) => state.categoryArray);
  const transactions = useStoreState(
    (state) => state.history.transactionsSortedByDate,
  );
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [type, setType] = useState("All Types");
  const [dateRange, setDateRange] = useState<DateFilterType>("All Dates");
  const symbol = useStoreState((state) => state.settings.symbol);
  const isRehydrated = useStoreRehydrated();
  useEscapeModal(isModalOpen, setIsModalOpen);
  const [pageNumber, setPageNumber] = useState(1);

  const currency = useStoreState((state) => state.settings.currency);
  const cache = useStoreState((state) => state.ratesCache.cache);

  const filteredTransactions = transactions.filter((transaction) => {
    const matchesSearch =
      transaction.description.toLowerCase().includes(search.toLowerCase()) ||
      transaction.category.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All Categories" ||
      transaction.category.toLowerCase() === category.toLowerCase();

    const matchesType =
      type === "All Types" ||
      transaction.type.toLowerCase() === type.toLowerCase();

    const matchesDate = {
      "All Dates": transaction,
      Today: isToday(parseISO(transaction.date)),
      "This Week": isThisWeek(parseISO(transaction.date)),
      "This Month": isThisMonth(parseISO(transaction.date)),
    };

    return (
      matchesSearch &&
      matchesType &&
      matchesCategory &&
      matchesDate[properCase(dateRange) as DateFilterType]
    );
  });

  useEffect(() => {
    setPageNumber(1);
  }, [filteredTransactions]);

  const handleFilter = (
    e: React.ChangeEvent<HTMLInputElement, HTMLInputElement>,
  ) => {
    setSearch(e.target.value);
  };

  if (!isRehydrated) return <Loading />;

  return (
    <main className="bg-BODY-BG flex min-h-[calc(100vh-80px)] grow flex-col gap-4 px-4 pt-4 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-y-2">
        <div>
          <h2 className="text-[1.5rem] font-bold">Transactions</h2>
          <p className="text-LIGHT-TEXT text-[0.8rem]">
            Every transaction tells a story, Keep yours in one place
          </p>
        </div>
        <div className="flex">
          <button
            onClick={() =>
              exportToCSV(filteredTransactions, symbol, currency, cache)
            }
            className="border-BORDER hover:bg-LIGHT-GREEN hover:text-GREEN mr-3 flex cursor-pointer flex-row items-center gap-1 rounded-md border px-2 py-1 shadow"
            title="export to csv"
          >
            <LuDownload /> Export
          </button>
          <button className="green-button" onClick={() => setIsModalOpen(true)}>
            + Add Transaction
          </button>
        </div>
      </div>
      <div className="flex max-w-screen flex-wrap gap-3 md:flex-nowrap">
        <div className="bg-CARD-BG focus border-BORDER flex h-10 min-w-2/5 grow items-center rounded-md border px-3 focus-within:outline-1">
          <LuSearch />
          <input
            type="search"
            name="transactions"
            id="transaction"
            placeholder="Search transactions.."
            className="search w-full px-4 py-2 focus:outline-0"
            value={search}
            onChange={(e) => handleFilter(e)}
          />
        </div>
        <div className="flex gap-3">
          <Select
            options={categoryArray}
            allOptionsLabel="All Categories"
            value={category}
            setValue={setCategory}
            id="catFilter"
          />
          <Select
            options={typeArray}
            allOptionsLabel="All Types"
            value={type}
            setValue={setType}
            id="typeFilter"
          />
          <Select
            options={[
              { value: "today", label: "Today" },
              { value: "this week", label: "This Week" },
              { value: "this month", label: "This Month" },
            ]}
            allOptionsLabel="All Dates"
            value={dateRange}
            setValue={setDateRange}
            id="dateFilter"
          />
        </div>
      </div>
      <TransactionList
        transactions={filteredTransactions}
        pageNumber={pageNumber}
        setPageNumber={setPageNumber}
      />
      {isModalOpen && <TransactionForm setIsModalOpen={setIsModalOpen} />}
    </main>
  );
};

export default Transactions;
