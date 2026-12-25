import properCase from "../../utils/properCase";

describe("properCase utility function", () => {
  it("should return a proper case word as is", () => {
    expect(properCase("Hello World!")).toBe("Hello World!");
  });

  it("should convert random cased word to proper case", () => {
    expect(properCase("HeLLo wOrLD!")).toBe("Hello World!");
  });

  it("should remove multiple whitespaces", () => {
    expect(properCase("    food     &   bills  ")).toBe("Food & Bills");
  });
});
