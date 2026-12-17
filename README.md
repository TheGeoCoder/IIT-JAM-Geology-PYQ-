# Strata — IIT JAM Geology

## Run the local site

In PowerShell from the project folder, run the following command. Dependencies are already installed on this computer.

```powershell
.\scripts\Start-Strata.ps1
```

Open [the local site](http://127.0.0.1:3000) once Next.js is ready. Keep the terminal open while using the site. Press Ctrl+C to stop it.

For a fresh checkout, use Node.js 24 and pnpm 11. Run `pnpm install --frozen-lockfile` and then `pnpm dev --hostname 127.0.0.1`. Run `pnpm typecheck` and `pnpm build` to check changes.

## Step 6.5 — Analytics and feedback

Students can use the whole site without signing in. The footer links to [Give feedback](http://127.0.0.1:3000/feedback) and [Privacy & analytics](http://127.0.0.1:3000/privacy). The privacy switch stops future analytics in that browser. Do Not Track and Global Privacy Control also stop collection.

### Open the local owner dashboard

1. With Strata running, open a second PowerShell window in the project directory and run `.\scripts\Copy-AdminKey.ps1`. If scripts are disabled, copy only the value after `STRATA_ADMIN_KEY=` from `.env.local`.
2. Open the [owner dashboard](http://127.0.0.1:3000/admin), paste the owner key and select **Open dashboard**. Clear your clipboard after signing in. Keep the key private.
3. Use **Analytics** for the last 7, 30 or 90 days in India time. Choose **Timed mock** or **Practice** under Papers. Use **Refresh** for new activity.
4. Open **Feedback** or bookmark the [inbox](http://127.0.0.1:3000/admin#feedback). You can mark notes reviewed, reopen them or permanently delete them. There are no email notifications. Sign out on a shared device.

Visits estimate browser tabs. Page views include refreshes and your own browsing. The dashboard itself is excluded. Starts count a new paper, finishes count successful scoring, and checks count the first response per lesson opening. Counts are best effort and may miss blocked or offline requests. No individual student history, scores, answers, IP addresses or persistent visitor IDs are stored in analytics. The feedback message is free text and might contain personal information if the sender includes it.

Local data lives in `.strata/insights.sqlite` and persists between restarts. Keep it private. The next database operation prunes counts older than the 90-day window and notes older than the 180-day window. Backups and provider logs have separate retention policies.

### Hosting setup for Step 7

1. In your Supabase project's SQL Editor, run [the setup script](scripts/supabase-insights.sql). It creates private tables and a function that only the server role can call through the Data API. Keep the Data API enabled for the public schema.
2. Set `SUPABASE_URL` to the project HTTPS URL and `SUPABASE_SECRET_KEY` to the [server secret key](https://supabase.com/docs/guides/getting-started/api-keys) starting with `sb_secret_` in the host's server environment. Keep these out of client code. Use a separate database for previews.
3. Set `STRATA_ADMIN_KEY` to a separate, randomly generated 64-character hexadecimal secret. For example, generate one privately with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Never use a `NEXT_PUBLIC_` prefix. For a fresh local checkout, put the owner key in `.env.local` using [.env.example](.env.example) as a template. Changing the key and restarting or redeploying invalidates previous sessions.
4. Deploy over HTTPS with Node.js 24. Visit `/admin` on the live site and confirm the dashboard shows **Supabase**. Check a page view and a test message, then delete the message. Review the privacy notice against the actual hosting and logging settings before launch.

The hosted database starts empty. Local records are never automatically uploaded. Vercel deployments require both Supabase variables to save feedback and analytics. Storage outages leave tests and lessons usable. The built-in request limits are per server process. For higher traffic, configure additional rate limits on the host.

## Visual Lab

Open [Visual Lab](http://127.0.0.1:3000/lab) in the main menu. Lesson hashes are shareable, for example [the optical indicatrix](http://127.0.0.1:3000/lab#optics). Drag the model or use the arrow keys. Rotation starts only when requested.

- Crystal systems use idealized axial geometries. The rhombohedral setting illustrates trigonal symmetry. The point groups follow [IUCr](https://www.iucr.org/what-we-do/education/pamphlets/introduction-crystal-physics). The [Mohs scale](https://www.nps.gov/articles/mohs-hardness-scale.htm) uses one [illustrated specimen sheet](public/art/mohs-specimens.png) for the labelled tool, sample and ten thumbnails. The [generation prompt](docs/mohs-specimens.md) records the colour and habit selected for each mineral.
- The indicatrix opens with exaggerated shape differences. True scale restores the actual aspect ratios. Only the rendered inverse squared indices are stretched, preserving the optic axes. Both displays use the same original indices for all calculations. Representative indices are from [Smith College on calcite](https://www.science.smith.edu/geosciences/petrology/Petrography/calcite/calcite.html), [Smith College on quartz](https://www.science.smith.edu/geosciences/petrology/petrography/quartz/quartz.html) and the [Handbook of Mineralogy on gypsum](https://rruff.geo.arizona.edu/doclib/hom/gypsum.pdf). Glass is an illustrative isotropic example.
- The [BGS plutonic QAPF diagram, Figure 11](https://www.ugr.es/~agcasco/personal/IUGS/pdf-BGS/BGS_classificationschemeofigneousrocks.pdf#page=37) is the classification surface. The 3D overlay connects the normalized point to an additional M apex to illustrate excluding other minerals. The 2D button isolates the base diagram. Tap a field or select a numbered entry to see an example and its composition range.
- [Seismic shadows](https://ngf.earthscope.org/hq/inclass/animation/seismic_shadow_zone_basic_introduction) use approximate boundaries and schematic paths. The globe uses [Natural Earth land polygons at 1:110m](https://www.naturalearthdata.com/downloads/110m-physical-vectors/) stored locally as rounded longitude and latitude pairs. The [three-station exercise](https://ngf.earthscope.org/hq/inclass/fact-sheet/how_are_earthquakes_located) uses synthetic arrivals for a shallow source with uniform velocities. When the three rounded distances match, the P and S fronts travel at 6 and 3.5 km/s in a 20× replay. Reduced motion keeps the map still.

Run `pnpm test` to check the lesson calculations and exam scoring.

## Creator and portfolio

Edit [lib/creator.ts](lib/creator.ts) to set the public creator name, five social profiles and portfolio. Paste the full HTTPS URL for each profile. Blank URLs show placeholders. Once the portfolio URL is filled in, its placeholder becomes a link. Check the [footer](http://127.0.0.1:3000/#creator) after saving. The footer stays hidden during an active exam. Tap the crystal or focus it and press Enter to switch between amethyst, citrine and rock crystal.

## Paper archive

[Mock Tests](http://127.0.0.1:3000/tests) lists 1,065 questions from 21 papers. [Topic Practice](http://127.0.0.1:3000/topics) groups questions across years and lets you narrow the results to one paper. Choose a full paper for a timed test or practice with answers. The archive and topic previews are read-only.

- **2015–2025** contains 660 questions. Each paper has 30 MCQs, 10 MSQs and 20 NATs worth 100 marks in total. Answers were checked against the corresponding answer key, including alternate answers and marks awarded to all. For 2015, `sectionNumber` preserves the printed numbering alongside the paper-wide number. The negative endpoints in the 2019 Q49 key are stored in ascending order.
- **2005–2014** contains 405 practice questions. The original formats include written and fill-in questions. No keys were supplied for these papers, so answers are null. The supplied 2007 file ends after Q30 with a blank answer sheet. The 2009 file jumps from Q8 to Q15. Question numbers are preserved.
- **Source images** show the printed questions, options, tables and diagrams. Open a question at full size or expand its text version. For 1,005 records, `imageIncludesText` distinguishes the complete printed question from a diagram alone. `sourcePages` uses one-based PDF page numbers. OCR and PDF transcriptions can contain errors, particularly in symbols, tables and formulas. Check the scan before publishing text-only versions. Topic, subtopic and difficulty labels are provisional. New explanations are pending.
- **2020** retains its checked text and 13 separate diagrams. The original [/preview](http://127.0.0.1:3000/preview) link opens this paper. Try Q13 for matching lists, Q35 for a diagram and Q56 for a table.

The interface uses the Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui conventions with Radix primitives, Motion and locally bundled fonts. The theme and responsive layout are in `app/globals.css`. The paper loader is in `lib/paper.ts`.

The footer’s Motion selector follows the device setting by default. Choose On to enable the illustrated landscape motion, question transitions and score count-up, or Off to remove the animation.

## Step 4 · Mock tests

Open [the 2020 mock](http://127.0.0.1:3000/mock?year=2020) or choose a paper from 2015–2025. The clock starts when you press Start timed test. The paper has three hours and cannot be paused. Practice uses an elapsed timer with a pause button. Show solution reveals the supplied key, plus a labelled explanation when available.

- Each change saves immediately to this browser. Use one tab per paper. Reopen the same paper to resume. The deadline uses the device clock. A closed browser cannot submit until the paper reopens, at which point an expired attempt locks and submits immediately.
- The question palette tracks visited, answered and flagged questions. Flags do not affect scoring. For scanned papers use the letters matching the original image. NAT accepts signed decimals and inclusive ranges. An incomplete number counts as skipped.
- The calculator uses sequential operations and trigonometry in degrees. Its display survives closing the calculator during the attempt.
- The local scoring endpoint reads the bank on the server. It awards exact thirds for MCQ penalties, accepts full alternate answers and handles marks awarded to all separately. The score is rounded once for display. A failed submission can be retried with the same locked responses.
- Submission opens the detailed results page for this attempt.

Run `pnpm test` on Node.js 24 for scoring and clock tests. For a quick browser check, use the 2020 timed mock and answer Q1 B, Q2 A, Q31 A and B, Q41 34.6. Flag Q1 and reload before submitting. Expect 3.67/100, three correct, one wrong and 56 skipped.

## Step 5 · Results and answer review

Submit a timed mock or practice paper to open the [results page](http://127.0.0.1:3000/results). In the same tab, **Latest result** on the paper library also opens it. The newest submission replaces the previous one in session storage. There is no account or permanent history. If session storage is blocked, the result stays on the current screen until navigation or refresh.

- Section and topic scores include MCQ deductions and any marks awarded to all. The server sums exact thirds before rounding for display. Accuracy is correct answers divided by correct plus wrong. Skips and marks awarded to all are excluded. A dash means there were no eligible attempts.
- Choose a score category, section or topic to filter the review. Combine filters, jump to a question and compare the response with every accepted answer. For MSQs, each accepted group is a complete combination. For NATs the endpoints count.
- The 2020 review includes 60 AI-generated draft explanations. The other seven papers have accepted answers and scoring explanations. Missing worked solutions are marked as pending.

## Step 6 · 2023–2025 papers and archive coverage

[Start the 2023 mock](http://127.0.0.1:3000/mock?year=2023) or [preview all 60 questions](http://127.0.0.1:3000/preview?year=2023). The website reads available years from `scripts/archive_sources.json`. Each entry identifies the original file in `DATA/JAM previous questions`.

- **Paper** — The 31 printed pages in `GG2023_230430_084056.pdf` matched the text of the [IIT Bombay paper](https://jam2026.iitb.ac.in/files/GG2023.pdf) and the 2023 Geology paper in the [IIT Kharagpur archive](https://www.jam.iitkgp.ac.in/download.html) after excluding whitespace and the title. The last local page was blank. To keep handwritten notes out of the test, the 60 question images use the IIT Bombay copy. Q37, Q52, Q53, Q56 and Q59 include diagrams. Q14, Q22 and Q27 include matching tables.
- **Final key** — The original IIT Guwahati host was unavailable during import. The [GetMyUni copy](https://media.getmyuni.com/assets/downloadables/a5e5306b-f45d-45b7-8edc-fa2e96dbd370.pdf) and [CollegeDekho copy](https://static.collegedekho.com/media/uploads/2023/08/01/geology-key.pdf) of IIT Guwahati’s 16 March 2023 key were byte-for-byte identical. The archived PDF is saved as `Answer key/GG-key2023.pdf`. The verifier checks its SHA-256 digest, all 60 question IDs, sections, types, marks and answer values. Q53 accepts exactly 30 or 150 degrees. Explanations remain pending.
- **Coverage** — The 2014–2018 compilation `1558777267356768785.pdf` repeats existing years. The 2024 and 2025 papers and keys were added from online archives.

### 2024 and 2025 sources

- [2024 mock](http://127.0.0.1:3000/mock?year=2024) · [Master paper from IIT Bombay](https://jam2026.iitb.ac.in/files/GG2024.pdf) · [IIT Madras master key](https://jam.iitm.ac.in/jam24/syllabus/qp_download.php?name=KeyGG) · [Archived key PDF](https://www.oldyearpaper.com/portal/answerkey/JAM2024_Answerkey_Geology.pdf). The IIT Madras download link returned its landing page during import. All 60 rows of the archived PDF matched the indexed IIT Madras master key, including section, session, question type, answer and marks. Diagrams appear in Q22, Q25, Q39 and Q60.
- [2025 mock](http://127.0.0.1:3000/mock?year=2025) · [IIT Delhi master paper](https://jam2025.iitd.ac.in/jam2025/GG_QP.pdf) · [Final key](https://jam2025.iitd.ac.in/jam2025/GG_FinalKey.pdf). [IIT Delhi's scoring note](https://jam2025.iitd.ac.in/masterqp.php) confirms that MTA awards marks to everyone. Q22 awards two marks even when skipped. Diagrams appear in Q12, Q19, Q20, Q31, Q32, Q51, Q53, Q54, Q56 and Q60. Page numbers refer to the 38-page PDF.
- Both banks use the original master paper order. The verifier checks the stored PDFs against the SHA-256 digests in the source manifest and reads every answer from the local keys. All 120 records include a full question scan. Subject tags and difficulty are editorial estimates. Explanations remain pending.

## Verify the bank

Use PowerShell 7.4 or newer and Python 3.10 or newer with pypdf and Pillow installed. Run these commands from the project directory.

```powershell
./scripts/Test-Questions.ps1
python scripts/verify_archive.py
python scripts/verify_samples.py
```

The PowerShell validator checks the sample, full papers and practice bank against their schemas. The archive verifier checks the source PDF digests and page references, expected numbering, duplicate text and choices, image decoding and duplicate image hashes. It reads 11 keys and checks all 660 answers. It also runs the dedicated 2020 check. These checks do not establish transcription accuracy for the other 20 papers.

The 2020 check compares question text and choices with GG2020.pdf after normalizing whitespace and mathematical typography. It compares all answers, sections, types and marks with Answer key/2020.pdf. The local key matched the [official Geology key](https://drive.google.com/file/d/1W_b_VdUSCL2f3tP0ZkvEcjr2xUaa9aT4/view) linked by the [IIT Bombay JAM archive](https://jam.iitb.ac.in/oldqp.html). The script stores a digest of the official rows to repeat the check offline. It also compares 12 original JPEGs with their PDF sources and checks the approved Q35 crop by digest.

The 2020 explanations are AI-generated drafts. Topics and difficulty are suggested labels. For Q60, the key accepts exactly 60. Weighting normalized endmember oxide fractions gives 60%, while counting total oxide units from 60 Mg₂SiO₄ and 40 MgSiO₃ gives 160/260 ≈ 61.54%. Review the convention before publishing the explanation. Scoring data follows the key.

The sample verifier checks the five examples against their source papers and keys, including the original Q43 diagram.

## Where files go

| Path | Contents |
| --- | --- |
| DATA/JAM previous questions/ | Original papers and Answer key subfolder |
| DATA/questions.sample.json | Five real questions for review. Exclude this subset when importing full papers. |
| DATA/questions.schema.json | JSON Schema for mock questions |
| DATA/questions/ | One JSON array per keyed paper from 2015–2025, named by year |
| DATA/practice/ | Practice material from 2005–2014, kept outside the mock bank |
| DATA/practice.schema.json | Schema for earlier question types without keys |
| public/images/questions/ | Full question images and original figures grouped by year. The URL omits public. |
| scripts/ | Data checks |

## Sample references

Line breaks and spacing were normalized. Topic, subtopic and difficulty are suggested labels. All five explanations are AI-generated and await review.

| Paper | Question | PDF page | Key file (page 1) | Format | Accepted answers |
| --- | --- | --- | --- | --- | --- |
| GG2020.pdf | 11 | 3 | 2020.pdf | MCQ | B |
| GG2020.pdf | 33 | 8 | 2020.pdf | MSQ | A, B and D together |
| GG2021.pdf | 31 | 11 | KEYGG2021_17M.pdf | MSQ | A alone or A and B together |
| GG2020.pdf | 43 | 11 | 2020.pdf | NAT | 86 through 87 |
| GG2019.pdf | 47 | 12 | 2019GG_key.pdf | NAT | 0.25 or 0.12 through 0.13 |

## Answer conventions

- MCQ stores one letter. MSQ stores an array of unique letters, even for one correct option. NAT uses null options and inclusive min and max values. Equal bounds indicate an exact answer.
- Each entry in `alternativeAnswers` is another complete answer in the same format as `correctAnswer`. Accept any one complete match. Preserve gaps between numeric ranges. For example, 0.20 is outside both accepted answers for 2019 Q47.
- Only use `"correctAnswer": {"award": "all"}` for an explicit Marks to All decision, such as 2022 Q21. Omit alternativeAnswers in that case. Keep unclear questions and missing keys outside verified papers until checked.
- Keep the original year and paper-wide question number when reordering questions. For keys numbered by section, convert B1 to 31 and C1 to 41. IDs use the year and a three-digit number, e.g. `jam-gg-2020-011`.
- Use `hasImage: true` with an imageUrl for figures or full scans. Otherwise omit imageUrl.
- Use explanationStatus Pending with a null explanation if unwritten, AI-generated for an unreviewed draft, or Reviewed after human verification.

## Duplicate checks

The schema rejects identical objects. The PowerShell validator also checks IDs and compares question text, sorted choices and the SHA-256 digest of any diagram. It ignores casing, repeated whitespace and option order. A match flags the records for review without deleting source material. Paraphrased text or re-encoded diagrams may need manual review.


