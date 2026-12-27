import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false, reducedMotion: "reduce" });

for (const [home, projects] of [
  ["/", "/projets/"],
  ["/en/", "/en/projects/"],
] as const) {
  test(`Homelab on ${home} and project pages works without JavaScript`, async ({ page }) => {
    for (const route of [home, projects, `${projects}zaykohub/`]) {
      await test.step(route, async () => {
        await page.goto(route);
        const diagram = page.locator(".infrastructure-blueprint");
        const radios = diagram.getByRole("radio", { name: /\S/ });
        const descriptions = diagram.locator(".infrastructure-description");
        await expect(radios).toHaveCount(3);
        await expect(descriptions).toHaveCount(3);

        async function expectSelection(index: number) {
          await expect(radios.nth(index)).toBeChecked();
          await expect(diagram.getByRole("radio", { checked: true })).toHaveCount(1);
          await expect(descriptions.filter({ visible: true })).toHaveCount(1);
          await expect(descriptions.nth(index)).toBeVisible();
          await expect(descriptions.nth(index)).toHaveText(/\S/);
        }

        await expectSelection(0);
        await radios.first().focus();
        await page.keyboard.press("ArrowRight");
        await expect(radios.nth(1)).toBeFocused();
        await expectSelection(1);
        await page.keyboard.press("ArrowLeft");
        await expect(radios.first()).toBeFocused();
        await expectSelection(0);

        await diagram.locator("label").nth(2).click();
        await expectSelection(2);
        await expect(page).toHaveURL(route);
      });
    }
  });
}
