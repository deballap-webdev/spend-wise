import getCurrencyRate from "../../utils/getCurrencyRate";

const mockLatest = { USD: 1, EUR: 0.934, NGN: 1395 };

const mockPrefered = { USD: 1, EUR: 0.91, NGN: 1350 };

const preferedDate = "2026-12-01";

describe("getCurrencyRate utility function", () => {
  const mockRatesCache = {
    latest: mockLatest,
    [preferedDate]: mockPrefered,
  };
  it("should return 1 for USD", () => {
    const rate = getCurrencyRate(mockRatesCache, "USD", preferedDate, "latest");
    expect(rate).toBe(1);
  });

  it("should use prefered date rate when available", () => {
    const mockRatesCache = {
      latest: mockLatest,
      [preferedDate]: mockPrefered,
    };
    const rate = getCurrencyRate(mockRatesCache, "EUR", preferedDate, "latest");
    expect(rate).toBe(0.91);

    const anotherRate = getCurrencyRate(
      mockRatesCache,
      "NGN",
      preferedDate,
      "latest",
    );
    expect(anotherRate).toBe(1350);
  });

  it("should use fallback to latest date rate when preferedDate is missing", () => {
    const mockRatesCache = {
      latest: mockLatest,
    };
    const rate = getCurrencyRate(mockRatesCache, "EUR", preferedDate, "latest");
    expect(rate).toBe(0.934);

    const anotherRate = getCurrencyRate(
      mockRatesCache,
      "NGN",
      preferedDate,
      "latest",
    );
    expect(anotherRate).toBe(1395);
  });

  it("should fallback to 1 when preferred and latest dates are missing", () => {
    const mockRatesCache = {};
    const rate = getCurrencyRate(mockRatesCache, "EUR", preferedDate, "latest");
    expect(rate).toBe(1);

    const anotherRate = getCurrencyRate(
      mockRatesCache,
      "NGN",
      preferedDate,
      "latest",
    );
    expect(anotherRate).toBe(1);
  });
});
