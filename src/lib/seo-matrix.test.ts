import { describe, it, expect } from "vitest";
import { listIndexedMatrixPaths, isIndexedMatrixPage, INDEXED_MATRIX_OPENINGS } from "./seo-matrix";

describe("opening pages offered to Google", () => {
  it("keeps exactly 100 pages indexable", () => {
    expect(listIndexedMatrixPaths()).toHaveLength(100);
  });
  it("hides pages outside the top openings or core intents", () => {
    expect(isIndexedMatrixPage(INDEXED_MATRIX_OPENINGS[0]!, "how-to-play")).toBe(true);
    expect(isIndexedMatrixPage(INDEXED_MATRIX_OPENINGS[0]!, "vs-2000")).toBe(false);
  });
});
