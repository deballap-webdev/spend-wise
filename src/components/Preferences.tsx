import { useStoreActions, useStoreState } from "../store";
import Select from "./Select";
const Preferences = () => {
  const currencyArray = [
    { value: "NGN", label: "₦ — Nigerian Naira" },
    { value: "EUR", label: "€ — European Euro" },
    { value: "USD", label: "$ — United States Dollar" },
  ];
  const categoryArray = useStoreState((state) => state.categoryArray);
  const isDark = useStoreState((state) => state.settings.isDark);
  const setIsDark = useStoreActions((actions) => actions.settings.setIsDark);
  const currency = useStoreState((state) => state.settings.currency);
  const setCurrency = useStoreActions(
    (actions) => actions.settings.setCurrency,
  );
  const defaultCategory = useStoreState(
    (state) => state.settings.defaultCategory,
  );
  const setDefaultCategory = useStoreActions(
    (actions) => actions.settings.setDefaultCategory,
  );
  const startDate = useStoreState((state) => state.settings.startDate);
  const setStartDate = useStoreActions(
    (actions) => actions.settings.setStartDate,
  );
  return (
    <div className="bg-CARD-BG border-BORDER max-w-200 rounded-md border">
      <div className="border-b-BORDER border-b p-3 font-bold">Preferences</div>
      <div className="border-b-BORDER flex flex-col gap-2 border-b p-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[0.8rem] font-bold">Currency Selection</p>
          <p className="text-LIGHT-TEXT hidden text-[0.7rem] sm:block">
            All SpendWise balances and transactions are shown in {currency}
          </p>
        </div>
        <div>
          <Select
            options={currencyArray}
            value={currency}
            setValue={setCurrency}
            id="currencyOption"
          />
        </div>
      </div>
      <div className="border-b-BORDER flex flex-col gap-2 border-b p-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[0.8rem] font-bold">Dark / Light Mode</p>
          <p className="text-LIGHT-TEXT hidden text-[0.7rem] sm:block">
            A bright clean view of your finances
          </p>
        </div>
        <label
          htmlFor="toggleColorTheme"
          className="relative inline-block h-8.5 w-15"
        >
          <input
            type="checkbox"
            value=""
            className="peer sr-only"
            checked={isDark}
            id="toggleColorTheme"
          />
          <div className="absolute inset-0 h-8.5 w-15 rounded-[34px] bg-gray-300 transition-colors duration-400 peer-checked:bg-[#2196f3]"></div>
          <button
            className="absolute bottom-1 left-1 h-6.5 w-6.5 cursor-pointer rounded-full bg-white transition-transform duration-400 peer-checked:translate-x-6.5"
            onClick={() => setIsDark(!isDark)}
          ></button>
        </label>
      </div>
      <div className="border-b-BORDER flex flex-col gap-2 border-b p-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[0.8rem] font-bold">Budget Cycle Start Date</p>
          <p className="text-LIGHT-TEXT hidden text-[0.7rem] sm:block">
            choose the day your budget refreshes or leave blank to automatically
            start on the 1st of the month
          </p>
        </div>
        <div className="input-label">
          <label className="sr-only" htmlFor="budgetStartDate">
            Budget cycle start date
          </label>
          <input
            type="date"
            id="budgetStartDate"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>
      </div>
      <div className="border-b-BORDER flex flex-col gap-2 border-b p-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[0.8rem] font-bold">
            Default Transaction Category
          </p>
          <p className="text-LIGHT-TEXT hidden text-[0.7rem] sm:block">
            Your starting category when adding a new transaction
          </p>
        </div>
        <div>
          <Select
            options={categoryArray}
            value={defaultCategory}
            setValue={setDefaultCategory}
            id="defaultCatOption"
          />
        </div>
      </div>
    </div>
  );
};

export default Preferences;
