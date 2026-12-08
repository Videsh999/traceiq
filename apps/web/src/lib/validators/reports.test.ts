import { describe, expect, it } from "vitest";
import { foundReportSchema, lostReportSchema } from "./reports";

describe("report validators", () => {
  it("accepts a valid lost report", () => {
    const parsed = lostReportSchema.safeParse({
      title: "Blue bottle",
      description: "Insulated bottle lost in library study area",
      color: "blue",
      language_code: "en",
      is_sensitive: false,
    });
    expect(parsed.success).toBe(true);
  });

  it("rejects short descriptions", () => {
    const parsed = foundReportSchema.safeParse({
      title: "Keys",
      description: "short",
    });
    expect(parsed.success).toBe(false);
  });
});
