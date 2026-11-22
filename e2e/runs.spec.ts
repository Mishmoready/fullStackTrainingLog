import { test, expect } from "@playwright/test";

test("the training service lists the sample of runs", async ({ request }) => {
  const response = await request.get("/odata/v4/training/Runs");

  expect(response.ok()).toBeTruthy();
  const body = await response.json();
  expect(body.value).toHaveLength(5);
});
