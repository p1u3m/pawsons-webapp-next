import { test, expect } from "@playwright/test";
import { PAGE_SIZE, visibleCount } from "../src/lib/paging";

test("the page size is 12", () => {
  expect(PAGE_SIZE).toBe(12);
});

test("visibleCount shows one page at first, then one more page each time, never more than there is", () => {
  expect(visibleCount(30, 1)).toBe(12);
  expect(visibleCount(30, 2)).toBe(24);
  expect(visibleCount(30, 3)).toBe(30);
  expect(visibleCount(30, 9)).toBe(30);
  expect(visibleCount(12, 1)).toBe(12);
  expect(visibleCount(13, 1)).toBe(12);
  expect(visibleCount(5, 1)).toBe(5);
  expect(visibleCount(0, 1)).toBe(0);
});

test("visibleCount treats a bad page number as the first page", () => {
  for (const bad of [0, -2, Number.NaN, Number.POSITIVE_INFINITY, 1.5]) {
    expect(visibleCount(30, bad), String(bad)).toBe(12);
  }
  expect(visibleCount(-4, 1)).toBe(0);
});

test("12 or fewer items need no button, 13 do", () => {
  expect(visibleCount(12, 1) === 12).toBe(true); // everything shows: nothing left to add
  expect(visibleCount(13, 1) < 13).toBe(true); // one is hidden: the button is needed
});

test("visibleCount adds the lead items on top of the pages", () => {
  expect(visibleCount(30, 1, 1)).toBe(13);
  expect(visibleCount(30, 2, 1)).toBe(25);
  expect(visibleCount(10, 1, 1)).toBe(10);
});
