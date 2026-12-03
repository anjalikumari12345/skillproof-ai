# SkillProof AI

**Turn real work into skill evidence.** Paste a job description, add your resume and GitHub, take a short assessment, and get your skill gaps, a learning roadmap and a shareable skill profile.

**[Open the live app](https://anjalikumari12345.github.io/skillproof-ai/)**: it runs in your browser, with nothing to install and no sign-up.

A resume says "Python, Machine Learning, Docker". A recruiter cannot tell which of those the person can actually use. SkillProof AI compares what a job asks for with three kinds of evidence, and shows where each skill really stands.

## The workflow

| Step | What happens |
|---|---|
| 1. Target job | Paste a job description (or use a sample). Required and nice-to-have skills are picked out. |
| 2. Upload evidence | Add a resume (PDF, text file or pasted text), a GitHub username, and certificates. |
| 3. Skill extraction | A table shows each skill the job needs and whether it appears in the resume, on GitHub, or in a certificate. |
| 4. Assessment | Three questions for every skill in the job. |
| 5. Results | A score from 0 to 100 for each skill, and an overall readiness score. |
| 6. Skill gap analysis | Skills below "Strong", with the reason each one is a gap. |
| 7. Learning roadmap | A week-by-week plan for the gaps, required skills first. |
| 8. Proof tasks | A concrete project for each weak skill. Paste the link when it is done. |
| 9. Skill profile | A report to share by link, print to PDF, or download. |

## How scoring works

Each skill the job asks for gets a score out of 100:

| Source | Points | How it is earned |
|---|---|---|
| Resume | 15 | The skill is mentioned in the resume |
| GitHub | 15 | At least one of the person's own public repositories shows it (by language, topic, name or description) |
| Certificate | 10 | The skill appears in the certificates list |
| Assessment | up to 60 | Share of that skill's questions answered correctly |
| Proof task | 15 | A link to completed work is added (the total is capped at 100) |

- **70 or more is Strong, 40 to 69 is Developing, below 40 is a Gap.**
- The assessment carries the most weight on purpose. Without it a skill cannot pass 40, so a resume alone never makes a skill "Strong".
- **Readiness** is the average across skills, where required skills count fully and nice-to-have skills count half.
- A skill that is on the resume but scores under half on the assessment is flagged as "not supported by the assessment".

## What "proof" means here, and what it does not

The report is honest about its own limits, and says so on the page:

- The resume and certificates are **self-reported**.
- GitHub evidence shows that a public repository uses a technology, not how good the code is.
- The assessment is multiple choice and **unsupervised**. The questions and answers ship with the page, so it measures honest self-checking, not exam conditions.
- A proof-task link to a GitHub repository is checked to exist and be public. Nothing checks who wrote it.

So the profile is a structured, linked summary of evidence that a reader can follow up, **not a certification**. The links are the real proof.

## How it is built

The whole application is static files that run in the browser:

```
docs/skills.js        35 skills: how each is recognised, 3 questions each, learning steps, proof task
docs/engine.js        extraction, job parsing, GitHub evidence, grading, scoring, gaps, roadmap, report
docs/index.html       the nine-step interface
docs/engine.test.mjs  checks for the logic
```

- **Skill extraction** matches a taxonomy of 35 skills and their common names, with word-boundary rules so that "Java" does not match "JavaScript" and the verb "excel" does not match the spreadsheet.
- **Job parsing** treats lines under headings such as "Nice to have", "Preferred" or "Bonus" as optional.
- **PDF resumes** are read in the browser with pdf.js. The file is not uploaded anywhere.
- **GitHub** repositories are read from GitHub's public API. Forks are ignored.
- **The share link** carries the report itself, encoded in the address. It does not contain the resume or the job description. A received report is validated before it is shown, and only `https` links are kept.
- **Privacy:** there is no server. Your data is saved only in your own browser.

### Differences from the original design

The design this project started from proposed React, FastAPI, PostgreSQL and an LLM for skill extraction. This version makes different choices so that it can be used by anyone for free with no accounts:

| Design | This version | Why |
|---|---|---|
| React + Tailwind | Plain JavaScript modules and CSS | No build step; three files are easy to read |
| FastAPI + PostgreSQL | No server; data in the browser | Free to host, and resumes never leave the device |
| LLM / spaCy extraction | A skill taxonomy with matching rules | Works offline, costs nothing, and gives the same answer every time |
| PyMuPDF | pdf.js in the browser | Same reason as above |
| Recharts | Small hand-written SVG and CSS charts | No dependency |

The cost of the taxonomy approach is that a skill outside the 35, or written in an unusual way, is missed. An LLM extractor behind a small API is the natural next step.

## Run it locally

```bash
cd docs
python -m http.server 8000      # then open http://localhost:8000
node engine.test.mjs            # logic checks
```

## What is tested

- **Logic checks** (`node docs/engine.test.mjs`): the taxonomy is well formed, extraction handles the tricky cases, job parsing, GitHub evidence, assessment shuffling and grading, scoring, gaps, roadmap, and the share link including hostile input.
- **In a real browser:** the full nine steps were run end to end, including reading a real PDF resume, fetching repositories from GitHub, completing a proof task with a real repository link, rejecting a link to a repository that does not exist, and opening a shared report.
- **Not tested:** printing to PDF, and screen readers.

## Limitations

- 35 skills, aimed at software, data and AI roles. Other fields are not covered.
- Three questions per skill is a quick check, not a thorough exam.
- Scanned PDFs have no text layer and cannot be read; paste the text instead.
- GitHub allows about 60 requests an hour per network without signing in.
- Learning roadmaps give steps and durations, not links to specific courses.
