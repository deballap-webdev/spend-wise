import type { ChangeEvent } from "react";

const handleAmount = (e: ChangeEvent<HTMLInputElement>): string => {
  const regex = /[^0-9.]/g;
  let value = e.target.value.replace(regex, "");
  const parts = value.split(".");
  if (parts.length > 2) {
    value = parts[0] + "." + parts.slice(1).join("");
  }
  return value;
};

export default handleAmount;
