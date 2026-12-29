import { getCycleDates } from "../../utils/filterTransByBudgetCycle";

describe("getCycleDates utils function", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("should return default start and end dates for current month", () => {
    vi.setSystemTime(new Date("2026-12-22T12:00:00Z"));
    const { cycleEnd, cycleStart } = getCycleDates();
    expect(cycleEnd).toEqual(new Date(2026, 11, 31));
    expect(cycleStart).toEqual(new Date(2026, 11, 1));
  });

  it("should return default start and end dates for previous month", () => {
    vi.setSystemTime(new Date("2026-12-22T12:00:00Z"));
    const { cycleEnd, cycleStart } = getCycleDates(undefined, true);
    expect(cycleEnd).toEqual(new Date(2026, 10, 30));
    expect(cycleStart).toEqual(new Date(2026, 10, 1));
  });

  it("should return custom start and end dates for current cycle", () => {
    vi.setSystemTime(new Date("2026-12-22T12:00:00Z"));
    const { cycleEnd, cycleStart } = getCycleDates("2026-11-30");
    expect(cycleEnd).toEqual(new Date(2026, 11, 30));
    expect(cycleStart).toEqual(new Date(2026, 10, 30));
  });

  it("should return custom start and end dates for prev cycle", () => {
    vi.setSystemTime(new Date("2026-12-22T12:00:00Z"));
    const { cycleEnd, cycleStart } = getCycleDates("2026-11-30", true);
    expect(cycleEnd).toEqual(new Date(2026, 10, 30));
    expect(cycleStart).toEqual(new Date(2026, 9, 30));
  });

  it("should roll back the yr for default prev cycle at the beginning of the yr", () => {
    vi.setSystemTime(new Date("2026-01-04T12:00:00Z"));
    const { cycleEnd, cycleStart } = getCycleDates("", true);
    expect(cycleEnd).toEqual(new Date(2025, 11, 31));
    expect(cycleStart).toEqual(new Date(2025, 11, 1));
  });

  it("should roll over the yr for custom cycle at the end of the yr when neccessary", () => {
    vi.setSystemTime(new Date("2026-12-23T12:00:00Z"));
    const { cycleEnd, cycleStart } = getCycleDates("2026-12-20");
    expect(cycleEnd).toEqual(new Date(2027, 0, 20));
    expect(cycleStart).toEqual(new Date(2026, 11, 20));
  });

  it("should roll back the yr for custom prev cycle at the begining of the yr when neccessary ", () => {
    vi.setSystemTime(new Date("2026-01-23T12:00:00Z"));
    const { cycleEnd, cycleStart } = getCycleDates("2026-01-25");
    expect(cycleEnd).toEqual(new Date(2026, 0, 25));
    expect(cycleStart).toEqual(new Date(2025, 11, 25));
  });

  it("should correctly cap at last day of shorter months (non-leap yrs)", () => {
    vi.setSystemTime(new Date("2026-02-23T12:00:00Z"));
    const { cycleEnd, cycleStart } = getCycleDates("2026-01-31");
    expect(cycleEnd).toEqual(new Date(2026, 1, 28));
    expect(cycleStart).toEqual(new Date(2026, 0, 31));
  });

  it("should cap at 29th feb on leap yrs (shorter month)", () => {
    vi.setSystemTime(new Date("2028-02-23T12:00:00Z"));
    const { cycleEnd, cycleStart } = getCycleDates("2026-01-31");
    expect(cycleEnd).toEqual(new Date(2028, 1, 29));
    expect(cycleStart).toEqual(new Date(2028, 0, 31));
  });

  it("should start new cycle on exact boundary day", () => {
    vi.setSystemTime(new Date("2026-12-22T12:00:00Z"));
    const { cycleEnd, cycleStart } = getCycleDates("2026-12-22");
    expect(cycleStart).toEqual(new Date(2026, 11, 22));
    expect(cycleEnd).toEqual(new Date(2027, 0, 22));
  });

  it("should throw an error for invalid date formats", () => {
    try {
      getCycleDates("11-30-2028");
    } catch (e) {
      if (e instanceof Error)
        expect(e.message).toEqual(
          "Invalid startDate format: 11-30-2028. Expected YYYY-MM-DD.",
        );
    }
  });
});
