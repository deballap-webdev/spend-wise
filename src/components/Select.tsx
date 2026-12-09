type SelectPropsType<T extends string = string> = {
  id: string;
  disabled?: boolean;
  options: { value: T | string; label: string }[];
  allOptionsLabel?: string;
  value: T;
  setValue: (v: T) => void;
};

const Select = <T extends string = string>({
  id,
  disabled,
  options,
  allOptionsLabel,
  value,
  setValue,
}: SelectPropsType<T>) => {
  return (
    <select
      disabled={disabled}
      name={id}
      id={id}
      className="bg-CARD-BG focus-within: border-BORDER max-w-full min-w-fit rounded-md border px-2 py-2 text-[0.7rem] font-medium"
      value={value}
      onChange={(e) => setValue(e.target.value as T)}
    >
      {allOptionsLabel && <option>{allOptionsLabel}</option>}
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
};

export default Select;
