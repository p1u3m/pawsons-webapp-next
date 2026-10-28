import { test, expect } from "@playwright/test";
import {
  addressLines,
  eventLabel,
  formatDateTime,
  parseListPage,
  parseOrderId,
  paymentDeadlineNote,
  shortOrderId,
  statusLabel,
} from "../src/lib/shop/orders";

test("parseOrderId accepts a UUID and nothing else", () => {
  expect(parseOrderId("0F8FAD5B-D9CB-469F-A165-70867728950E")).toBe(
    "0f8fad5b-d9cb-469f-a165-70867728950e",
  );
  for (const bad of [
    "",
    "abc",
    "123",
    "0f8fad5b-d9cb-469f-a165-70867728950",
    "0f8fad5b-d9cb-469f-a165-70867728950ez",
    "../x",
    "0f8fad5b d9cb 469f a165 70867728950e",
  ]) {
    expect(parseOrderId(bad), bad).toBeNull();
  }
});

test("status and event labels are Thai, and staff-only events are not shown", () => {
  expect(statusLabel("pending")).toBe("รอชำระเงิน");
  expect(statusLabel("paid")).toBe("ชำระเงินแล้ว");
  expect(statusLabel("paid", "shipped")).toBe("จัดส่งแล้ว");
  expect(statusLabel("canceled", "shipped")).toBe("ยกเลิกแล้ว");
  expect(statusLabel("weird")).toBe("weird");
  expect(eventLabel("created")).toBe("สร้างออเดอร์");
  expect(eventLabel("paid")).toBe("ชำระเงินแล้ว");
  expect(eventLabel("canceled")).toBe("ยกเลิกออเดอร์");
  expect(eventLabel("amount_mismatch")).toBeNull();
  expect(eventLabel("paid_after_cancel")).toBeNull();
  expect(shortOrderId("0f8fad5b-d9cb-469f-a165-70867728950e")).toBe("0F8FAD5B");
});

test("formatDateTime shows Bangkok time and survives a bad date", () => {
  expect(formatDateTime("2026-10-13T04:19:02Z")).toContain("11:19");
  expect(formatDateTime("not a date")).toBe("");
});

test("addressLines turns the saved address into lines and copes with gaps", () => {
  expect(
    addressLines({
      line1: "1 Road",
      line2: "Floor 2",
      city: "Bangkok",
      state: "TH-10",
      postal_code: "10110",
      country: "TH",
    }),
  ).toEqual(["1 Road", "Floor 2", "Bangkok TH-10 10110"]);
  expect(
    addressLines({
      line1: "1 Road",
      line2: null,
      city: null,
      state: null,
      postal_code: "10110",
      country: "TH",
    }),
  ).toEqual(["1 Road", "10110"]);
  expect(addressLines({ line1: "5 Rue", country: "FR" })).toEqual(["5 Rue", "FR"]);
  for (const bad of [null, undefined, "x", 5, [], {}])
    expect(addressLines(bad), String(bad)).toEqual([]);
});

test("paymentDeadlineNote gives the pay-by time 30 minutes after the order, in Thai time", () => {
  const created = "2026-10-13T10:00:00Z";
  const before = new Date("2026-10-13T10:05:00Z");
  expect(paymentDeadlineNote(created, before)).toBe(
    "ชำระภายใน 17:30 น. (อีกประมาณ 25 นาที) หลังจากนั้นออเดอร์จะถูกยกเลิกให้อัตโนมัติ",
  );
  const late = new Date("2026-10-13T10:45:00Z");
  expect(paymentDeadlineNote(created, late)).toBe(
    "หมดเวลาชำระแล้ว ระบบกำลังยกเลิกออเดอร์นี้ให้อัตโนมัติ",
  );
  expect(paymentDeadlineNote("not a date", before)).toBeNull();
});

test("parseListPage reads a positive page number and falls back to 1", () => {
  expect(parseListPage("3")).toBe(3);
  expect(parseListPage(["2", "5"])).toBe(2);
  for (const bad of [undefined, "", "0", "-1", "1.5", "abc", "99999999999"]) {
    expect(parseListPage(bad), String(bad)).toBe(1);
  }
});

test("a refunded order reads as refunded, with its own history line", () => {
  expect(statusLabel("refunded")).toBe("คืนเงินแล้ว");
  expect(statusLabel("refunded", "shipped")).toBe("คืนเงินแล้ว");
  expect(eventLabel("refunded")).toBe("คืนเงินแล้ว");
});
