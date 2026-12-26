import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
import { strict as assert } from "node:assert";
import { mkdirSync } from "node:fs";

const base = process.env.ARCHLAB_URL || "http://127.0.0.1:3104/";
const target = "output/playwright";
for (const d of [target, "output/pdf", "tmp"])
  mkdirSync(d, { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  reducedMotion: "reduce",
});
const page = await context.newPage();
page.setDefaultTimeout(base.startsWith("https:") ? 15000 : 5500);
const errors = [],
  violations = [];
page.on("pageerror", (e) => {
  console.error(e);
  errors.push(e.message);
});
page.on("console", (m) => {
  if (m.type() === "error") console.log("Browser:", m.text().slice(0, 160));
});
const text = (t) => page.getByText(t, { exact: true });
const button = (name) =>
  page.getByRole("button", { name, exact: typeof name === "string" });
const click = async (n) => button(n).first().click();
const nav = async (name) => {
  await page.getByRole("link", { name, exact: true }).click();
  await page.locator("header h1").getByText(name, { exact: true }).waitFor();
};
const route = async (s) => {
  await page.goto(base + "#" + s);
  await page.waitForFunction(
    (x) => document.querySelector("header h1")?.innerText === x,
    {
      home: "Dashboard",
      lectures: "Lectures",
      mock: "Mock exams",
      lab: "Visual lab",
      pack: "Revision pack",
      bookmarks: "Bookmarks",
      practice: "Practice bank",
      flashcards: "Flashcards",
      final: "Final night",
    }[s.split("/")[0]],
  );
  await page.locator(".screen").waitFor();
};
async function fit() {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  assert.ok(
    overflow <= 1,
    "Horizontal overflow " + overflow + " on " + page.url(),
  );
}
async function shot(name, fullPage = false) {
  await page.evaluate(() => document.fonts.ready);
  await fit();
  await page.screenshot({ path: target + "/" + name + ".png", fullPage });
}
async function audit(name) {
  if (process.env.FAST) return;
  const scan = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  for (const issue of scan.violations) {
    const item = {
      page: name,
      id: issue.id,
      nodes: issue.nodes.slice(0, 3).map((n) => [n.target, n.failureSummary]),
    };
    console.log("AXE", JSON.stringify(item));
    violations.push(item);
  }
}
async function fresh() {
  await page.goto(base);
  await button("Start studying").waitFor();
  await text("Offline ready").waitFor({ state: "attached", timeout: 30000 });
}
async function verify() {
  await fresh();
  const site = await page.evaluate(async () => {
    const worker = await navigator.serviceWorker.ready;
    const url = document.querySelector("link[rel=manifest]").href;
    const manifest = await (await fetch(url)).json();
    const images = await Promise.all(
      [
        ...manifest.icons.map((icon) => new URL(icon.src, url).href),
        document.querySelector("link[rel=icon]").href,
        ...[".brand span"].map(
          (selector) =>
            getComputedStyle(
              document.querySelector(selector),
            ).backgroundImage.split('"')[1],
        ),
      ].map(async (src) => {
        const img = new Image();
        img.src = src;
        await img.decode();
        return img.src;
      }),
    );
    return {
      images,
      worker: worker.scope,
      scope: new URL(manifest.scope, url).href,
      home: new URL(manifest.start_url, url).href,
    };
  });
  assert.equal(site.scope, base);
  assert.equal(await page.locator(".scene .byte").count(), 1);
  assert.equal(site.home, base);
  assert.equal(site.worker, base);
  assert.ok(site.images.every((src) => src.startsWith(base)));
  console.log("PASS initial load and offline install");
  await shot("desktop");
  await audit("dashboard");
  await click("Use dark theme");
  await shot("dark");
  await audit("dark");
  await click("Use light theme");
  await page.setViewportSize({ width: 390, height: 844 });
  await shot("mobile", true);
  await click("Open navigation");
  await page.getByRole("link", { name: "Lectures" }).click();
  await text("Course lectures").waitFor();
  await click(/Lecture 8 .*Internal Memory/);
  await text("What does a single cell store?").waitFor();
  await page.getByLabel("Lecture topic").selectOption("5");
  await text("How does syndrome 0110 identify a data bit?").waitFor();
  await shot("mobile-lecture", true);
  await audit("lecture");
  await click("Bookmark");
  await click("Read & next");
  await text("Why can DDR transfer more data per clock?").waitFor();
  await page.reload();
  await text("Why can DDR transfer more data per clock?").waitFor();
  await click("Summary");
  await text("Exam summary").waitFor();
  await click("Comparison");
  await text("Fast, volatile").waitFor();
  await click("Worked example");
  await text("Encode 00111001 with even parity").waitFor();
  await fit();
  console.log("PASS lecture navigation, review, persistence, mobile");
  await page.setViewportSize({ width: 1440, height: 950 });
  await page.keyboard.press("Control+k");
  const search = page.getByRole("searchbox");
  await search.fill("syndrome");
  await page.locator(".finder .result .grow").first().click();
  await page.getByRole("dialog").waitFor({ state: "hidden" });
  await route("bookmarks");
  await text("Reading the syndrome").waitFor();
  await click(/Reading the syndrome/);
  await button("Remove bookmark").waitFor();
  await shot("lecture");
  await nav("Flashcards");
  await click("Reveal answer");
  await shot("flashcard");
  await audit("flash");
  await click(/Hard.*10 min/);
  await page.reload();
  await page.getByText("1 / 60 cards studied").waitFor();
  await page
    .getByRole("combobox", { name: /Review/ })
    .selectOption("Difficult");
  await text("What makes a computer design successful?").waitFor();
  await page.reload();
  await page.getByText("1 / 60 cards studied").waitFor();
  await page.keyboard.press("Space");
  await button(/Good.*1 day/).waitFor();
  await page.keyboard.press("3");
  await page.getByText("2 / 60 cards studied").waitFor();
  await click("Study settings");
  const pendingDownload = page.waitForEvent("download");
  await click("Export progress");
  const backup = await (await pendingDownload).path();
  await page.keyboard.press("Escape");
  await click("Use dark theme");
  await click("Study settings");
  page.once("dialog", (d) => d.accept());
  await page.locator("input[type=file]").setInputFiles(backup);
  await button("Use dark theme").waitFor();
  await text("Progress restored").waitFor();
  console.log("PASS keyboard study and progress backup/restore");
  console.log("PASS search, bookmarks, flashcard rating, review");
  await nav("Practice bank");
  await audit("practice setup");
  await click("Clear all");
  await click(/Lecture 3 .*Performance/);
  await page.getByLabel("Question format").selectOption("Calculation");
  await page.getByRole("spinbutton").fill("2");
  await click("Shuffle questions");
  await click("Start practice");
  await page.getByLabel("Your answer").fill("0.286");
  await click("Check answer");
  await text("Correct").waitFor();
  await click("Next question");
  await page.getByLabel("Your answer").fill("99");
  await click("Check answer");
  await text("Needs review").waitFor();
  await shot("practice");
  await audit("practice");
  await click("See results");
  await text("50% · 1 of 2 correct").waitFor();
  await click("Retry mistakes");
  await page.getByLabel("Your answer").fill("3.5");
  await click("Check answer");
  await click("See results");
  await text("All answers correct").waitFor();
  await click("New session");
  await page.getByLabel("Question format").selectOption("Comparison");
  await page.getByRole("spinbutton").fill("1");
  await click("Start practice");
  await page.getByLabel("Your answer").fill("Incomplete comparison");
  await click("Compare answer");
  await page.getByText(/Model answer/).waitFor();
  await click("Needs review");
  await click("See results");
  await text("0% · 0 of 1 correct").waitFor();
  await click("New session");
  console.log("PASS practice grading, mistakes and retry");
  await nav("Mock exams");
  await audit("mock setup");
  await click("Untimed");
  await click("Clear all");
  await click(/Lecture 1.*Introduction/);
  await page.getByRole("spinbutton").fill("2");
  await click("Start exam");
  await text("Untimed exam").waitFor();
  const first = await page.locator(".prompt").innerText();
  if (await page.locator(".option").count())
    await page.locator(".option").first().click();
  else await page.getByLabel("Your answer").fill("Machine language");
  await click("Next");
  await page.reload();
  await text("Untimed exam").waitFor();
  await click("Previous");
  assert.equal(await page.locator(".prompt").innerText(), first);
  await click("Submit exam");
  await click("Submit now");
  await page
    .getByText(/Self-mark written answers|Mock exam complete/)
    .first()
    .waitFor();
  if (await text("Self-mark written answers").isVisible())
    await click("I got it right");
  await text("Mock exam complete").waitFor();
  await click("New exam");
  await page.getByRole("spinbutton").first().fill("3");
  await page.getByLabel("Minutes").fill("1");
  await shot("mock-setup");
  await page.clock.install({ time: new Date() });
  await click("Start exam");
  await page.getByRole("timer").waitFor();
  await page.clock.fastForward(10000);
  assert.match(await page.getByRole("timer").innerText(), /00:([4-5]\d)/);
  await page.reload();
  await page.getByRole("timer").waitFor();
  await page.clock.fastForward(62000);
  await text("0% · 0 of 3 correct").waitFor();
  await text("Mock exam complete · Time elapsed").waitFor();
  await nav("Dashboard");
  await text("Weak areas").waitFor();
  console.log("PASS timed, untimed, reload, auto-submit, weak areas");
  await page.clock.fastForward(3000);
  await nav("Visual lab");
  await click("Next step");
  await text("Cycle 4 / 7").waitFor();
  await click("Sequential");
  await text("Cycle 1 / 15").waitFor();
  await click("Renaming");
  await click("Rename next");
  await click("Rename next");
  await click("Rename next");
  await text("SUB P11, P10, P5").waitFor();
  await text("r3 → P12").waitFor();
  await click("Cache");
  await click("Read word 8");
  await click("Read word 9");
  await text("1 hit · 1 miss").waitFor();
  await click("Addressing");
  await page.getByLabel("Addressing mode").selectOption("5");
  await text("Operand = 53 · Data-memory reads = 1").waitFor();
  await click("Hamming code");
  await click(/^Flip position 6 /);
  await text("Syndrome 0110").waitFor();
  await shot("lab");
  await audit("lab");
  await click("Correct bit");
  await text("Syndrome 0000").waitFor();
  await click("I/O transfer");
  await click("Interrupt");
  await click("Next step");
  await text("Other work").waitFor();
  await nav("Final night");
  await audit("final night");
  await button(/^Review /)
    .first()
    .click();
  await text("1 of 9 reviewed").waitFor();
  await click("Reference sheet");
  await fit();
  await click("Common traps");
  await fit();
  console.log("PASS labs and final-night checklist");
  await nav("Revision pack");
  await text("Answer key").waitFor();
  await page.pdf({
    path: "output/pdf/CSC2104-revision.pdf",
    format: "A4",
    preferCSSPageSize: true,
    printBackground: true,
  });
  await click(/^Full /);
  assert.equal(await page.locator(".printq").count(), 236);
  await page.pdf({
    path: "output/pdf/CSC2104-full.pdf",
    format: "A4",
    preferCSSPageSize: true,
    printBackground: true,
  });
  console.log("PASS PDF print views");
  await context.setOffline(true);
  await page.reload();
  await text("Answer key").waitFor();
  await nav("Lectures");
  await click(/Lecture 2 .*Central/);
  await page.locator("article .source").first().click();
  await page.getByRole("dialog").waitFor();
  if (await page.locator("dialog img").count()) {
    assert.equal(new URL(base).pathname, "/");
    await page.waitForFunction(
      () => document.querySelector("dialog img")?.naturalWidth > 0,
    );
    await click("Next");
    await page.waitForFunction(
      () => document.querySelector("dialog img")?.naturalWidth > 0,
    );
  } else {
    const file = page.getByLabel("Select lecture PDF");
    await file.setInputFiles({
      name: "wrong.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("invalid"),
    });
    await text("Select a valid PDF file.").waitFor();
    await file.setInputFiles("output/pdf/CSC2104-revision.pdf");
    const link = page.getByRole("link", { name: /Open PDF at page/ });
    await link.waitFor();
    const n = (await page.getByRole("dialog").locator("h2").innerText()).match(
      /p\. (\d+)/,
    )[1];
    const href = await link.getAttribute("href");
    assert.ok(
      href.startsWith("blob:" + new URL(base).origin + "/") &&
        href.endsWith("#page=" + n),
    );
    await page.keyboard.press("Escape");
    await page.locator("article .source").first().click();
    await link.waitFor();
    await click("Disconnect");
    await file.waitFor();
    await page.setViewportSize({ width: 320, height: 740 });
    await shot("citation");
    await page.setViewportSize({ width: 1440, height: 950 });
  }
  await page.keyboard.press("Escape");
  await nav("Practice bank");
  await click("Start practice");
  await click("Skip & show solution");
  await text("Unanswered").waitFor();
  console.log("PASS offline reload, lecture citations, practice");
  await context.setOffline(false);
  for (const width of [768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    for (const x of [
      "home",
      "lectures",
      "lectures/5/6",
      "lab",
      "final",
      "bookmarks",
      "pack",
      "mock",
      "practice",
      "flashcards",
    ]) {
      await route(x);
      await fit();
      if (width === 768 && x === "home") await shot("tablet");
      if (width === 390 && x === "lab") {
        await click("Hamming code");
        await shot("mobile-lab", true);
      }
    }
  }
  console.log("PASS 30 responsive route checks");
  assert.deepEqual(errors, []);
  assert.equal(violations.length, 0, "axe violations");
}
try {
  await verify();
} catch (e) {
  console.error(
    "FAILED at",
    page.url(),
    (await page.locator("body").innerText()).slice(0, 670),
  );
  await page.screenshot({ path: "tmp/failure.png" });
  throw e;
} finally {
  await browser.close();
}
