#!/usr/bin/env node
/**
 * Deterministic generator for https://aipaywalls.github.io
 * Reads _src/snapshot.json (exported from aipaywalls.com/api/catalog.json & tools.json)
 * and writes index.html, README.md, llms.txt, robots.txt, sitemap.xml, logo.svg, and .nojekyll.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(readFileSync(join(ROOT, "_src", "snapshot.json"), "utf8"));
const UTM = "?utm_source=github_pages&utm_medium=referral&utm_campaign=aipaywalls_hub";

const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const PATTERN_META = {
  "feature-checklist": { group: "trust", tag: "Value Clarity", why: "3-5 outcome-focused bullets scanning in under 2 seconds before the plan selector." },
  "plan-comparison": { group: "pricing", tag: "Tier Anchoring", why: "Side-by-side or stacked 2-3 tier cards steering price-sensitive vs power subscribers." },
  "annual-savings": { group: "pricing", tag: "LTV Lift", why: "Per-month equivalent math + savings badge shifting buyers from monthly churn to annual LTV." },
  "free-trial": { group: "pricing", tag: "Zero-Risk Entry", why: "3-day or 7-day trial framing with explicit $0-due-today microcopy above the OS sheet." },
  "social-proof": { group: "trust", tag: "Trust Signal", why: "App Store rating badges, user counts, and short review quotes disarming purchase hesitation." },
  "weekly-subscription": { group: "pricing", tag: "AI / Utility Fit", why: "Low-commitment weekly access popular across high-compute AI assistants and photo/video tools." },
  "upsell-winback": { group: "funnels", tag: "Expansion & Save", why: "Discounted save offers, annual upgrade prompts, and lapsed-subscriber win-back walls." },
  "onboarding-primer": { group: "funnels", tag: "Activation Flow", why: "Goal-setting primers warming up intent right before presenting the first-session paywall." },
  "multi-screen-funnel": { group: "funnels", tag: "Multi-Step Flow", why: "2-5 step interactive quiz -> personalized plan recommendation -> tailored checkout screen." },
  "trial-reminder": { group: "trust", tag: "Anti-Churn Trust", why: "3-step Today / Reminder / Billing Day timeline proven to lift trial start rates and cut refunds." },
  "sign-in-auth": { group: "funnels", tag: "Identity + Sync", why: "Account creation & cross-device entitlement sync gates paired cleanly with paid tiers." },
  "hard-gate": { group: "funnels", tag: "High-COGS AI Gate", why: "Non-dismissible or quota-exhausted paywalls protecting expensive LLM/GPU inference endpoints." },
};

const CLUSTER_LABELS = {
  "vibe-builders": "Vibe Builder",
  "coding-agents": "Coding Agent / IDE",
  "chat-assistants": "AI Copilot",
};

const FAQS = [
  {
    q: "What is AIPaywalls (aipaywalls.com) and how does it relate to this GitHub Pages hub?",
    a: `aipaywalls.github.io is the open-source developer & designer cheat-sheet indexing ${data.stats.patternCount} mobile/web paywall conversion patterns, ${data.tools.length} AI & vibe-coding prompt guides, and ${data.stats.categoryCount} app verticals. All ${data.stats.totalTemplates} live interactive native templates and the free App-Store-URL AI Paywall Generator run at https://aipaywalls.com.`,
  },
  {
    q: "Are the 427 templates static PNG screenshots or live editable native components?",
    a: `Unlike static screenshot galleries, every entry on aipaywalls.com is a live structured paywall or multi-screen funnel definition (${data.stats.wallAndFunnelCount} full walls/funnels + ${data.stats.componentBlockCount} modular UI blocks) with extracted copy transcripts, light/dark preview, and one-click import into BillDog Studio for SwiftUI, Jetpack Compose, React Native, Expo, Flutter, Capacitor, and Web.`,
  },
  {
    q: "How do AI coding agents (Cursor, Claude Code, Antigravity, Codex, Lovable) read AIPaywalls?",
    a: "Every route on aipaywalls.com exposes a clean .md Markdown mirror (or content negotiation via Accept: text/markdown), categorized /llms.txt and /llms-full.txt indexes, /api/catalog.json, /api/tools.json, and MCP server discovery pointing to https://docs.billdog.io/mcp and https://api.billdog.io/mcp.",
  },
  {
    q: "How do aipaywalls.com/tools/{tool} and billdog.io/ai/{tool} differ?",
    a: "aipaywalls.com/tools/{tool} covers paywall UI design, layout mechanics, copy teardowns, and visual templates for each AI builder, whereas billdog.io/ai/{tool} covers full-stack SDK & 65-tool OAuth 2.1 MCP integration across subscriptions, ClickHouse product analytics, session replay, feature flags, A/B experiments, and surveys.",
  },
];

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": "https://aipaywalls.com/#organization",
    name: "AIPaywalls by BillDog",
    url: "https://aipaywalls.com",
    logo: "https://aipaywalls.github.io/logo.svg",
    sameAs: [
      "https://aipaywalls.com",
      "https://github.com/aipaywalls",
      "https://aipaywalls.github.io",
      "https://github.com/billdogai",
    ],
    parentOrganization: {
      "@type": "Organization",
      name: "BillDog",
      url: "https://billdog.io",
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": "https://aipaywalls.github.io/#website",
    name: "AIPaywalls UX & Vibe-Coding Playbook",
    url: "https://aipaywalls.github.io/",
    publisher: { "@id": "https://aipaywalls.com/#organization" },
    inLanguage: "en",
  },
  {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Mobile & AI App Paywall UX Patterns and Vibe-Coding Guides",
    numberOfItems: data.patterns.length + data.tools.length,
    itemListElement: [
      ...data.patterns.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: `${p.name} Paywall Pattern (${p.count} templates)`,
        url: p.url,
      })),
      ...data.tools.map((t, i) => ({
        "@type": "ListItem",
        position: data.patterns.length + i + 1,
        name: `${t.name} Paywall Design & Prompt Guide`,
        url: t.aipaywallsUrl,
      })),
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  },
];

const patternCards = data.patterns
  .sort((a, b) => b.count - a.count)
  .map((p) => {
    const m = PATTERN_META[p.slug] || { group: "pricing", tag: "UX Pattern", why: p.summary };
    return `      <a class="card" href="${esc(p.url + UTM)}" data-group="${esc(m.group)}">
        <div class="card-top"><span class="tag">${esc(m.tag)}</span><span class="plat">${p.count} templates</span></div>
        <h3>${esc(p.name)}</h3>
        <p>${esc(m.why)}</p>
        <div class="card-foot"><span>/patterns/${esc(p.slug)}</span><span class="go">Inspect pattern →</span></div>
      </a>`;
  })
  .join("\n");

const toolCards = data.tools
  .map((t) => {
    const cl = CLUSTER_LABELS[t.cluster] || t.cluster;
    return `      <article class="card tool-card" data-cluster="${esc(t.cluster)}">
        <div class="card-top"><span class="tag">${esc(cl)}</span><span class="plat">aipaywalls.com${esc(t.vanity)}</span></div>
        <h3><a href="${esc(t.aipaywallsUrl + UTM)}">${esc(t.name)}</a></h3>
        <p>${esc(t.seoDescription)}</p>
        <div class="card-links">
          <a class="pill-link primary" href="${esc(t.aipaywallsUrl + UTM)}">Paywall UI &amp; Prompts →</a>
          <a class="pill-link" href="${esc(t.billdogUrl + UTM)}">SDK &amp; MCP Stack →</a>
        </div>
      </article>`;
  })
  .join("\n");

const categoryPills = data.categories
  .sort((a, b) => b.count - a.count)
  .map(
    (c) =>
      `      <a class="cat" href="${esc(c.url + UTM)}"><span class="cat-name">${esc(c.name)}</span><span class="cat-count">${c.count}</span></a>`,
  )
  .join("\n");

const SNIPPETS = [
  {
    id: "cursor",
    label: "Cursor & Windsurf",
    bar: ".cursor/mcp.json + Prompt — Clone a verified native paywall template",
    code: `{
  "mcpServers": {
    "billdog": { "url": "https://api.billdog.io/mcp" },
    "billdog-docs": { "url": "https://docs.billdog.io/mcp" }
  }
}

# Prompt in Cursor Agent Mode (for Windsurf use "serverUrl" instead of "url"):
Read https://aipaywalls.com/tools/cursor.md and list matching trial-reminder templates via list_templates on @billdog. Instantiate an inactive draft with create_paywall_from_template, bind our live offering, and wire BillDog placement presentation using our bd_public_test_... env key.`,
  },
  {
    id: "cli",
    label: "Claude Code & Antigravity",
    bar: "Official BillDog Plugin (MCP Server + 5 Skills + Safety Guardrails)",
    code: `# Google Antigravity (agy):
agy plugin install https://github.com/billdogai/billdog-mcp

# Anthropic Claude Code:
/plugin marketplace add billdogai/billdog-mcp
/plugin install billdog@billdog

# Prompt:
Compare 3 high-converting AI assistant paywall specs from https://aipaywalls.com/categories/ai-apps.md, compile a draft paywall via design_paywall, and return a preview_paywall link before publishing.`,
  },
  {
    id: "vibe",
    label: "Lovable, Bolt.new & v0",
    bar: "Vibe-Coding Prompt — Replace 5 fragile vendor keys with 1 @billdog.io/web key",
    code: `Read https://aipaywalls.com/patterns/trial-reminder.md for paywall hierarchy and https://billdog.io/docs/web.md for SDK wiring:
1. Install @billdog.io/web and configure BillDog.configure({ apiKey }) once at startup using VITE_BILLDOG_PUBLIC_KEY (bd_public_test_... only; never bundle secret keys).
2. Present our remote "onboarding_paywall" placement via BillDog.register("onboarding_paywall") or render live packages from BillDog.getCurrentOffering().
3. Sync user identity with BillDog.logIn(user.id) + BillDog.reloadFeatureFlags() so billing, ClickHouse analytics, and feature flags share one profile.`,
  },
  {
    id: "feeds",
    label: "JSON, Markdown & LLMs.txt",
    bar: "Zero-Auth Machine-Readable Feeds for Custom Agents & RAG Pipelines",
    code: `# Structured JSON catalogs (CORS-enabled, application/json; charset=utf-8):
curl -s https://aipaywalls.com/api/catalog.json | jq '.stats'
curl -s https://aipaywalls.com/api/tools.json   | jq '.tools[].slug'
curl -s https://billdog.io/api/ai-platforms.json | jq '.platforms[].canonicalPath'

# Clean Markdown mirrors & llms.txt indexes (or send Accept: text/markdown on any URL):
curl -s https://aipaywalls.com/llms.txt
curl -s -H "Accept: text/markdown" https://aipaywalls.com/patterns/trial-reminder`,
  },
];

const tabButtons = SNIPPETS.map(
  (s, i) =>
    `<button type="button" role="tab" aria-selected="${i === 0}" aria-controls="panel-${s.id}" id="tab-${s.id}" data-tab="${s.id}">${esc(s.label)}</button>`,
).join("");

const tabPanels = SNIPPETS.map(
  (s, i) => `      <div class="code" id="panel-${s.id}" role="tabpanel" aria-labelledby="tab-${s.id}"${i === 0 ? "" : " hidden"}>
        <div class="code-bar"><span>${esc(s.bar)}</span><button type="button" class="copy" aria-label="Copy ${esc(s.label)} snippet">Copy</button></div>
        <pre><code>${esc(s.code)}</code></pre>
      </div>`,
).join("\n");

const faqHtml = FAQS.map(
  (f) => `      <details class="faq">
        <summary>${esc(f.q)}</summary>
        <p>${esc(f.a)}</p>
      </details>`,
).join("\n");

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>AIPaywalls UX Playbook — 12 Paywall Patterns, 16 AI Prompts &amp; 427 Templates</title>
<meta name="description" content="Open-source paywall UX cheat-sheet by BillDog: 12 mobile &amp; web conversion patterns, 16 AI &amp; vibe-coding prompt playbooks, JSON/llms.txt feeds, and 427 live native templates.">
<link rel="canonical" href="https://aipaywalls.github.io/">
<link rel="alternate" type="text/markdown" href="https://aipaywalls.github.io/llms.txt">
<meta property="og:type" content="website">
<meta property="og:site_name" content="AIPaywalls by BillDog">
<meta property="og:title" content="AIPaywalls UX Playbook — Conversion Patterns &amp; AI Coding Prompts">
<meta property="og:description" content="12 mobile &amp; web subscription paywall UX patterns, 16 vibe-coding &amp; MCP prompt recipes, and 427 live editable native templates.">
<meta property="og:url" content="https://aipaywalls.github.io/">
<meta property="og:image" content="https://aipaywalls.com/og/home.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="AIPaywalls UX Playbook — Conversion Patterns &amp; AI Coding Prompts">
<meta name="twitter:description" content="12 subscription paywall UX patterns, 16 vibe-coding &amp; MCP prompt recipes, and 427 live native templates.">
<meta name="twitter:image" content="https://aipaywalls.com/og/home.png">
<link rel="icon" href="logo.svg" type="image/svg+xml">
<meta name="color-scheme" content="light dark">
${jsonLd.map((b) => `<script type="application/ld+json">${JSON.stringify(b)}</script>`).join("\n")}
<style>
  :root {
    --bg: #ffffff; --fg: #0f172a; --muted: #475569; --line: #e2e8f0; --card: #ffffff;
    --soft: #f8fafc; --primary: #4f46e5; --primary-ink: #4338ca; --primary-soft: #eef2ff;
    --accent: #0ea5e9; --code-bg: #0f172a; --code-fg: #e2e8f0;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --bg: #090d16; --fg: #f8fafc; --muted: #94a3b8; --line: #1e293b; --card: #0f172a;
      --soft: #111827; --primary: #818cf8; --primary-ink: #a5b4fc; --primary-soft: #1e1b4b;
      --accent: #38bdf8; --code-bg: #020617; --code-fg: #e2e8f0;
    }
  }
  * { box-sizing: border-box; }
  html { scroll-behavior: smooth; }
  body { margin: 0; background: var(--bg); color: var(--fg); font: 16px/1.6 ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; -webkit-font-smoothing: antialiased; }
  a { color: var(--primary-ink); text-decoration: none; }
  a:hover { text-decoration: underline; }
  .wrap { max-width: 1140px; margin: 0 auto; padding: 0 16px; }
  header.top { position: sticky; top: 0; z-index: 20; background: color-mix(in srgb, var(--bg) 88%, transparent); backdrop-filter: blur(10px); border-bottom: 1px solid var(--line); }
  .nav { display: flex; align-items: center; justify-content: space-between; min-height: 60px; gap: 12px; flex-wrap: wrap; padding: 8px 0; }
  .brand { display: inline-flex; align-items: center; gap: 10px; font-weight: 800; color: var(--fg); font-size: 17px; letter-spacing: -0.02em; }
  .brand img { width: 28px; height: 28px; }
  .brand-sub { font-weight: 500; font-size: 12px; color: var(--muted); border-left: 1px solid var(--line); padding-left: 8px; }
  .nav-links { display: flex; gap: 16px; font-size: 14px; align-items: center; flex-wrap: wrap; }
  .nav-links a { color: var(--muted); font-weight: 500; }
  .nav-links a:hover { color: var(--fg); text-decoration: none; }
  .btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; border-radius: 10px; padding: 10px 16px; font-weight: 600; font-size: 14px; border: 1px solid transparent; cursor: pointer; }
  .btn:hover { text-decoration: none; }
  .btn-primary { background: var(--primary); color: #fff; }
  @media (prefers-color-scheme: dark) { .btn-primary { color: #090d16; } }
  .btn-primary:hover { filter: brightness(1.06); }
  .btn-ghost { border-color: var(--line); color: var(--fg); background: var(--card); }
  .btn-ghost:hover { border-color: var(--primary); }
  .hero { text-align: center; padding: 64px 0 36px; position: relative; overflow: hidden; }
  .hero::before { content: ""; position: absolute; inset: -40px 0 auto; height: 340px; background: radial-gradient(620px 240px at 50% 25%, color-mix(in srgb, var(--primary) 16%, transparent), transparent 72%); z-index: -1; }
  .eyebrow { display: inline-block; font: 600 12px/1.3 ui-monospace, SFMono-Regular, Menlo, monospace; letter-spacing: .06em; text-transform: uppercase; color: var(--primary-ink); background: var(--primary-soft); border: 1px solid color-mix(in srgb, var(--primary) 32%, transparent); padding: 7px 14px; border-radius: 999px; }
  h1 { font-size: clamp(32px, 5.4vw, 54px); line-height: 1.08; letter-spacing: -0.03em; margin: 18px auto 16px; max-width: 860px; }
  .lead { color: var(--muted); font-size: clamp(16px, 2vw, 19px); max-width: 760px; margin: 0 auto 26px; }
  .ctas { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
  .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; max-width: 880px; margin: 32px auto 0; }
  .stat { border: 1px solid var(--line); background: var(--card); border-radius: 14px; padding: 14px 12px; }
  .stat strong { display: block; font-size: 24px; letter-spacing: -0.02em; color: var(--fg); }
  .stat span { font-size: 12px; color: var(--muted); }
  section { padding: 40px 0; border-top: 1px solid color-mix(in srgb, var(--line) 60%, transparent); }
  h2 { font-size: clamp(24px, 3.2vw, 30px); letter-spacing: -0.02em; margin: 0 0 8px; }
  .sub { color: var(--muted); margin: 0 0 22px; font-size: 15px; }
  .chips { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 24px; }
  .chip { border: 1px solid var(--line); background: var(--card); color: var(--fg); border-radius: 999px; padding: 6px 14px; font: inherit; font-size: 13px; font-weight: 500; cursor: pointer; }
  .chip.on { background: var(--primary); border-color: var(--primary); color: #fff; }
  @media (prefers-color-scheme: dark) { .chip.on { color: #090d16; font-weight: 600; } }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 16px; }
  .card { display: flex; flex-direction: column; background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 18px; color: var(--fg); transition: border-color .15s, transform .15s; min-width: 0; }
  a.card:hover, article.card:hover { text-decoration: none; border-color: color-mix(in srgb, var(--primary) 50%, var(--line)); transform: translateY(-2px); }
  .card[hidden] { display: none; }
  .card-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 12px; margin-bottom: 10px; flex-wrap: wrap; }
  .tag { color: var(--primary-ink); font-weight: 600; background: var(--primary-soft); padding: 2px 8px; border-radius: 999px; }
  .plat { color: var(--muted); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11px; }
  .card h3 { font-size: 17px; line-height: 1.3; margin: 0 0 8px; }
  .card h3 a { color: var(--fg); }
  .card h3 a:hover { color: var(--primary-ink); text-decoration: none; }
  .card p { color: var(--muted); font-size: 13.5px; margin: 0 0 14px; flex: 1; }
  .card-foot { display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 12.5px; color: var(--muted); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
  .go { color: var(--primary-ink); font-weight: 600; font-family: ui-sans-serif, system-ui, sans-serif; }
  .card-links { display: flex; flex-wrap: wrap; gap: 8px; padding-top: 10px; border-top: 1px solid var(--line); }
  .pill-link { font-size: 12px; font-weight: 600; padding: 5px 10px; border-radius: 8px; border: 1px solid var(--line); color: var(--fg); background: var(--soft); }
  .pill-link.primary { border-color: color-mix(in srgb, var(--primary) 40%, var(--line)); color: var(--primary-ink); background: var(--primary-soft); }
  .pill-link:hover { text-decoration: none; border-color: var(--primary); }
  .tabs { display: flex; gap: 4px; flex-wrap: wrap; border-bottom: 1px solid var(--line); margin-bottom: 14px; }
  .tabs button { background: none; border: 0; border-bottom: 2px solid transparent; padding: 10px 12px; font: inherit; font-size: 13.5px; color: var(--muted); cursor: pointer; }
  .tabs button[aria-selected="true"] { color: var(--fg); border-bottom-color: var(--primary); font-weight: 600; }
  .code { border-radius: 14px; overflow: hidden; border: 1px solid var(--line); }
  .code-bar { display: flex; justify-content: space-between; align-items: center; gap: 10px; background: var(--soft); padding: 9px 14px; font-size: 12px; color: var(--muted); }
  .copy { font: inherit; font-size: 12px; font-weight: 600; background: var(--card); border: 1px solid var(--line); border-radius: 6px; padding: 4px 10px; color: var(--fg); cursor: pointer; shrink: 0; }
  pre { margin: 0; background: var(--code-bg); color: var(--code-fg); padding: 16px; overflow-x: auto; font: 12.5px/1.6 ui-monospace, SFMono-Regular, Menlo, monospace; white-space: pre-wrap; word-break: break-word; }
  .cats { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 10px; }
  .cat { display: flex; justify-content: space-between; align-items: center; gap: 8px; border: 1px solid var(--line); border-radius: 10px; padding: 10px 13px; background: var(--card); color: var(--fg); font-size: 13.5px; font-weight: 500; }
  .cat:hover { text-decoration: none; border-color: var(--primary); }
  .cat-count { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; color: var(--muted); background: var(--soft); padding: 2px 7px; border-radius: 999px; }
  .repos { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 12px; }
  .repo { display: flex; flex-direction: column; gap: 4px; border: 1px solid var(--line); border-radius: 12px; padding: 15px 16px; color: var(--muted); font-size: 13.5px; background: var(--card); }
  .repo:hover { text-decoration: none; border-color: var(--primary); }
  .repo-name { color: var(--fg); font-weight: 600; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 13.5px; }
  .faqs { display: grid; gap: 10px; max-width: 860px; }
  details.faq { border: 1px solid var(--line); border-radius: 12px; background: var(--card); padding: 14px 16px; }
  details.faq summary { cursor: pointer; font-weight: 600; font-size: 15px; color: var(--fg); }
  details.faq p { margin: 10px 0 0; color: var(--muted); font-size: 14px; }
  footer { border-top: 1px solid var(--line); margin-top: 32px; padding: 28px 0 44px; color: var(--muted); font-size: 13px; }
  .foot-row { display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; margin-bottom: 10px; }
  .disclaimer { font-size: 12px; color: var(--muted); margin: 0; }
  @media (max-width: 640px) {
    .hide-sm { display: none; }
    .hero { padding-top: 42px; }
    .grid, .repos, .cats { grid-template-columns: 1fr; }
  }
</style>
</head>
<body>
<header class="top">
  <div class="wrap nav">
    <a class="brand" href="https://aipaywalls.com/${UTM}">
      <img src="logo.svg" alt="" width="28" height="28">
      <span>AIPaywalls</span>
      <span class="brand-sub">by BillDog</span>
    </a>
    <nav class="nav-links" aria-label="Main">
      <a href="#patterns">12 UX Patterns</a>
      <a href="#ai-tools">16 AI Tools</a>
      <a class="hide-sm" href="#prompts">Agent Prompts</a>
      <a class="hide-sm" href="#categories">25 Categories</a>
      <a href="https://aipaywalls.com/generator${UTM}">Free AI Generator →</a>
    </nav>
  </div>
</header>

<main>
  <div class="wrap">
    <div class="hero">
      <span class="eyebrow">Open Paywall UX &amp; Vibe-Coding Reference · Updated <time datetime="${esc(data.generatedAt)}">${esc(data.generatedAt)}</time></span>
      <h1>Mobile &amp; AI App Paywall UX Playbook</h1>
      <p class="lead">An open developer &amp; designer cheat-sheet indexing <strong>${data.stats.patternCount} proven subscription conversion patterns</strong>, <strong>${data.tools.length} AI coding &amp; vibe-builder workflows</strong>, and <strong>${data.stats.totalTemplates} live interactive native templates</strong> (SwiftUI, Jetpack Compose, Expo, Flutter &amp; Web).</p>
      <div class="ctas">
        <a class="btn btn-primary" href="https://aipaywalls.com/templates${UTM}">Explore All ${data.stats.totalTemplates} Live Templates →</a>
        <a class="btn btn-ghost" href="https://aipaywalls.com/generator${UTM}">Generate from App Store URL</a>
        <a class="btn btn-ghost" href="https://billdog.io/ai${UTM}">1-SDK &amp; 65-Tool MCP Stack</a>
      </div>
      <div class="stats" aria-label="Catalog statistics">
        <div class="stat"><strong>${data.stats.totalTemplates}</strong><span>Editable Native Templates</span></div>
        <div class="stat"><strong>${data.stats.patternCount}</strong><span>Conversion UX Mechanics</span></div>
        <div class="stat"><strong>${data.tools.length}</strong><span>AI &amp; Vibe-Coding Guides</span></div>
        <div class="stat"><strong>${data.stats.categoryCount}</strong><span>App Store Verticals</span></div>
      </div>
    </div>

    <section id="patterns" aria-labelledby="patterns-h">
      <h2 id="patterns-h">1. Subscription Paywall Conversion Patterns (${data.stats.patternCount})</h2>
      <p class="sub">Every pattern links directly to live interactive mobile/web previews, extracted microcopy transcripts, and clean <code>.md</code> agent specs on <strong>aipaywalls.com</strong>.</p>
      <div class="chips" role="group" aria-label="Filter patterns">
        <button type="button" class="chip on" data-pfilter="all" aria-pressed="true">All (${data.patterns.length})</button>
        <button type="button" class="chip" data-pfilter="pricing" aria-pressed="false">Trial &amp; Pricing</button>
        <button type="button" class="chip" data-pfilter="trust" aria-pressed="false">Trust &amp; Value Proof</button>
        <button type="button" class="chip" data-pfilter="funnels" aria-pressed="false">Funnels, Onboarding &amp; Gates</button>
      </div>
      <div class="grid" id="pattern-grid">
${patternCards}
      </div>
    </section>

    <section id="ai-tools" aria-labelledby="tools-h">
      <h2 id="tools-h">2. AI Coding Agents &amp; Vibe-Builder Playbooks (${data.tools.length})</h2>
      <p class="sub">Each tool has two complementary guides: <strong>Paywall UI &amp; Copy Prompts</strong> on <code>aipaywalls.com</code> and <strong>Full-Stack Billing, Analytics &amp; Feature Flags</strong> on <code>billdog.io</code>.</p>
      <div class="chips" role="group" aria-label="Filter AI tools">
        <button type="button" class="chip on" data-tfilter="all" aria-pressed="true">All (${data.tools.length})</button>
        <button type="button" class="chip" data-tfilter="vibe-builders" aria-pressed="false">Vibe Builders (6)</button>
        <button type="button" class="chip" data-tfilter="coding-agents" aria-pressed="false">Coding IDEs &amp; CLI Agents (6)</button>
        <button type="button" class="chip" data-tfilter="chat-assistants" aria-pressed="false">AI Copilots (4)</button>
      </div>
      <div class="grid" id="tool-grid">
${toolCards}
      </div>
    </section>

    <section id="prompts" aria-labelledby="prompts-h">
      <h2 id="prompts-h">3. Copy-Paste Agent Configs, Prompts &amp; JSON/Markdown Feeds</h2>
      <p class="sub">Connect your coding agent to live paywall specs and BillDog&apos;s OAuth 2.1 MCP server without hardcoding secret keys.</p>
      <div class="tabs" role="tablist" aria-label="Agent configuration snippets">${tabButtons}</div>
${tabPanels}
    </section>

    <section id="categories" aria-labelledby="categories-h">
      <h2 id="categories-h">4. Browse by App Store Vertical (${data.stats.categoryCount} Categories)</h2>
      <p class="sub">Compare real-world trial structures, weekly vs annual plan mixes, and onboarding flows by app category.</p>
      <div class="cats">
${categoryPills}
      </div>
    </section>

    <section id="open-source" aria-labelledby="oss-h">
      <h2 id="oss-h">5. Open Feeds, SDKs &amp; Companion Hubs</h2>
      <p class="sub">Machine-readable endpoints and open-source repositories powering AIPaywalls and BillDog.</p>
      <div class="repos">
        <a class="repo" href="https://aipaywalls.com/llms.txt"><span class="repo-name">aipaywalls.com/llms.txt</span><span>Categorized Markdown index of all 503 paywall templates, patterns, categories, and AI tool guides.</span></a>
        <a class="repo" href="https://aipaywalls.com/api/catalog.json"><span class="repo-name">aipaywalls.com/api/catalog.json</span><span>Public CORS-enabled JSON catalog with template metadata, categories, patterns, and MCP pointers.</span></a>
        <a class="repo" href="https://github.com/billdogai/billdog-mcp"><span class="repo-name">billdogai/billdog-mcp</span><span>Official 65-tool OAuth 2.1 MCP plugin &amp; skills for Claude Code, Cursor, VS Code, Windsurf, and Antigravity.</span></a>
        <a class="repo" href="https://billdogai.github.io/"><span class="repo-name">billdogai.github.io</span><span>30+ hands-on step-by-step codelabs for StoreKit 2, Google Play Billing, Stripe, A/B tests, and feature flags.</span></a>
        <a class="repo" href="https://github.com/billdogai/billdog-ios-spm"><span class="repo-name">billdogai/billdog-ios-spm</span><span>Native SwiftUI &amp; StoreKit 2 iOS SDK via Swift Package Manager.</span></a>
        <a class="repo" href="https://github.com/billdogai/billdog-android-full"><span class="repo-name">billdogai/billdog-android-full</span><span>Modular Jetpack Compose &amp; Google Play Billing Android SDK on Maven Central (io.billdog).</span></a>
      </div>
    </section>

    <section id="faq" aria-labelledby="faq-h">
      <h2 id="faq-h">Frequently Asked Questions</h2>
      <div class="faqs">
${faqHtml}
      </div>
    </section>
  </div>
</main>

<footer>
  <div class="wrap">
    <div class="foot-row">
      <span>© AIPaywalls by <a href="https://billdog.io/${UTM}">BillDog</a> · Native Paywall Templates, AI Generator &amp; Unified App Growth SDK.</span>
      <span><a href="https://aipaywalls.com/${UTM}">aipaywalls.com</a> · <a href="https://aipaywalls.com/llms.txt">llms.txt</a> · <a href="https://billdog.io/ai${UTM}">billdog.io/ai</a> · <a href="https://billdogai.github.io/">Codelabs</a></span>
    </div>
    <p class="disclaimer">${esc(data.disclaimer || "Independent sample paywall reconstructions and native templates modeled on publicly observable mobile subscription patterns. All third-party trademarks belong to their respective owners.")}</p>
  </div>
</footer>

<script>
  (function () {
    function bindChips(attr, gridId, itemAttr) {
      var chips = document.querySelectorAll("[" + attr + "]");
      var cards = document.querySelectorAll("#" + gridId + " [" + itemAttr + "]");
      chips.forEach(function (chip) {
        chip.addEventListener("click", function () {
          var f = chip.getAttribute(attr);
          chips.forEach(function (c) {
            var on = c === chip;
            c.classList.toggle("on", on);
            c.setAttribute("aria-pressed", on ? "true" : "false");
          });
          cards.forEach(function (card) {
            card.hidden = !(f === "all" || card.getAttribute(itemAttr) === f);
          });
        });
      });
    }
    bindChips("data-pfilter", "pattern-grid", "data-group");
    bindChips("data-tfilter", "tool-grid", "data-cluster");

    var tabs = document.querySelectorAll("[role=tab]");
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        tabs.forEach(function (t) {
          var on = t === tab;
          t.setAttribute("aria-selected", on ? "true" : "false");
          var panel = document.getElementById("panel-" + t.getAttribute("data-tab"));
          if (panel) panel.hidden = !on;
        });
      });
    });

    document.querySelectorAll(".copy").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var code = btn.closest(".code").querySelector("code").textContent;
        if (navigator.clipboard) {
          navigator.clipboard.writeText(code).then(function () {
            btn.textContent = "Copied";
            setTimeout(function () { btn.textContent = "Copy"; }, 1600);
          });
        }
      });
    });
  })();
</script>
</body>
</html>
`;

const readme = `# AIPaywalls — Mobile & AI App Paywall UX Playbook

Live developer & designer cheat-sheet: **[https://aipaywalls.github.io](https://aipaywalls.github.io)**  
Full interactive directory (${data.stats.totalTemplates} live native templates + free App-Store-URL AI Paywall Generator): **[https://aipaywalls.com](https://aipaywalls.com)**  
Unified SDK & 65-tool OAuth 2.1 MCP platform: **[https://billdog.io/ai](https://billdog.io/ai)**

---

## What Is Included

- **${data.stats.totalTemplates} Live Editable Native Templates** (${data.stats.wallAndFunnelCount} full paywalls & multi-screen funnels + ${data.stats.componentBlockCount} modular UI blocks) with light/dark previews, extracted microcopy transcripts, and one-click cloning for SwiftUI, Jetpack Compose, React Native, Expo, Flutter, Capacitor, and Web.
- **${data.stats.patternCount} Subscription Conversion UX Patterns** — documented below with live examples and clean \`.md\` Markdown specs.
- **${data.tools.length} AI Coding & Vibe-Builder Playbooks** — pairing paywall UI design prompts on \`aipaywalls.com\` with full-stack SDK & MCP wiring on \`billdog.io\`.
- **Free App-Store-URL AI Paywall Generator** — paste any iOS App Store or Google Play link at [https://aipaywalls.com/generator](https://aipaywalls.com/generator) to compile 3 custom native paywalls in seconds.

---

## 1. Paywall Conversion UX Patterns (${data.patterns.length})

| Pattern | Live Templates | When to Use | Canonical Gallery & Markdown Spec |
| --- | ---: | --- | --- |
${data.patterns
  .sort((a, b) => b.count - a.count)
  .map((p) => {
    const m = PATTERN_META[p.slug] || { why: p.summary };
    return `| **${p.name}** | ${p.count} | ${m.why} | [Preview](${p.url}) · [\`.md\`](${p.markdownUrl}) |`;
  })
  .join("\n")}

---

## 2. AI Coding Agents & Vibe-Coding Playbooks (${data.tools.length})

| Platform | Workflow | Paywall UI Templates & Prompts (\`aipaywalls.com\`) | Full-Stack SDK & 65-Tool MCP (\`billdog.io\`) |
| --- | --- | --- | --- |
${data.tools
  .map(
    (t) =>
      `| **${t.name}** | ${CLUSTER_LABELS[t.cluster] || t.cluster} | [aipaywalls.com${t.vanity}](${t.aipaywallsUrl}) | [billdog.io${t.vanity}](${t.billdogUrl}) |`,
  )
  .join("\n")}

---

## 3. App Store Vertical Directories (${data.categories.length})

${data.categories
  .sort((a, b) => b.count - a.count)
  .map((c) => `- **[${c.name}](${c.url})** (${c.count} templates) — [\`.md\`](${c.markdownUrl})`)
  .join("\n")}

---

## 4. Machine-Readable Feeds for AI Agents & RAG

- **LLMs Index (\`aipaywalls.com\`):** [https://aipaywalls.com/llms.txt](https://aipaywalls.com/llms.txt) · [https://aipaywalls.com/llms-full.txt](https://aipaywalls.com/llms-full.txt)
- **JSON Catalogs:** [https://aipaywalls.com/api/catalog.json](https://aipaywalls.com/api/catalog.json) · [https://aipaywalls.com/api/tools.json](https://aipaywalls.com/api/tools.json)
- **Full-Stack SDK & OpenAPI Contract (\`billdog.io\`):** [https://billdog.io/llms.txt](https://billdog.io/llms.txt) · [https://billdog.io/llms-api.txt](https://billdog.io/llms-api.txt) · [https://billdog.io/SKILL.md](https://billdog.io/SKILL.md)
- **MCP Servers:** Public Docs MCP \`https://docs.billdog.io/mcp\` (no login) · Governed Project MCP \`https://api.billdog.io/mcp\` (OAuth 2.1)

---

## Regenerate

\`\`\`bash
node _src/generate.mjs
\`\`\`

> *Independent sample paywall reconstructions and native templates modeled on publicly observable mobile subscription patterns. Not affiliated with or endorsed by any referenced third-party app publisher.*
`;

const llmsTxt = `# AIPaywalls UX & Vibe-Coding Playbook (GitHub Pages Hub)

> Open-source developer and designer index for AIPaywalls by BillDog: ${data.stats.patternCount} mobile & web paywall conversion patterns, ${data.tools.length} AI coding & vibe-builder prompt guides, and ${data.stats.categoryCount} app verticals pointing to ${data.stats.totalTemplates} live interactive native templates on https://aipaywalls.com.

Canonical template directory & free App-Store-URL AI Paywall Generator: https://aipaywalls.com
Full template Markdown index: https://aipaywalls.com/llms.txt
Unified SDK & 65-tool OAuth 2.1 MCP server playbooks: https://billdog.io/ai

## Conversion UX Patterns
${data.patterns.map((p) => `- [${p.name} (${p.count} templates)](${p.markdownUrl})`).join("\n")}

## AI & Vibe-Coding Paywall Playbooks
${data.tools.map((t) => `- [${t.name} Paywall UI Guide](${t.aipaywallsUrl}.md) · [Full-Stack SDK/MCP Guide](${t.billdogUrl}.md)`).join("\n")}
`;

const robotsTxt = `User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=yes
Allow: /

Sitemap: https://aipaywalls.github.io/sitemap.xml
`;

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://aipaywalls.github.io/</loc>
    <lastmod>${data.generatedAt}</lastmod>
  </url>
</urlset>
`;

const logoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <rect width="64" height="64" rx="16" fill="#4F46E5"/>
  <rect x="17" y="11" width="30" height="42" rx="6" fill="#FFFFFF" fill-opacity="0.16" stroke="#FFFFFF" stroke-width="3"/>
  <rect x="23" y="19" width="18" height="4" rx="2" fill="#FFFFFF"/>
  <rect x="23" y="27" width="14" height="3" rx="1.5" fill="#C7D2FE"/>
  <rect x="23" y="38" width="18" height="7" rx="3.5" fill="#38BDF8"/>
</svg>
`;

writeFileSync(join(ROOT, "index.html"), html, "utf8");
writeFileSync(join(ROOT, "README.md"), readme, "utf8");
writeFileSync(join(ROOT, "llms.txt"), llmsTxt, "utf8");
writeFileSync(join(ROOT, "robots.txt"), robotsTxt, "utf8");
writeFileSync(join(ROOT, "sitemap.xml"), sitemapXml, "utf8");
writeFileSync(join(ROOT, "logo.svg"), logoSvg, "utf8");
writeFileSync(join(ROOT, ".nojekyll"), "", "utf8");

console.log(`✓ Generated aipaywalls.github.io (${html.length}B index.html, ${readme.length}B README.md, ${jsonLd.length} JSON-LD blocks).`);
