import { test, expect } from "@playwright/test";
import { originFromHeaders, publicOrigin } from "../src/lib/auth/origin";

test("originFromHeaders follows the proxy headers and falls back when there is no host", () => {
  const h = (o: Record<string, string>) => new Headers(o);
  expect(
    originFromHeaders(
      h({ "x-forwarded-host": "shop.example.com", "x-forwarded-proto": "https" }),
      "http://localhost:3000",
    ),
  ).toBe("https://shop.example.com");
  expect(originFromHeaders(h({ host: "localhost:3100" }), "http://localhost:3000")).toBe(
    "http://localhost:3100",
  );
  expect(originFromHeaders(h({}), "http://localhost:3000")).toBe("http://localhost:3000");
  expect(originFromHeaders(h({ host: "0.0.0.0:3000" }), "http://localhost:3000")).toBe(
    "http://localhost:3000",
  );
});

test("publicOrigin keeps working for route handlers", () => {
  const request = new Request("http://0.0.0.0:3000/auth/google", {
    headers: { "x-forwarded-host": "pawsons-webapp-next.vercel.app", "x-forwarded-proto": "https" },
  });
  expect(publicOrigin(request)).toBe("https://pawsons-webapp-next.vercel.app");
  expect(publicOrigin(new Request("http://0.0.0.0:3000/x"))).toBe("http://localhost:3000");
});
