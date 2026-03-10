import { describe, it, expect } from "vitest";
import { isValidGermanFaxNumber, isValidBase64Pdf } from "./types.js";

describe("isValidGermanFaxNumber", () => {
  it("accepts valid German numbers", () => {
    expect(isValidGermanFaxNumber("+4930123456")).toBe(true);
    expect(isValidGermanFaxNumber("+49 30 12345678")).toBe(true);
    expect(isValidGermanFaxNumber("+4989123456789")).toBe(true);
  });

  it("rejects non-German numbers", () => {
    expect(isValidGermanFaxNumber("+1555123456")).toBe(false);
    expect(isValidGermanFaxNumber("+4412345678")).toBe(false);
  });

  it("rejects invalid formats", () => {
    expect(isValidGermanFaxNumber("+49")).toBe(false);
    expect(isValidGermanFaxNumber("030123456")).toBe(false);
    expect(isValidGermanFaxNumber("")).toBe(false);
    expect(isValidGermanFaxNumber("+49a123456")).toBe(false);
  });
});

describe("isValidBase64Pdf", () => {
  it("accepts valid base64 PDF", () => {
    expect(isValidBase64Pdf("JVBERi0xLjQ=")).toBe(true);
    expect(isValidBase64Pdf("JVBERi0xLjcKMSAwIG9iag==")).toBe(true);
  });

  it("rejects non-PDF base64", () => {
    expect(isValidBase64Pdf("bm90YXBkZg==")).toBe(false);
    expect(isValidBase64Pdf("")).toBe(false);
    expect(isValidBase64Pdf("SGVsbG8=")).toBe(false);
  });
});
