import { test, expect } from "@playwright/test";
import { languageOf, layoutOf, parseContentId, type CategoryRow } from "../src/lib/posts";

test("parseContentId accepts only whole positive 32-bit numbers", () => {
  expect(parseContentId("17")).toBe(17);
  expect(parseContentId("2147483647")).toBe(2147483647);
  for (const bad of [
    "",
    "0",
    "-1",
    "abc",
    "1.5",
    "01",
    "1e3",
    " 7",
    "7 ",
    "2147483648",
    "99999999999",
  ]) {
    expect(parseContentId(bad), JSON.stringify(bad)).toBeNull();
  }
});

test("layoutOf falls back to the situation layout", () => {
  const categories: CategoryRow[] = [
    { slug: "quote", label: "คำคม", layout: "quote", sort_order: 20 },
    { slug: "situation", label: "สถานการณ์", layout: "situation", sort_order: 10 },
  ];
  expect(layoutOf("quote", categories)).toBe("quote");
  expect(layoutOf("situation", categories)).toBe("situation");
  expect(layoutOf("gone", categories)).toBe("situation");
  expect(layoutOf("quote", [])).toBe("situation");
});

test("languageOf names each language in itself and knows only th and en", () => {
  expect(languageOf("th")).toEqual({ code: "th", label: "ไทย" });
  expect(languageOf("en")).toEqual({ code: "en", label: "English" });
  expect(languageOf("jp")).toBeNull();
  expect(languageOf("")).toBeNull();
});
