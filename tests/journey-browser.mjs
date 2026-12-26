import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
import { strict as assert } from "node:assert";
import { mkdirSync } from "node:fs";

const base = process.env.ARCHLAB_URL || "http://127.0.0.1:3204/";
const dest = "output/playwright";
mkdirSync(dest, { recursive: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  reducedMotion: "reduce",
});
const page = await ctx.newPage(),
  errors = [];
page.setDefaultTimeout(6500);
page.on("pageerror", (e) => errors.push(String(e)));
const audit = async (label) => {
  if (process.env.FAST) return;
  const scan = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  for (const v of scan.violations)
    errors.push([
      label,
      v.id,
      v.nodes.slice(0, 3).map((x) => [x.target, x.failureSummary]),
    ]);
};
const text = (t) => page.getByText(t, { exact: true });
const btn = (name) =>
  page.getByRole("button", { name, exact: typeof name === "string" });
const click = (name) => btn(name).first().click();
const link = async (name) => {
  await page.getByRole("link", { name, exact: true }).click();
  await page.locator("h1").getByText(name, { exact: true }).waitFor();
};
const state = () =>
  page.evaluate(() => JSON.parse(localStorage.getItem("archlab.csc2104.v2")));
const checkFit = async () => {
  const overflow = await page.evaluate(() =>
    Math.max(
      document.documentElement.scrollWidth - innerWidth,
      ...Array.from(
        document.querySelectorAll(
          "dialog[open], .headerinner, .goal, .welcome, .path-title",
        ),
      ).map((el) => el.scrollWidth - el.clientWidth),
    ),
  );
  assert.ok(overflow <= 1, page.url() + " overflow " + overflow);
};
const shot = async (name) => {
  await checkFit();
  await page.screenshot({ path: dest + "/v2-" + name + ".png" });
};
try {
  await page.clock.install({ time: new Date("2026-12-26T09:00:00Z") });
  await page.goto(base);
  await text("Offline ready").waitFor();
  await click("Personalize profile");
  await page.locator(".edit-name input").fill("Nour");
  await page.locator("summary").getByText("How to earn XP").click();
  await audit("profile");
  await click("Save");
  await text("Good morning, Nour!").waitFor();
  await page.reload();
  await text("Good morning, Nour!").waitFor();
  await click("How readiness works");
  await page.getByRole("dialog").waitFor();
  await click("Close");
  await click(/Study a topic/);
  await click("Read & next");
  await text("Mission complete!").waitFor();
  await shot("earned");
  await link("Dashboard");
  await text("1 / 3 done").waitFor();
  assert.equal((await state()).journey.bonuses, 10);
  await click(/Review 5 flashcards/);
  for (let i = 0; i < 5; i++) {
    await click("Reveal answer");
    await click(/Good.*1 day/);
  }
  await text("Mission complete").waitFor();
  await link("Dashboard");
  await text("2 / 3 done").waitFor();
  await click(/Answer 10 questions/);
  await page
    .getByLabel("Question format")
    .selectOption({ label: "True or false" });
  await click("Start practice");
  for (let i = 0; i < 10; i++) {
    await page.locator(".option").first().click();
    await click("Check answer");
    await click(i < 9 ? "Next question" : "See results");
  }
  await page.locator(".resultline").waitFor();
  await link("Dashboard");
  await text("3 / 3 done").waitFor();
  assert.equal((await state()).journey.bonuses, 50);
  assert.equal((await state()).journey.fullDays, 1);
  await page.clock.fastForward(4000);
  await shot("missions");
  await audit("earned progress");
  await click(/Cache Lecture 7/);
  await page
    .locator(".path-title[aria-expanded=true]")
    .getByText(/Memory Hierarchy/)
    .waitFor();
  await shot("path");
  await audit("path");
  assert.equal(await page.locator(".waypoint").count(), 9);
  await page.locator(".topic-stop").first().click();
  await page.getByRole("heading", { name: /Memory Hierarchy/ }).waitFor();
  await link("Dashboard");
  await click(/Quick challenge 5 min/);
  assert.equal(await page.getByLabel("Minutes").inputValue(), "5");
  assert.equal(await page.getByRole("spinbutton").first().inputValue(), "5");
  await click("Start exam");
  await page.getByRole("timer").waitFor();
  await page.clock.fastForward(301000);
  await text("Mock exam complete · Time elapsed").waitFor();
  assert.equal((await state()).journey.bonuses, 50);
  console.log(
    "PASS personalization, three missions, XP bonuses, roadmap links and quick mock",
  );
  await link("Dashboard");
  await click("Focus mode");
  await page.getByLabel("Focus minutes").fill("1");
  await page.getByLabel("Break minutes").fill("1");
  await page.getByLabel("Study activity").selectOption("flashcards");
  await audit("focus settings");
  await click("Start focus");
  await page.locator(".minimal .focusbar").waitFor();
  await btn("Reveal answer").waitFor();
  await page.clock.fastForward(10000);
  await click("Pause focus timer");
  const held = (await state()).timer.remaining;
  assert.ok(held > 45000 && held <= 50000);
  await page.reload();
  await btn("Resume focus timer").waitFor();
  await page.clock.fastForward(62000);
  assert.equal((await state()).timer.remaining, held);
  await shot("studying");
  await click("Resume focus timer");
  await click("Exit focus");
  await click(/Focus timer/);
  await click("Return to focus");
  await page.clock.fastForward(51000);
  await click("Take a break");
  await text("Time for a breather").waitFor();
  assert.equal((await state()).timer.minutes, 1);
  await page.clock.fastForward(61000);
  await click("Done");
  assert.equal((await state()).timer.sessions, 1);
  await link("Dashboard");
  await page.setViewportSize({ width: 390, height: 844 });
  await click("Focus mode");
  await shot("focus");
  await page.getByLabel("Study activity").selectOption("quiet");
  await click("Start focus");
  await text("One thing at a time").waitFor();
  await shot("quiet");
  await audit("timer only");
  await page.locator(".ftimer").click();
  await click("Stop");
  await click("End timer");
  assert.equal((await state()).timer.status, "idle");
  await page.clock.fastForward(13 * 3600000 + 60000);
  await text("0 / 3 done").waitFor();
  assert.equal((await state()).journey.bonuses, 50);
  console.log(
    "PASS pause across reload, focus session, break, stop, midnight reset",
  );
  await click(/Personalize profile/);
  await page.locator(".edit-name input").fill("Abdelrahman Mohamed Omar");
  await click("Save");
  await page.clock.fastForward(3300);
  for (const width of [
    320, 360, 390, 510, 540, 650, 690, 768, 852, 1051, 1280,
  ]) {
    await page.setViewportSize({ width, height: 850 });
    await checkFit();
    if (width === 390) {
      await page.locator(".welcome").scrollIntoViewIfNeeded();
      await shot("long-name");
    }
    await page.locator(".station").last().click();
    await page
      .locator(".path-title[aria-expanded=true]")
      .getByText(/Parallel Processing/)
      .waitFor();
    await page.waitForFunction(
      () =>
        document
          .querySelector(".path-title[aria-expanded=true]")
          ?.getBoundingClientRect().bottom < window.innerHeight,
    );
    await checkFit();
    if (width === 390) await shot("mobile-path");
    await page.goBack();
    await page.locator(".welcome").waitFor();
  }
  await ctx.setOffline(true);
  await page.reload();
  await page.locator(".welcome").waitFor();
  assert.equal((await state()).name, "Abdelrahman Mohamed Omar");
  assert.deepEqual(errors, []);
  console.log(
    "PASS mobile, 22 responsive views, profile and path persistence offline, accessibility checks",
  );
} catch (e) {
  console.log(
    "Failure",
    page.url(),
    (await page.locator("body").innerText()).slice(-1200),
  );
  await page.screenshot({ path: dest + "/v2-failure.png" });
  throw e;
} finally {
  await browser.close();
}
