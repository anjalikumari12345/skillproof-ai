// Usage: node docs/engine.test.mjs
import assert from "node:assert/strict";
import { SAMPLE_JOBS, SKILLS, SKILL_BY_ID } from "./skills.js";
import {
  buildAssessment, buildReport, buildRoadmap, decodeReport, encodeReport, extractSkills, findGaps, githubEvidence,
  gradeAssessment, isCorrect, levelOf, parseGithubUser, parseJob, scoreSkills,
} from "./engine.js";

const ids = (text) => [...extractSkills(text).keys()].sort();

// ---- the taxonomy is well formed ----
assert.ok(SKILLS.length >= 30);
assert.equal(new Set(SKILLS.map((s) => s.id)).size, SKILLS.length);
for (const s of SKILLS) {
  assert.equal(s.questions.length, 3, s.id);
  assert.equal(s.learn.length, 3, s.id);
  assert.ok(s.proof.length > 30 && s.weeks >= 1, s.id);
  for (const q of s.questions) {
    if (q.accept) assert.ok(q.accept.length >= 1, s.id);
    else {
      assert.equal(q.options.length, 4, `${s.id}: ${q.q}`);
      assert.equal(new Set(q.options).size, 4, `${s.id}: duplicate option`);
      assert.ok(q.answer >= 0 && q.answer < 4, s.id);
    }
    assert.ok(q.why, s.id);
  }
}

// ---- extraction ----
assert.deepEqual(ids("Built REST APIs in Python with FastAPI and Docker"), ["docker", "fastapi", "python", "rest"]);
assert.deepEqual(ids("JavaScript developer"), ["javascript"]);                    // not Java
assert.deepEqual(ids("Java and JavaScript"), ["java", "javascript"]);
assert.deepEqual(ids("MySQL and GitHub"), ["git", "sql"]);
assert.deepEqual(ids("We excel at teamwork"), []);                                // the verb is not the spreadsheet
assert.deepEqual(ids("Advanced Excel and Power BI"), ["dataviz"]);
assert.deepEqual(ids("C++ and C#"), []);
assert.deepEqual(ids("customer support agents handle calls"), []);                // human agents
assert.deepEqual(ids("built AI agents with tool calling and RAG"), ["agents", "rag"]);
assert.deepEqual(ids("LLM evaluation, rubric design and prompt engineering"), ["eval", "llm", "prompt"]);
assert.deepEqual(ids("OpenCV, MediaPipe, Scikit-learn, Pandas, NumPy"), ["cv", "numpy", "pandas", "sklearn"]);
assert.equal(extractSkills("python Python PYTHON").get("python"), 3);
assert.deepEqual(ids(""), []);

// ---- job parsing ----
const job = parseJob(SAMPLE_JOBS["AI Engineer"]);
assert.deepEqual(job.required, ["python", "git", "llm", "prompt", "rag", "agents", "eval", "fastapi", "rest", "docker", "testing"]);
assert.deepEqual(job.optional, ["react", "cloud", "cicd"]);
assert.deepEqual(parseJob("Must have: Python.\nAWS is a plus.\nSQL").required, ["python", "sql"]);
assert.deepEqual(parseJob("Must have: Python.\nAWS is a plus.\nSQL").optional, ["cloud"]);
assert.deepEqual(parseJob("Preferred\n- Python\nRequirements\n- Python\n- Docker"), { required: ["python", "docker"], optional: [] });
for (const [title, text] of Object.entries(SAMPLE_JOBS)) assert.ok(parseJob(text).required.length >= 4, title);

// ---- GitHub ----
assert.equal(parseGithubUser("https://github.com/octo-cat/"), "octo-cat");
assert.equal(parseGithubUser("@octocat"), "octocat");
assert.equal(parseGithubUser("https://github.com/a/b"), null);
assert.equal(parseGithubUser("not a user!"), null);
const repos = [
  { name: "ticket-api", html_url: "https://github.com/u/ticket-api", language: "Python", description: "FastAPI service with Docker", topics: ["nlp"], fork: false },
  { name: "portfolio", html_url: "https://github.com/u/portfolio", language: "HTML", description: null, topics: [], fork: false },
  { name: "forked-react-app", html_url: "https://github.com/u/forked", language: "JavaScript", description: "React", topics: ["react"], fork: true },
];
const gh = githubEvidence(repos);
assert.deepEqual([...gh.keys()].sort(), ["docker", "fastapi", "git", "htmlcss", "nlp", "python"]);      // the fork is ignored
assert.deepEqual(gh.get("python"), [{ name: "ticket-api", url: "https://github.com/u/ticket-api" }]);
assert.equal(githubEvidence([]).size, 0);

// ---- assessment ----
const questions = buildAssessment(["python", "numpy"], 7);
assert.equal(questions.length, 6);
assert.deepEqual(questions, buildAssessment(["python", "numpy"], 7));                         // same seed, same order
for (const q of questions.filter((x) => x.type === "choice")) {
  const original = SKILL_BY_ID[q.skill].questions[Number(q.key.split(":")[1])];
  assert.equal(q.options[q.answer], original.options[original.answer]);                       // shuffling keeps the right answer
}
const allRight = Object.fromEntries(questions.map((q) => [q.key, q.type === "choice" ? q.answer : q.key === "python:2" ? " 3 " : "(3,2)"]));
assert.deepEqual(gradeAssessment(questions, allRight), { python: { correct: 3, total: 3, answered: 3 }, numpy: { correct: 3, total: 3, answered: 3 } });
assert.deepEqual(gradeAssessment(questions, {}).python, { correct: 0, total: 3, answered: 0 });
assert.equal(isCorrect(questions.find((q) => q.key === "python:2"), "4"), false);
assert.equal(isCorrect(questions[0], ""), false);

// ---- scoring ----
assert.deepEqual([0, 39, 40, 69, 70, 100].map(levelOf), ["Gap", "Gap", "Developing", "Developing", "Strong", "Strong"]);
const base = { job: { required: ["python", "docker"], optional: ["react"] }, resume: "Python developer", certificates: "Docker certificate", github: gh };
let result = scoreSkills({ ...base, assessment: { python: { correct: 3, total: 3, answered: 3 }, docker: { correct: 1, total: 3, answered: 3 } } });
const row = (id) => result.rows.find((r) => r.id === id);
assert.equal(row("python").score, 15 + 15 + 60);                       // resume + GitHub + full marks
assert.equal(row("docker").score, 15 + 10 + 20);                       // GitHub + certificate + 1 of 3
assert.equal(row("react").score, 0);
assert.deepEqual([row("python").level, row("docker").level, row("react").level], ["Strong", "Developing", "Gap"]);
assert.equal(result.readiness, Math.round((90 + 45 + 0 * 0.5) / 2.5));  // nice-to-have counts half
assert.equal(row("docker").claimNotSupported, false);                  // Docker is not on the resume
result = scoreSkills({ ...base, assessment: { python: { correct: 0, total: 3, answered: 3 } } });
assert.equal(row("python").claimNotSupported, true);                   // on the resume, failed the assessment
result = scoreSkills({ ...base, assessment: { python: { correct: 3, total: 3, answered: 3 } }, proofs: { python: { done: true, url: "https://github.com/u/x" } } });
assert.equal(row("python").score, 100);                                // capped
result = scoreSkills({ job: { required: [], optional: [] }, resume: "Python" });
assert.equal(result.readiness, 0);
assert.deepEqual(result.otherSkills, ["Python"]);

// ---- gaps and roadmap ----
result = scoreSkills({ ...base, assessment: { python: { correct: 3, total: 3, answered: 3 }, docker: { correct: 1, total: 3, answered: 3 } } });
const gaps = findGaps(result.rows);
assert.deepEqual(gaps.map((g) => g.id), ["docker", "react"]);          // required first, then nice-to-have
assert.match(gaps[1].reason, /No evidence/);
const roadmap = buildRoadmap(gaps);
assert.deepEqual(roadmap.map((r) => [r.id, r.from, r.to]), [["docker", 1, 1], ["react", 2, 5]]);       // half time for a half-known skill
assert.equal(roadmap[1].steps.length, 3);

// ---- shareable report ----
const report = buildReport({ name: "A Student", role: "AI Engineer", date: "2026-12-03", result });
const back = decodeReport(encodeReport(report));
assert.equal(back.name, "A Student");
assert.equal(back.readiness, result.readiness);
assert.deepEqual(back.skills.map((s) => [s.name, s.score, s.required]), result.rows.map((r) => [r.name, r.score, r.required]));
assert.equal(back.skills[0].repos[0].url, "https://github.com/u/ticket-api");
assert.equal(decodeReport("not-a-report"), null);
assert.equal(decodeReport(encodeReport({ v: 2 })), null);
const hostile = decodeReport(encodeReport({ v: 1, readiness: 999, skills: [{ n: "X", s: -5, q: 1, r: [["bad", "javascript:alert(1)"]], f: "http://insecure.example" }] }));
assert.equal(hostile.readiness, 100);
assert.deepEqual([hostile.skills[0].score, hostile.skills[0].repos.length, hostile.skills[0].proof], [0, 0, null]);
assert.equal(decodeReport(encodeReport(buildReport({ name: "नमस्ते", role: "", date: "", result }))).name, "नमस्ते");

console.log("all checks passed");
