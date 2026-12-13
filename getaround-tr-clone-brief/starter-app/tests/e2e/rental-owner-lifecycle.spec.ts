import { expect, test } from "@playwright/test";

test("complete renter lifecycle from vehicle detail to booking, check-in, check-out and review", async ({
  page,
}) => {
  await page.goto("/cars/renault-clio-kadikoy");
  await expect(page.getByText("Rentova Connect · 24/7 smartphone unlock")).toBeVisible();
  await page.getByRole("link", { name: "Continue booking" }).click();

  await expect(page).toHaveURL(/\/booking\?vehicle=renault-clio-kadikoy/);
  await page.getByRole("button", { name: "Verify profile (mock)" }).click();
  await expect(page.getByText("Approved (mock)")).toBeVisible();

  await page.getByRole("button", { name: "Continue to mock payment" }).click();
  await expect(page.getByText("Exact pick-up location unlocked:")).toBeVisible();

  await page.getByRole("link", { name: "Open trip check-in" }).click();
  await expect(page).toHaveURL(/\/trips$/);

  await page.getByRole("button", { name: "Complete check-in & unlock car" }).click();
  await expect(page.getByText("Check-in completed.")).toBeVisible();

  await page.getByRole("button", { name: "Call roadside assistance" }).click();
  await expect(page.getByText("24/7 Roadside Assistance dispatch logged")).toBeVisible();

  await page.getByRole("button", { name: "Complete check-out & lock car" }).click();
  await expect(page.getByText("Trip Completed")).toBeVisible();

  await page.getByRole("button", { name: "Submit review" }).click();
  await expect(page.getByText("Your review:")).toBeVisible();
});

test("owner workspace supports availability toggling, request approval and earnings calculator", async ({
  page,
}) => {
  await page.goto("/owner");
  const wednesdayBtn = page.getByRole("button", { name: /Wed/ });
  await expect(wednesdayBtn).toContainText("Blocked");
  await wednesdayBtn.click();
  await expect(wednesdayBtn).toContainText("Available");

  await page.getByRole("button", { name: "Accept" }).first().click();
  await expect(page.locator("#calendar")).toContainText("Confirmed");
  await expect(page.locator("#earnings")).toContainText("Estimated monthly payout");

  await page.goto("/trust");
  await expect(
    page.getByRole("heading", { name: "Trust and protection built into every trip." }),
  ).toBeVisible();
});

test("search filters narrow inventory by category, instant booking and access mode", async ({
  page,
}) => {
  await page.goto("/search?category=suv");
  await expect(page.locator(".results-heading")).toContainText("3 cars nearby");

  await page.getByRole("button", { name: "Instant booking" }).click();
  await expect(page.locator(".results-heading")).toContainText("1 cars nearby");
  await expect(page.locator(".search-result-card").first()).toContainText("Toyota Corolla Cross");

  await page.getByRole("button", { name: "Reset filters" }).click();
  await expect(page.locator(".results-heading")).toContainText("10 cars nearby");
});
