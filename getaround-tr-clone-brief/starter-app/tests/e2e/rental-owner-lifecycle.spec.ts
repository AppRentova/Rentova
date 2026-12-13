import { expect, test } from "@playwright/test";

test("complete renter lifecycle from upgraded detail page through mileage, checkout, trips and admin sync", async ({
  page,
}) => {
  await page.goto("/cars/renault-clio-kadikoy");
  await expect(page.getByText("Rentova Connect · 24/7 smartphone unlock")).toBeVisible();
  await expect(page.getByText("Pickup & return location")).toBeVisible();
  await expect(page.getByText("Technical features")).toBeVisible();
  await expect(page.getByText("Equipment")).toBeVisible();
  await expect(page.locator("#reviews")).toContainText("Reviews");

  await page.getByRole("link", { name: "Add extra kilometers" }).click();
  await expect(page).toHaveURL(/\/booking\?vehicle=renault-clio-kadikoy.*step=mileage/);

  await page.getByRole("button", { name: "+250 km" }).click();
  await page.getByRole("button", { name: /Confirm .* km/ }).click();

  await page.getByText("Essential").click();
  await page.getByRole("button", { name: /You have a coupon code\?/ }).click();
  await page.getByPlaceholder("RENTOVA10 or ILKSURUS").fill("RENTOVA10");
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page.getByText("Coupon RENTOVA10 applied")).toBeVisible();

  await page.getByRole("button", { name: "Verify profile (mock)" }).click();
  await expect(page.getByText("Approved (mock)")).toBeVisible();

  await page.getByRole("button", { name: /Confirm and pay/ }).click();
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

test("owner estimator and admin panel control live listings, promos and audit logs", async ({
  page,
}) => {
  await page.goto("/owner");
  const wednesdayBtn = page.getByRole("button", { name: /Wed/ });
  await expect(wednesdayBtn).toContainText("Blocked");
  await wednesdayBtn.click();
  await expect(wednesdayBtn).toContainText("Available");

  await page.getByRole("button", { name: "Accept" }).first().click();
  await expect(page.locator("#calendar")).toContainText("Confirmed");
  await expect(page.locator("#earnings")).toContainText("Estimate your car's earnings");
  await expect(page.getByRole("link", { name: "List my car" })).toBeVisible();

  await page.goto("/admin");
  await expect(page.locator("#vehicles")).toContainText("Renault Clio");
  await page.getByRole("button", { name: "Toggle parking" }).first().click();
  await expect(page.getByText("Updated reserved parking for Renault Clio.")).toBeVisible();
  await expect(page.locator("#audit")).toContainText("VEHICLE_UPDATED");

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
