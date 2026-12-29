const properCase = (entryText: string): string => {
  const text = cleanText(entryText);
  const textArray: string[] = text.split(" ");
  return textArray
    .map((text) => text.charAt(0).toUpperCase() + text.slice(1).toLowerCase())
    .join(" ");
};

const cleanText = (text: string): string => {
  const regex = / {2,}/g;
  return text.replaceAll(regex, " ").trim();
};

export default properCase;
