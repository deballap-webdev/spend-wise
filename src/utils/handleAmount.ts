import type { ChangeEvent } from "react";

const handleAmount = (text: string): string => {
  const regex = /[^0-9.]/g;
  let value = text.replace(regex, "");
  const parts = value.split(".");
  if (parts.length > 2) {
    value = parts[0] + "." + parts.slice(1).join("");
  }
  return value;
};

export default handleAmount;
