import { test, expect } from "@playwright/test";

test("the training service lists the sample of runs", async ({ request }) => {
  const response = await request.get("/odata/v4/training/Runs");

  expect(response.ok()).toBeTruthy();
  const body = await response.json();
  expect(body.value).toHaveLength(5);
});

test("a run with a negative input in distance is rejected", async ({
  request,
}) => {
  const response = await request.post("/odata/v4/training/Runs", {
    data: {
      runDate: "2026-11-28",
      distanceKm: -1,
      durationSeconds: 500,
      runType: "Long",
      notes: "...",
    },
  });

  expect(response.status()).toBe(400);
});
