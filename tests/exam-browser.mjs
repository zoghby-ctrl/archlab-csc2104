import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";

const base = process.env.ARCHLAB_URL || "http://127.0.0.1:3204/";
const file = base.startsWith("file:");
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1400, height: 1000 },
  reducedMotion: "reduce",
});
const page = await context.newPage(),
  errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.setDefaultTimeout(8000);
for (const dir of ["output/playwright", "output/pdf"])
  mkdirSync(dir, { recursive: true });
const click = async (name) =>
  page.getByRole("button", { name, exact: true }).click();
const go = async (path) => page.goto(base + "#" + path);
const fields = page.locator(".word-entry input");
const checkWord = async (a) => {
  assert.equal(await fields.count(), a.length);
  for (let i = 0; i < a.length; i++) await fields.nth(i).fill(a[i]);
  await click("Check my work");
  await page
    .getByText(a.length + " of " + a.length + " steps correct")
    .waitFor();
};
async function inspect(name) {
  if (file) return;
  await page.screenshot({
    path: "output/playwright/v2-" + name + ".png",
    fullPage: true,
  });
  const report = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  for (const v of report.violations)
    errors.push([
      name,
      v.id,
      v.nodes.slice(0, 3).map((x) => [x.target, x.failureSummary]),
    ]);
  await page.setViewportSize({ width: 375, height: 820 });
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
    name + " width",
  );
  await page.screenshot({
    path: "output/playwright/v2-" + name + "-mobile.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 1400, height: 1000 });
}
try {
  await page.goto(base);
  await page.locator(".drill-card").filter({ hasText: "Hamming code" }).click();
  await page
    .getByText(/37 available/)
    .first()
    .waitFor();
  await click("Hamming worksheet");
  await fields.first().waitFor();
  assert.equal(await page.locator(".code-case").innerText(), "001101101111");
  await checkWord(["0111", "0001", "0110", "6", "001101001111", "00111001"]);
  await inspect("hamming");
  await click("New word");
  assert.equal(await fields.first().inputValue(), "");
  await click("Encode");
  await click("Lecture example");
  await checkWord(["0111", "001101001111"]);
  console.log("PASS encode and correct the Lecture 8 example");
  for (const [type, n] of [
    ["essay", 60],
    ["compare", 35],
    ["mcq", 93],
  ]) {
    await go("practice/" + type);
    await page
      .getByText(new RegExp(n + " available"))
      .first()
      .waitFor();
    if (type === "compare")
      await page
        .getByPlaceholder("Search question text")
        .fill("Compare stalling");
    const count = page.getByRole("spinbutton", { name: /Questions/ });
    await count.fill("1");
    await click("Start practice");
    await page.locator(".prompt").waitFor();
    if (type === "mcq") {
      await page.locator(".option").first().click();
      await click("Check answer");
    } else {
      const answer = page.getByLabel("Your answer", { exact: true });
      await answer.fill(
        type === "compare"
          ? "A stall waits. Forwarding sends a result directly to the dependent operation."
          : "My written response",
      );
      await click("Compare answer");
      await page.locator(".mark-list").waitFor();
      const boxes = page.locator(".mark-list input");
      assert.ok((await boxes.count()) >= 3);
      await boxes.first().check();
      if (type === "compare")
        assert.equal(
          await page.locator(".model-table tbody tr").count(),
          await boxes.count(),
        );
      await inspect(type);
      await click("I got it right");
    }
    await click("See results");
    await page.locator(".resultline").waitFor();
    if (type !== "mcq")
      assert.match(
        await page.locator(".resultline").innerText(),
        /1 of 1 correct/,
      );
    console.log("PASS", type, n);
    if (type === "compare") {
      await click("Try Hamming code");
      await page.getByRole("heading", { name: "Hamming practice" }).waitFor();
    }
  }
  await go("mock/exam");
  await page.getByRole("spinbutton", { name: "Minutes" }).waitFor();
  assert.equal(
    await page.getByRole("spinbutton", { name: "Minutes" }).inputValue(),
    "50",
  );
  await click("Start exam");
  for (let i = 0; i < 20; i++) {
    await page
      .getByText(new RegExp("Question " + (i + 1) + " of 20"))
      .first()
      .waitFor();
    if (await page.locator(".option").count())
      await page.locator(".option").first().click();
    else await page.getByLabel("Your answer", { exact: true }).fill("0011");
    await click(i === 19 ? "Submit exam" : "Next");
  }
  await click("Submit now");
  for (let i = 0; i < 7; i++) {
    await page.getByText("Self-mark written answers").waitFor();
    await click("Needs review");
  }
  await page.locator(".resultline").waitFor();
  assert.match(await page.locator(".resultline").innerText(), /of 20 correct/);
  console.log("PASS mock with 20 prompts and seven written self-marks");
  for (const [type, n] of [
    ["hamming", 37],
    ["written", 95],
    ["mcq", 93],
  ]) {
    await go("pack/" + type);
    await page
      .locator(".printq")
      .nth(n - 1)
      .waitFor();
    assert.equal(await page.locator(".printq").count(), n);
    assert.equal(await page.locator(".fullkey li").count(), n);
    if (type === "mcq") {
      const letters = await page.locator(".option-key").allInnerTexts();
      assert.equal(letters.length, n);
      assert.ok(letters.every((x) => /^[ABCDE]\./.test(x)));
      const options = await page.locator(".printq p").allTextContents();
      const answers = await page.locator(".fullkey li > b").allTextContents();
      assert.equal(answers.length, n);
      answers.forEach((answer, index) => {
        const letter = answer.charCodeAt(0) - 65;
        assert.equal(
          options[index].split("     ")[letter].replaceAll("\u00a0", " "),
          answer,
          "Printed MCQ " + (index + 1),
        );
      });
    }
    if (!file)
      await page.pdf({
        path: "output/pdf/CSC2104-" + type + ".pdf",
        format: "A4",
        preferCSSPageSize: true,
        printBackground: true,
      });
    console.log("PASS", type, "questions and answer key", n);
  }
  assert.deepEqual(errors, []);
  console.log(
    "PASS exam workflows",
    file ? "offline HTML" : "web, axe and mobile",
  );
} finally {
  await browser.close();
}
