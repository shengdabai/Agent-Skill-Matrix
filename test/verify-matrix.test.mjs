import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { verifyMatrix } from "../scripts/verify-matrix.mjs";

const REPO_ROOT = path.resolve(import.meta.dirname, "..");

async function makeTempSkillRepo(overrides = {}) {
  const dir = await mkdtemp(path.join(os.tmpdir(), "skill-matrix-test-"));
  const skillDir = path.join(dir, "products", "01-demo-skill");
  await mkdir(path.join(skillDir, "references"), { recursive: true });
  await mkdir(path.join(skillDir, "tests"), { recursive: true });
  await mkdir(path.join(dir, "docs"), { recursive: true });

  const files = {
    "README.md": "# Demo Matrix\n\nSee https://zturnsgo.com/services\n",
    "docs/COMMERCIAL-LAUNCH-KIT.md": "# Launch Kit\n\nService: https://zturnsgo.com/services\n",
    "products/01-demo-skill/SKILL.md": [
      "---",
      "name: demo-skill",
      "description: 把示例文本转成结构化清单。适用于整理清单、提取要点。不用于财务审计或法律意见。",
      "---",
      "",
      "# Demo Skill",
      "按需读取 references/guide.md。",
      "",
    ].join("\n"),
    "products/01-demo-skill/README.md": "# demo-skill\n\nVersion: v1.0.0\n",
    "products/01-demo-skill/PUBLISH-CHECKLIST.md": "# Checklist\n- [x] Ready\n",
    "products/01-demo-skill/references/guide.md": "# Guide\nClean reference.\n",
    "products/01-demo-skill/tests/test-cases.md": "# Cases\n1. Positive\n2. Negative\n",
    ...overrides,
  };

  for (const [rel, content] of Object.entries(files)) {
    const full = path.join(dir, rel);
    await mkdir(path.dirname(full), { recursive: true });
    if (content === null) continue;
    await writeFile(full, content, "utf8");
  }
  return dir;
}

test("real repository passes matrix verification", async () => {
  const result = await verifyMatrix(REPO_ROOT, { checkUrls: false });
  assert.equal(result.ok, true, `unexpected errors: ${result.errors.join("; ")}`);
  assert.equal(result.skillsChecked, 3);
  assert.ok(result.urlsChecked.includes("https://zturnsgo.com/services"));
});

test("rejects invalid frontmatter and directory slug mismatch", async () => {
  const dir = await makeTempSkillRepo({
    "products/01-demo-skill/SKILL.md": "---\nname: Wrong_Name\ndescription: short\n---\nBody\n",
  });
  try {
    const result = await verifyMatrix(dir);
    assert.equal(result.ok, false);
    assert.ok(result.errors.some((e) => /frontmatter.*name/i.test(e)));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("rejects broken relative references and missing packaging files", async () => {
  const dir = await makeTempSkillRepo({
    "products/01-demo-skill/SKILL.md":
      "---\nname: demo-skill\ndescription: 示例技能，用于整理结构，不用于法律意见。\n---\n请读 references/missing.md\n",
    "products/01-demo-skill/PUBLISH-CHECKLIST.md": null,
  });
  try {
    const result = await verifyMatrix(dir);
    assert.equal(result.ok, false);
    assert.ok(result.errors.some((e) => /references\/missing\.md/.test(e)));
    assert.ok(result.errors.some((e) => /PUBLISH-CHECKLIST\.md/.test(e)));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("rejects hardcoded secrets, PII, local paths, and piracy/NSFW redlines", async () => {
  const fakeKey = ["sk", "proj", "ABCDEF1234567890abcdef"].join("-");
  const fakePhone = ["138", "0013", "8000"].join("");
  const fakeLocal = ["/", "Users", "/alice/private"].join("");
  const dir = await makeTempSkillRepo({
    "products/01-demo-skill/references/guide.md": [
      `token=${fakeKey}`,
      `phone=${fakePhone}`,
      `path=${fakeLocal}`,
      "offers pirated cracked software and nsfw adult content",
    ].join("\n"),
  });
  try {
    const result = await verifyMatrix(dir);
    assert.equal(result.ok, false);
    assert.ok(result.errors.some((e) => /secret/i.test(e)));
    assert.ok(result.errors.some((e) => /pii/i.test(e)));
    assert.ok(result.errors.some((e) => /local path/i.test(e)));
    assert.ok(result.errors.some((e) => /redline/i.test(e)));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("rejects insecure http URLs and broken external links when checkUrls is enabled", async () => {
  const dir = await makeTempSkillRepo({
    "docs/COMMERCIAL-LAUNCH-KIT.md":
      "Good: [https://zturnsgo.com/services](https://zturnsgo.com/services)\nBroken: https://zturnsgo.com/does-not-exist\nInsecure: http://zturnsgo.com/services\n",
  });
  try {
    const mockFetch = async (url) => ({
      ok: url === "https://zturnsgo.com/services",
      status: url === "https://zturnsgo.com/services" ? 200 : 404,
    });
    const result = await verifyMatrix(dir, { checkUrls: true, fetchFn: mockFetch });
    assert.equal(result.ok, false);
    assert.ok(result.urlsChecked.includes("https://zturnsgo.com/services"));
    assert.ok(!result.urlsChecked.some((u) => u.includes("](")));
    assert.ok(result.errors.some((e) => /insecure http/i.test(e)));
    assert.ok(result.errors.some((e) => /404.*does-not-exist/i.test(e)));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
