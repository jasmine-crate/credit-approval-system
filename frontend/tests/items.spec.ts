import { expect, test } from "@playwright/test"

test("legacy items path redirects to applications", async ({ page }) => {
  await page.goto("/items")
  await expect(page).toHaveURL(/\/applications/)
  await expect(page.getByRole("heading", { name: "贷款申请" })).toBeVisible()
})
