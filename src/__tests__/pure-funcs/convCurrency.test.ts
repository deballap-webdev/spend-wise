import convCurrency from "../../utils/convCurrency";

describe("convCurrency utility function", () => {
  it("should return the same amount for the same currency", () => {
    let amount = convCurrency(230, "EUR", 1, 1);
    expect(amount).toBe(230);

    amount = convCurrency(4804, "USD", 1, 1);
    expect(amount).toBe(4804);

    amount = convCurrency(302, "NGN", 1, 1);
    expect(amount).toBe(302);
  });

  it("should return 0 when amount is zero", () => {
    const amount = 0;
    expect(convCurrency(amount, "USD", 1, 47)).toBe(0);
    expect(convCurrency(amount, "EUR", 0.2, 90)).toBe(0);
    expect(convCurrency(amount, "NGN", 12, 90)).toBe(0);
  });

  it("should round to 3dp for small amounts", () => {
    expect(convCurrency(2.6, "EUR", 1395, 0.934)).toBe(0.002);
  });

  it("should round to 2dp for larger amounts", () => {
    expect(convCurrency(26892, "EUR", 1395, 0.934)).toBe(18.01);
  });
});
