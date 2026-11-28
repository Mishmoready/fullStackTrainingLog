import { test, expect } from "@playwright/test";

test("the training service lists the sample of runs", async ({ request }) => {
  const response = await request.get("/odata/v4/training/Runs");

  expect(response.ok()).toBeTruthy();
  const body = await response.json();
  const notes = body.value.map((run: { notes: string }) => run.notes);
  expect(notes).toEqual(
    expect.arrayContaining([
      "Recovery jog",
      "Long run along the waterfront",
      "Easy loop around the park",
      "6 km at tempo pace in the middle",
      "Saturday parkrun",
    ]),
  );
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

test("adding run accepted", async ({ request }) => {
  const response = await request.post("/odata/v4/training/Runs", {
    data: {
      runDate: "2026-11-28",
      distanceKm: 1,
      durationSeconds: 500,
      runType: "Long",
      notes: "...",
    },
  });

  expect(response.status()).toBe(201);
  const added = await response.json();
  const deleted = await request.delete(`/odata/v4/training/Runs(${added.ID})`);
  expect(deleted.status()).toBe(204);
});

test("a run just under 1 km is rejected", async ({
  request,
}) => {
  const response = await request.post("/odata/v4/training/Runs", {
    data: {
      runDate: "2026-11-28",
      distanceKm: 0.99,
      durationSeconds: 500,
      runType: "Long",
      notes: "...",
    },
  });

  expect(response.status()).toBe(400);
});

test("adding a 100km run accepted", async ({ request }) => {
  const response = await request.post("/odata/v4/training/Runs", {
    data: {
      runDate: "2026-11-28",
      distanceKm: 100,
      durationSeconds: 500,
      runType: "Long",
      notes: "...",
    },
  });

  expect(response.status()).toBe(201);
  const added = await response.json();
  const deleted = await request.delete(`/odata/v4/training/Runs(${added.ID})`);
  expect(deleted.status()).toBe(204);
});

test("a run just over 100 km is rejected", async ({
  request,
}) => {
  const response = await request.post("/odata/v4/training/Runs", {
    data: {
      runDate: "2026-11-28",
      distanceKm: 100.01,
      durationSeconds: 500,
      runType: "Long",
      notes: "...",
    },
  });

  expect(response.status()).toBe(400);
});
