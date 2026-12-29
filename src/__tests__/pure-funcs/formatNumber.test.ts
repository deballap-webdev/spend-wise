import formatNumber from "../../utils/formatNumber";

describe("formatNumber utility function", () => {
  it("should return zero naira", () => {
    expect(formatNumber(0, "₦")).toBe("₦0");
  });

  it("should return 280 euros", () => {
    expect(formatNumber(280, "€")).toBe("€280");
  });

  it("should return 999.9998 dollars", () => {
    expect(formatNumber(999.9998, "$")).toBe("$999.9998");
  });

  it("should add the correct suffix", () => {
    expect(formatNumber(20000, "₦")).toBe("₦20K");

    expect(formatNumber(2500000, "$")).toBe("$2.5M");

    expect(formatNumber(8780880000, "$")).toBe("$8.8B");

    expect(formatNumber(989673780880000, "€")).toBe("€989.7T");

    expect(formatNumber(98967378088880000, "€")).toBe("€98967.4T");
  });
});
