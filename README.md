# ArchLab · ECU CSC2104

**[Open ArchLab](https://zoghby-ctrl.github.io/archlab-csc2104/)** · [Lectures](https://zoghby-ctrl.github.io/archlab-csc2104/#lectures) · [Practice](https://zoghby-ctrl.github.io/archlab-csc2104/#practice) · [Print revision pack](https://zoghby-ctrl.github.io/archlab-csc2104/#pack)

An unofficial study guide for ECU Computer Architecture and the December 28, 2026 final. Review 60 topics and flashcards, try 173 practice questions, explore six simulations and take timed or untimed mock exams. No login is required. These are original practice exercises. Exam coverage is unknown.

[Course map and source coverage](SYLLABUS.md) · [Artwork](ARTWORK.md)

## Start studying

1. Select **Start studying**, read a topic and use **Read & next**. You can revisit any topic through Lectures. Select a citation to see the slide deck and page number. If you have the lecture PDF, choose it and open the cited page. The file stays on your device for the current tab session. Some PDF viewers require you to enter the page number manually.
2. Press **Ctrl+K** or **Command+K** to search. Tab, Shift+Tab, Enter and Space reach and activate buttons. Escape closes dialogs. The menu at the upper left opens navigation on phones and tablets.
3. Use **Flashcards** for scheduled recall. Try the question before revealing the answer. Space reveals a card when the page has focus. Use 1–4 to rate Again, Hard, Good or Easy. Again schedules one minute and Hard ten minutes. Good starts at one day and Easy at four days. The Difficult and All cards filters let you review early.
4. Use **Practice bank** to filter by lecture, format, mistakes, bookmarks or unanswered questions. You can also search the individual prompts. Check answer records an attempt. Skip & show solution counts as a miss.
5. In **Mock exams**, select lectures, length and optional time limit. Sampling is without replacement and rotates across selected lectures before shuffling. A timed attempt uses the device clock and keeps running after navigation or closing the browser. Reloading after expiry submits the saved answers. Unanswered items score zero. Responses to short answers and comparisons are self-marked against model answers after submission. Each item carries one point.
6. **Visual lab** covers pipeline timing, register renaming, effective addresses, cache blocks, Hamming correction and I/O. Inputs are illustrative. Follow the page links for the underlying lecture models.
7. **Final night** ranks recent misses, difficult cards, due reviews and incomplete work. The checklist is independent of the reading record. **Revision pack** prints either 27 selected exercises or all 173. Each includes one page of notes per lecture file, examples, comparisons and a separate key. Use A4 and turn off browser headers and footers for the cleanest output.

## Progress, time and offline use

- Mastery is the percentage of all 173 questions answered correctly on the most recent marked attempt. Lecture progress counts topics explicitly marked read. A streak counts consecutive study dates through today or yesterday. Reading a topic to completion, marking work or rating a card counts as activity.
- The exam counter and streak use calendar days in Africa/Cairo. No exam start time was supplied. The exam timer uses absolute elapsed time.
- **Study settings** can export and restore a JSON backup. The same settings are in the menu on small screens. Data is saved in localStorage under `archlab.csc2104.v1`. There is no automatic device sync. Back up before clearing site data or changing browsers.
- To move from the local app to GitHub Pages, select **Study settings → Export progress** in the local app. Open the public site and use **Study settings → Restore from a backup**. Restoring replaces any progress already made in the destination browser.
- On the first visit, stay online until you see **Offline ready**. The service worker saves the study tools, questions, notes and visual labs in this browser. Browser storage eviction can remove offline data.
- Use the browser's install or Add to Home Screen option where supported. A normal browser tab works too. Production includes a web manifest and icons. The browser controls installation availability.
- The public site and repository exclude lecture PDFs, slide images, textbook pages and student records. The app does not send progress or selected files to a server.

## Setup and development

Built with Next.js App Router, React, TypeScript, CSS, Lucide icons and bundled Inter. Node.js 24 and npm 11 were used on Windows. On macOS or Linux, use npm in place of npm.cmd. No environment file, paid API or external database is needed.

```powershell
npm.cmd ci
npm.cmd run dev -- --hostname 127.0.0.1 --port 3105
```

Development runs on [port 3105](http://127.0.0.1:3105/). Offline caching is production-only. Use a different port for development to keep an installed worker away from hot reload.

### Optional private PDF previews

A clean checkout works without PDFs. For a private build with all 321 page previews, the original audit scripts expect the nine lecture decks and three references together in Downloads, or you can pass a directory as the first argument to both scripts. Keep the generated files private. Only serve this build on your own device.

```powershell
python -m pip install PyMuPDF Pillow
python scripts/sources.py
python scripts/slides.py
```

The audit writes page text, render statistics and page images into `tmp/pdfs`. The optional Windows PowerShell 5.1 OCR pass is `powershell.exe -NoProfile -File scripts/ocr.ps1`. It uses Windows' installed English OCR engine. Scanned slide fragments require visual verification, especially formulae. The authored course is in `content/`. Regenerating previews does not overwrite teaching content.

### Production and verification

```powershell
npm.cmd run check
npm.cmd start
```

The check script runs lint, TypeScript, unit tests and a production build. Next exports to `out/` and the worker generator versions the cache by the files' content. If local previews are present, the build checks all 321 pages. Start serves the export at [127.0.0.1 on port 3104](http://127.0.0.1:3104/). Refresh twice after rebuilding if a previously installed worker still displays an older version.

With the production server running, use another terminal for the browser suite.

```powershell
npx.cmd playwright install chromium
npm.cmd run test:browser
```

Tests use an isolated browser context. They verify navigation, search, bookmarks, flashcard reviews, automatic and manual grading, timers across reload, weak areas, simulations, offline access, responsive widths and selected WCAG A/AA checks using axe. The suite saves screenshots under `output/playwright/` and generates both PDFs under `output/pdf/`. It uses a test clock to simulate timer expiry. Automated checks do not certify full accessibility.

### GitHub Pages

The [Pages workflow](.github/workflows/pages.yml) runs on pushes to `main` or manual dispatch. It uses a clean checkout, installs the locked packages, runs the checks and deploys only `out/`. The repository name supplies `NEXT_PUBLIC_BASE_PATH`. Public builds reject a local preview folder and unexpected public assets. In a fork, set **Settings → Pages → Source → GitHub Actions** and adjust the links in this README.

To test the live deployment after installing Chromium, set `$env:ARCHLAB_URL = "https://zoghby-ctrl.github.io/archlab-csc2104/"` in PowerShell and run `npm.cmd run test:browser`. Use a trailing slash. Remove the variable to return to local testing.

### Editing the course

- `content/model.ts` defines typed units, concepts, references and question builders. `content/index.ts` assembles stable lecture and exercise collections. Append instead of reordering existing topics or questions to preserve IDs, or migrate saved data.
- `src/study.ts` handles storage validation, spaced repetition, ranking, session state and scoring. `app/page.tsx` manages the shell, search, hash routes and expiry checks. No external navigation service is needed.
- `npm.cmd test` checks citation bounds, rendered pages, question structure, numeric answers, trace keys, single-bit correction, scheduling and grading. `npm.cmd run syllabus` rebuilds the syllabus from the typed records.
- The nine lecture files are the instructional sources. No Lecture 9 file was supplied. The three longer references have a separate extraction audit and were used selectively. The exercises are original study aids. Exam coverage is unknown.
