#!/usr/bin/env node
// Render every apps/<slug>.json into consistent privacy + terms pages under
// <slug>/{privacy,terms}/index.html, plus a root index listing them. One host,
// stable URLs (jamalmulla.github.io/legal/<slug>/privacy/), shared templates
// so every app's legal docs look and read the same.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tpl = (name) => fs.readFileSync(path.join(root, "templates", name), "utf8");
const privacyTpl = tpl("privacy.html");
const termsTpl = tpl("terms.html");

const fill = (template, vars) =>
  template.replace(/\{\{(\w+)\}\}/g, (_, k) => {
    if (!(k in vars)) throw new Error(`missing template var: ${k}`);
    return vars[k];
  });

// Pipeline-wide defaults; a per-app config only overrides what differs. Keeps
// contact/developer/jurisdiction identical across every app's docs.
const DEFAULTS = {
  developer: "Jamal Mulla",
  contactEmail: "contact@jamalmulla.dev",
  jurisdiction: "England and Wales",
};

const apps = fs
  .readdirSync(path.join(root, "apps"))
  .filter((f) => f.endsWith(".json") && !f.startsWith("_"))
  .map((f) => ({
    ...DEFAULTS,
    ...JSON.parse(fs.readFileSync(path.join(root, "apps", f), "utf8")),
  }));

const rows = [];
for (const a of apps) {
  const vars = {
    APP_NAME: a.appName,
    DEVELOPER: a.developer,
    CONTACT_EMAIL: a.contactEmail,
    JURISDICTION: a.jurisdiction,
    UPDATED: a.updated,
    YEAR: a.updated.slice(0, 4),
    ROOT: "../../", // <slug>/<doc>/ back to site root
    FILES_STATEMENT: a.filesStatement,
    ANALYTICS_STATEMENT: a.analyticsStatement,
    PERMISSIONS_STATEMENT: a.permissionsStatement,
    CONTENT_STATEMENT: a.contentStatement,
    ACCURACY_STATEMENT: a.accuracyStatement,
  };
  for (const [doc, template] of [
    ["privacy", privacyTpl],
    ["terms", termsTpl],
  ]) {
    const dir = path.join(root, a.slug, doc);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), fill(template, vars));
  }
  rows.push(
    `<li><strong>${a.appName}</strong> — ` +
      `<a href="${a.slug}/privacy/">Privacy</a> &middot; ` +
      `<a href="${a.slug}/terms/">Terms</a></li>`,
  );
  console.log(`built ${a.slug}: privacy + terms`);
}

const index = `<!doctype html><html lang="en"><head><meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Legal</title><link rel="stylesheet" href="style.css" /></head>
<body><main><div class="card"><h1>Legal</h1>
<p class="updated">Privacy policies and terms of use for our apps.</p>
<ul>${rows.join("\n")}</ul></div></main></body></html>`;
fs.writeFileSync(path.join(root, "index.html"), index);
console.log("built index.html");
