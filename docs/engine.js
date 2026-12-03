// SkillProof AI: the logic behind the workflow. No DOM here, so it runs in Node for tests.
import { SKILLS, SKILL_BY_ID } from "./skills.js";

// ---------- skill extraction ----------

const matchers = SKILLS.map((skill) => ({
  id: skill.id,
  patterns: skill.aliases.map((alias) => {
    const caseSensitive = alias.startsWith("CS:");
    const body = caseSensitive ? alias.slice(3) : alias;
    // letters, digits, + and # on either side would make it part of a longer word (C++, C#, mysql…)
    return new RegExp(`(?<![A-Za-z0-9+#])(?:${body})(?![A-Za-z0-9+#])`, caseSensitive ? "g" : "gi");
  }),
}));

/** Skills mentioned in a text: Map of skill id -> number of mentions. */
export function extractSkills(text) {
  const found = new Map();
  for (const { id, patterns } of matchers) {
    let count = 0;
    for (const p of patterns) count += (String(text).match(p) || []).length;
    if (count) found.set(id, count);
  }
  return found;
}

const OPTIONAL_HEADING = /^\W*(nice[- ]to[- ]have|good[- ]to[- ]have|preferred|bonus|plus|optional|desirable)\b/i;
const REQUIRED_HEADING = /^\W*(requirements?|required|must[- ]have|qualifications?|responsibilities|what you(?:'ll| will) do|skills)\b/i;

/**
 * Required and nice-to-have skills in a job description.
 * Lines under a heading such as "Nice to have" or "Preferred" are optional;
 * so is a single line that says so ("AWS is a plus").
 */
export function parseJob(text) {
  const required = new Set(), optional = new Set();
  let optionalMode = false;
  for (const line of String(text).split(/\r?\n/)) {
    if (OPTIONAL_HEADING.test(line)) optionalMode = true;
    else if (REQUIRED_HEADING.test(line)) optionalMode = false;
    const lineOptional = optionalMode || /\b(is a plus|a plus|nice to have|preferred|bonus|optional)\b/i.test(line);
    for (const id of extractSkills(line).keys()) (lineOptional ? optional : required).add(id);
  }
  for (const id of required) optional.delete(id);          // required anywhere wins
  const order = (set) => SKILLS.filter((s) => set.has(s.id)).map((s) => s.id);
  return { required: order(required), optional: order(optional) };
}

// ---------- GitHub evidence ----------

export function parseGithubUser(input) {
  const m = String(input).trim().match(/^(?:https?:\/\/)?(?:www\.)?github\.com\/([A-Za-z0-9-]+)\/?$|^@?([A-Za-z0-9-]+)$/);
  return m ? m[1] || m[2] : null;
}

/** Map of skill id -> repositories that show it. `repos` is the GitHub API's list for a user. */
export function githubEvidence(repos) {
  const evidence = new Map();
  const add = (id, repo) => {
    if (!evidence.has(id)) evidence.set(id, []);
    if (!evidence.get(id).some((r) => r.name === repo.name)) evidence.get(id).push({ name: repo.name, url: repo.html_url });
  };
  const own = (repos || []).filter((r) => !r.fork);
  for (const repo of own) {
    const text = [repo.name.replace(/[-_]/g, " "), repo.description || "", (repo.topics || []).join(" ").replace(/-/g, " ")].join(" . ");
    for (const id of extractSkills(text).keys()) add(id, repo);
    for (const skill of SKILLS) {
      const gh = skill.gh || {};
      if ((gh.languages || []).includes(repo.language)) add(skill.id, repo);
      if ((gh.topics || []).some((t) => (repo.topics || []).includes(t))) add(skill.id, repo);
    }
  }
  if (own.length) own.slice(0, 3).forEach((repo) => add("git", repo));     // having repositories is itself Git evidence
  return evidence;
}

// ---------- assessment ----------

function seeded(seed) {                     // small deterministic generator, so a session's order is stable
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Questions for the given skills. Multiple-choice options are shuffled; `answer` is the index after shuffling. */
export function buildAssessment(skillIds, seed = 1) {
  const rand = seeded(seed);
  const out = [];
  for (const id of skillIds) {
    SKILL_BY_ID[id].questions.forEach((q, n) => {
      if (q.accept) { out.push({ key: `${id}:${n}`, skill: id, q: q.q, type: "text", why: q.why }); return; }
      const order = q.options.map((_, i) => i);
      for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      out.push({ key: `${id}:${n}`, skill: id, q: q.q, type: "choice", options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer), why: q.why });
    });
  }
  return out;
}

const tidy = (s) => String(s ?? "").trim().toLowerCase().replace(/\s+/g, " ");

export function isCorrect(question, response) {
  if (response === undefined || response === null || response === "") return false;
  if (question.type === "choice") return Number(response) === question.answer;
  const [id, n] = question.key.split(":");
  return SKILL_BY_ID[id].questions[Number(n)].accept.some((a) => tidy(a) === tidy(response));
}

/** Per skill: { correct, total, answered }. */
export function gradeAssessment(questions, responses) {
  const result = {};
  for (const q of questions) {
    const r = (result[q.skill] ||= { correct: 0, total: 0, answered: 0 });
    r.total += 1;
    const response = responses[q.key];
    if (response !== undefined && response !== null && response !== "") r.answered += 1;
    if (isCorrect(q, response)) r.correct += 1;
  }
  return result;
}

// ---------- scoring ----------

export const POINTS = { resume: 15, github: 15, certificate: 10, assessment: 60, proof: 15 };
export const LEVELS = [{ min: 70, name: "Strong" }, { min: 40, name: "Developing" }, { min: 0, name: "Gap" }];
export const levelOf = (score) => LEVELS.find((l) => score >= l.min).name;

/**
 * Score every skill the job asks for, 0 to 100.
 *   evidence   resume mention 15, GitHub repository 15, certificate mention 10   (up to 40)
 *   assessment share of questions answered correctly x 60                        (up to 60)
 *   proof      a completed proof task adds 15, capped at 100
 */
export function scoreSkills({ job, resume, certificates, github, assessment, proofs }) {
  const inResume = extractSkills(resume || ""), inCerts = extractSkills(certificates || "");
  const rows = [...job.required.map((id) => [id, true]), ...job.optional.map((id) => [id, false])].map(([id, required]) => {
    const repos = github?.get(id) || [];
    const quiz = assessment?.[id];
    const proof = proofs?.[id];
    const parts = {
      resume: inResume.has(id) ? POINTS.resume : 0,
      github: repos.length ? POINTS.github : 0,
      certificate: inCerts.has(id) ? POINTS.certificate : 0,
      assessment: quiz && quiz.total ? Math.round((quiz.correct / quiz.total) * POINTS.assessment) : 0,
      proof: proof?.done ? POINTS.proof : 0,
    };
    const score = Math.min(100, Object.values(parts).reduce((a, b) => a + b, 0));
    return {
      id, name: SKILL_BY_ID[id].name, category: SKILL_BY_ID[id].cat, required, score, level: levelOf(score), parts,
      repos: repos.slice(0, 4), quiz: quiz || null, assessed: Boolean(quiz && quiz.answered), proof: proof?.done ? proof : null,
      // a skill listed on the resume that the assessment did not back up
      claimNotSupported: Boolean(inResume.has(id) && quiz && quiz.answered && quiz.correct / quiz.total < 0.5),
    };
  });
  // required skills count fully, nice-to-have skills count half
  const weight = (r) => (r.required ? 1 : 0.5);
  const total = rows.reduce((a, r) => a + weight(r), 0);
  const readiness = total ? Math.round(rows.reduce((a, r) => a + r.score * weight(r), 0) / total) : 0;
  const extra = [...inResume.keys()].filter((id) => !rows.some((r) => r.id === id)).map((id) => SKILL_BY_ID[id].name);
  return { rows, readiness, otherSkills: extra };
}

// ---------- gaps and roadmap ----------

/** Skills below "Strong", worst first, required before nice-to-have. */
export function findGaps(rows) {
  return rows.filter((r) => r.score < 70)
    .sort((a, b) => Number(b.required) - Number(a.required) || a.score - b.score)
    .map((r) => ({ ...r, reason: gapReason(r) }));
}

function gapReason(r) {
  if (r.claimNotSupported) return "Listed on your resume, but the assessment did not support it. Revise the fundamentals.";
  if (!r.parts.resume && !r.parts.github && !r.assessed) return "No evidence found and not assessed yet.";
  if (!r.assessed) return "Mentioned in your evidence, but not assessed yet. Take the assessment for this skill.";
  if (!r.parts.github) return "You know some of this, but there is no project that shows it.";
  return "Partly there. A proof task will strengthen it.";
}

/** A week-by-week plan for the gaps, required skills first. */
export function buildRoadmap(gaps) {
  let week = 1;
  return gaps.map((g) => {
    const skill = SKILL_BY_ID[g.id];
    // a skill that is half-way there needs less time
    const weeks = Math.max(1, Math.round(skill.weeks * (g.score >= 40 ? 0.5 : 1)));
    const item = { id: g.id, name: skill.name, required: g.required, from: week, to: week + weeks - 1, weeks, steps: skill.learn, proof: skill.proof };
    week += weeks;
    return item;
  });
}

// ---------- shareable report ----------

/** The data a shared report carries. It leaves out the resume and job description text. */
export function buildReport({ name, role, date, result }) {
  return {
    v: 1, name: String(name || "").slice(0, 80), role: String(role || "").slice(0, 80), date, readiness: result.readiness,
    skills: result.rows.map((r) => ({
      n: r.name, s: r.score, q: r.required ? 1 : 0, p: [r.parts.resume ? 1 : 0, r.parts.github ? 1 : 0, r.parts.certificate ? 1 : 0],
      a: r.quiz ? [r.quiz.correct, r.quiz.total] : null, r: r.repos.map((x) => [x.name, x.url]), f: r.proof ? r.proof.url : null,
    })),
  };
}

const b64 = {
  encode: (text) => btoa(String.fromCharCode(...new TextEncoder().encode(text))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""),
  decode: (data) => new TextDecoder().decode(Uint8Array.from(atob(data.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0))),
};

export const encodeReport = (report) => b64.encode(JSON.stringify(report));

/** Returns the report, or null if the data is not a valid report. */
export function decodeReport(data) {
  try {
    const r = JSON.parse(b64.decode(data));
    if (r.v !== 1 || !Array.isArray(r.skills) || typeof r.readiness !== "number") return null;
    const safeUrl = (u) => (typeof u === "string" && /^https:\/\/[^\s"'<>]+$/.test(u) ? u : null);
    return {
      name: String(r.name || ""), role: String(r.role || ""), date: String(r.date || ""), readiness: Math.max(0, Math.min(100, r.readiness)),
      skills: r.skills.slice(0, 60).map((s) => ({
        name: String(s.n), score: Math.max(0, Math.min(100, Number(s.s) || 0)), required: s.q === 1,
        resume: s.p?.[0] === 1, github: s.p?.[1] === 1, certificate: s.p?.[2] === 1,
        quiz: Array.isArray(s.a) ? { correct: Number(s.a[0]) || 0, total: Number(s.a[1]) || 0 } : null,
        repos: (s.r || []).slice(0, 4).map(([n, u]) => ({ name: String(n), url: safeUrl(u) })).filter((x) => x.url),
        proof: safeUrl(s.f),
      })),
    };
  } catch {
    return null;
  }
}
