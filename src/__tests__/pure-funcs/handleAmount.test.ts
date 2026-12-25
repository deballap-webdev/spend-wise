import handleAmount from "../../utils/handleAmount";

describe("handleAmount utility function", () => {
  it("should return valid plain numbers", () => {
    expect(handleAmount("300")).toBe("300");
  });

  it("should strip non-numeric characters", () => {
    expect(handleAmount("$1, 234ebr8")).toBe("12348");
  });

  it("should return valid number with single decimal point", () => {
    expect(handleAmount("99.5")).toBe("99.5");
    expect(handleAmount(".5")).toBe(".5");
  });

  it("should return only one decimal", () => {
    expect(handleAmount("12.34.56..")).toBe("12.3456");
  });

  it("should return empty on empty or invalid input", () => {
    expect(handleAmount("abc")).toBe("");
    expect(handleAmount("")).toBe("");
  });
});
