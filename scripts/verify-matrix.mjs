#!/usr/bin/env node
import { access, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const REQUIRED_FILES = ["SKILL.md", "README.md", "PUBLISH-CHECKLIST.md", "tests/test-cases.md"];
const FORBIDDEN_NAMES = new Set([".DS_Store", ".omc"]);
const TEXT_EXTS = new Set([".md", ".txt", ".html", ".css", ".js", ".mjs", ".py", ".json", ".csv", ".yml", ".yaml"]);

const SECRET_RE = /(?:sk-[A-Za-z0-9_-]{16,}|gh[po]_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY|xox[baprs]-[A-Za-z0-9-]{10,}|AIza[0-9A-Za-z_-]{35})/;
const PII_RE = /(?:(?<!\d)1[3-9]\d{9}(?!\d)|(?<!\d)\d{17}[\dXx](?!\d)|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/;
const LOCAL_PATH_RE = /(?:\/(?:Users|home)\/[A-Za-z0-9._-]+|[A-Z]:\\Users\\[A-Za-z0-9._-]+)/;
const REDLINE_RE = /(?:\b(?:pirated|warez|keygen|cracked software|nsfw|pornography|onlyfans leak|hentai|deepfake nude)\b|盗版软件|破解版下载|成人色情|黄赌毒|色情视频|换脸裸照)/i;
const URL_RE = /https?:\/\/[^\s)\]"'<>`。，）】]+/g;
const REF_PATH_RE = /\b((?:references|scripts|sample|tests)\/[A-Za-z0-9._-]+\.[A-Za-z0-9]+)\b/g;

async function exists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function walkFiles(dir, out = []) {
  if (!(await exists(dir))) return out;
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules" || entry.name === "__pycache__") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walkFiles(full, out);
    else out.push(full);
  }
  return out;
}

function parseFrontmatter(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) return { error: "missing YAML frontmatter block" };
  if (match[1].includes("\t")) return { error: "frontmatter contains tab characters" };
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kv) return { error: `invalid frontmatter line: ${line}` };
    data[kv[1]] = kv[2].trim().replace(/^["']|["']$/g, "");
  }
  return { data, body: text.slice(match[0].length) };
}

function isForbiddenFile(name) {
  return FORBIDDEN_NAMES.has(name) || /^\.env|\.(?:key|pem|state\.json)$|-todo\.md$/.test(name);
}

async function checkExternalUrl(url, fetchFn) {
  const run = async (method) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      return await fetchFn(url, { method, redirect: "follow", signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
  };
  let res = await run("HEAD");
  if (!res.ok && [403, 405, 501].includes(res.status)) res = await run("GET");
  return res;
}

export async function verifyMatrix(rootDir, { checkUrls = false, fetchFn = globalThis.fetch } = {}) {
  const errors = [];
  const urls = new Set();
  const productsDir = path.join(rootDir, "products");
  const skillEntries = (await exists(productsDir))
    ? (await readdir(productsDir, { withFileTypes: true })).filter((d) => d.isDirectory()).sort((a, b) => a.name.localeCompare(b.name))
    : [];

  if (skillEntries.length === 0) errors.push("products/: no skill directories found");

  for (const entry of skillEntries) {
    const skillDir = path.join(productsDir, entry.name);
    const expectedSlug = entry.name.replace(/^\d+-/, "");
    for (const reqFile of REQUIRED_FILES) {
      if (!(await exists(path.join(skillDir, reqFile)))) {
        errors.push(`${entry.name}: missing required packaging file ${reqFile}`);
      }
    }
    const refsDir = path.join(skillDir, "references");
    const refEntries = (await exists(refsDir)) ? (await readdir(refsDir)).filter((f) => !f.startsWith(".")) : [];
    if (refEntries.length === 0) errors.push(`${entry.name}: references/ directory is missing or empty`);

    const skillMdPath = path.join(skillDir, "SKILL.md");
    if (await exists(skillMdPath)) {
      const skillText = await readFile(skillMdPath, "utf8");
      const fm = parseFrontmatter(skillText);
      if (fm.error) errors.push(`${entry.name}/SKILL.md: ${fm.error}`);
      else {
        const { name = "", description = "" } = fm.data;
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name) || name !== expectedSlug) {
          errors.push(`${entry.name}/SKILL.md: invalid frontmatter name "${name}" (expected "${expectedSlug}")`);
        }
        if (description.length < 20 || description.length > 240) {
          errors.push(`${entry.name}/SKILL.md: frontmatter description length ${description.length} out of range 20..240`);
        }
        const bodyLines = fm.body.split(/\r?\n/).length;
        if (bodyLines > 500) errors.push(`${entry.name}/SKILL.md: body has ${bodyLines} lines (max 500)`);
      }
      for (const m of skillText.matchAll(REF_PATH_RE)) {
        if (!(await exists(path.join(skillDir, m[1])))) errors.push(`${entry.name}/SKILL.md: broken relative reference ${m[1]}`);
      }
    }
  }

  const scanTargets = [
    ...(await walkFiles(productsDir)),
    ...(await walkFiles(path.join(rootDir, "docs"))),
    ...((await exists(path.join(rootDir, "README.md"))) ? [path.join(rootDir, "README.md")] : []),
  ];

  for (const filePath of scanTargets) {
    const rel = path.relative(rootDir, filePath);
    const base = path.basename(filePath);
    if (isForbiddenFile(base)) errors.push(`${rel}: forbidden internal/secret file in package`);
    if (!TEXT_EXTS.has(path.extname(filePath).toLowerCase())) continue;
    const text = await readFile(filePath, "utf8");
    if (SECRET_RE.test(text)) errors.push(`${rel}: potential hardcoded secret detected`);
    if (PII_RE.test(text)) errors.push(`${rel}: potential PII detected`);
    if (LOCAL_PATH_RE.test(text)) errors.push(`${rel}: hardcoded local path detected`);
    if (REDLINE_RE.test(text)) errors.push(`${rel}: piracy/NSFW redline content detected`);

    for (const raw of text.match(URL_RE) ?? []) {
      const cleaned = raw.replace(/[.,;:!?)\]]+$/, "");
      let parsed;
      try { parsed = new URL(cleaned); } catch { errors.push(`${rel}: malformed external URL ${cleaned}`); continue; }
      if (parsed.protocol !== "https:") { errors.push(`${rel}: insecure http URL not allowed (${cleaned})`); continue; }
      urls.add(cleaned);
    }
  }

  const urlsChecked = [...urls].sort();
  if (checkUrls) {
    for (const url of urlsChecked) {
      try {
        const res = await checkExternalUrl(url, fetchFn);
        if (!res.ok) errors.push(`external URL check failed (${res.status}): ${url}`);
      } catch (err) {
        errors.push(`external URL unreachable (${err.message}): ${url}`);
      }
    }
  }

  return { ok: errors.length === 0, skillsChecked: skillEntries.length, filesScanned: scanTargets.length, urlsChecked, errors };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const checkUrls = process.argv.includes("--check-urls");
  const rootDir = path.resolve(import.meta.dirname, "..");
  const result = await verifyMatrix(rootDir, { checkUrls });
  if (result.ok) {
    console.log(
      `PASS: verified ${result.skillsChecked} skills, ${result.filesScanned} files, ${result.urlsChecked.length} HTTPS URL(s)` +
        (checkUrls ? " (live HTTP verified)." : " (syntax/policy verified)."),
    );
  } else {
    for (const err of result.errors) console.error(`FAIL: ${err}`);
    process.exitCode = 1;
  }
}
