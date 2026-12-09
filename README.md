<div align="center">

# 🎼 Opus/Sonnet Conductor

**Cheap models for cheap work. Opus only where it earns its keep.**

An adaptive router for [Claude Code](https://claude.com/claude-code): **Haiku** reads, **Sonnet** implements, **Opus** plans and decides — enforced by a hook, tracked by checkpoints, and calibrated against Anthropic's published pricing and measurements.

[![Live site](https://img.shields.io/badge/live_site-GitHub_Pages-257de0?style=for-the-badge)](https://erscheinung.github.io/opus-sonnet-conductor/)
[![Installer demo](https://img.shields.io/badge/installer-mock--play-f47230?style=for-the-badge)](https://erscheinung.github.io/opus-sonnet-conductor/installer/)
![Tests](https://img.shields.io/badge/tests-24_passing-00b894?style=for-the-badge)
![License](https://img.shields.io/badge/license-MIT-6a4ce2?style=for-the-badge)

**[ Interactive cost calculator & router simulator →](https://erscheinung.github.io/opus-sonnet-conductor/)**

</div>

---

## ✨ At a glance

| | |
|---|---|
| 🔎 **Haiku reads** | `haiku-reader` locates, maps and summarizes. ~40× cheaper output than Opus. |
| 🛠 **Sonnet implements** | `sonnet-worker` (high) / `sonnet-worker-lite` (medium) in isolated context, against a binary pass gate. |
| 🧠 **Opus decides** | Plans, diagnoses, delegates, synthesizes — and never re-reads a worker's transcript. |
| 🛡 **Enforced, not hoped for** | `route-guard` rewrites stray spawns to the cheapest fitting tier and asks you before parallel fan-out. |
| 💾 **Resumable** | One checkpoint per task (beads or markdown). |
| 💸 **Cost-aware** | Live spend injection and a soft daily task budget. |

## How it works

```mermaid
%%{init: {"theme": "base", "themeVariables": {"fontFamily": "Inter, Helvetica, Arial, sans-serif", "fontSize": "15px", "lineColor": "#6b7280"}, "flowchart": {"curve": "basis", "nodeSpacing": 50, "rankSpacing": 60}}}%%
flowchart TD
    U(["You"]):::user
    O["<b>Opus session</b><br/>plan · diagnose · decide · synthesize<br/><i>keeps its context small</i>"]:::opus
    H["<b>haiku-reader</b><br/>locate · map · summarize<br/>Haiku 5.5 · low effort"]:::haiku
    S["<b>sonnet-worker / -lite</b><br/>bounded edits with a pass gate<br/>Sonnet 5.5 · high / medium"]:::sonnet
    G{{"route-guard hook<br/>names the tier · asks before fan-out"}}:::guard
    C[("Checkpoint<br/>beads or CHECKPOINT.md")]:::store

    U --> O
    G -.- O
    O ==>|"minimal brief"| H
    O ==>|"minimal brief"| S
    H -.->|"report under 150 words"| O
    S -.->|"report under 150 words"| O
    O --> C

    classDef user fill:#f3f4f6,stroke:#9ca3af,color:#111827,stroke-width:1.5px
    classDef opus fill:#257de0,stroke:#0f4a96,color:#ffffff,stroke-width:2px
    classDef haiku fill:#00b894,stroke:#007a63,color:#06241d,stroke-width:2px
    classDef sonnet fill:#f47230,stroke:#b64a12,color:#2a1100,stroke-width:2px
    classDef guard fill:#fff7e0,stroke:#f2a600,color:#4a3300,stroke-width:1.5px
    classDef store fill:#eef2ff,stroke:#6a4ce2,color:#241a5c,stroke-width:1.5px
```

| Task | Agent | Model / effort |
|---|---|---|
| Read, locate, map, summarize | `haiku-reader` | Haiku / low |
| Low-risk bounded edit | `sonnet-worker-lite` | Sonnet / medium |
| Real bounded implementation | `sonnet-worker` | Sonnet / high |
| Plan, diagnose, architect, synthesize | primary session | Opus |

Model and effort are pinned in each subagent's frontmatter. Resolution order is `CLAUDE_CODE_SUBAGENT_MODEL` env > Agent-call `model` > frontmatter > parent. A spawn that names no tier inherits the parent — which is how Opus sessions end up with all-Opus subagents. The **worker variant is the effort lever**.

## What the numbers say

Prices are USD per million tokens, from [Anthropic's pricing page](https://platform.claude.com/docs/en/about-claude/pricing) (as of 2026-12-09). The same data lives in [`data/pricing.json`](data/pricing.json) and feeds the site calculator.

| Model | Input | Output | Cache read | vs Opus output |
|---|---:|---:|---:|---:|
| Fable 5.2 | $8 | $40 | $0.20 | 2.0× |
| **Opus 5.5** | $4 | $20 | $0.20 | 1× |
| **Sonnet 5.5** | $2 | $10 | $0.10 | 0.5× |
| **Haiku 5.5** | $0.10 | $0.50 | $0.01 | 0.025× |

> Haiku 5.5 prompts over 100k tokens bill at $0.50 / $2.50. The Batch API is 50% off and stacks with caching; it does not apply to interactive sessions.

Takeaway: **Opus→Sonnet is only ~2×, Opus→Haiku is ~40×.** Pushing *reads* down is the big win; a Sonnet hand-off has to save real context to pay for its cold start.

```bash
npm run cost -- --input=10 --output=0.5 --cache=0.9   # all-Opus vs routed
```

### Effort is a dial

Anthropic's sweep for Opus 5.5 on a SWE-bench Pro subset (directional, Anthropic-internal):

```mermaid
xychart-beta
    title "Tasks solved (%) by effort — cost per task in labels"
    x-axis ["low $0.11", "medium $0.21", "high $0.29", "xhigh $0.74"]
    y-axis "Solved %" 84 --> 98
    bar [87.4, 92.8, 95.3, 96.7]
```

## Techniques (and the evidence behind each)

Source: [Optimizing for cost and intelligence](https://platform.claude.com/docs/en/about-claude/models/optimizing-for-cost-and-intelligence). All numbers are Anthropic-internal and directional — measure on your own workload.

| Technique | What the docs measured | Where it lives here |
|---|---|---|
| **Cache first** | Cache reads cost 0.05× input on Opus/Sonnet 5.5; a 40-turn task resends turn 1 forty times | Skill: don't change model/effort/tools mid-session |
| **Check, then escalate** | Low effort + re-run failures at high ≈ **40% cheaper** than all-high, same pass rate | Skill: `-lite` first, `sonnet-worker` for failures |
| **Delegate only when it pays** | Won for work > one context window or routine work with a long cost tail; lost on one dependent chain | Skill: "How many agents?" + inline-first rules |
| **Haiku with care** | Haiku subagents on coding: −32% cost but ≈ −4 pts pass rate | Haiku restricted to read-only work |
| **Advisor** | 1.7 pt gain for ~2.1× cost, only when the executor consults | Skill: escalate hard calls; measure consult rate |
| **Budgets & clock** | Elapsed-time prompting: 7–47% faster for a few points | Task budget soft-gate |
| **Batch** | 50% off, stacks with caching | For evals / bulk jobs |

## How many agents? You decide.

Default to **one**. Each extra parallel agent pays an uncached cold start and its report lands in your context.

| Situation | Agents |
|---|---|
| One dependent chain, or fits in context | 0–1 (inline, or one worker) |
| Read-only survey across areas | 1 reader with a multi-part brief; 2–3 only if large and independent |
| Independent implementation, non-overlapping files | 2–3 workers, one per scope |
| Bulk work larger than one context | up to ~5, in waves, after you agree |

**Confirmation before fan-out.** The orchestrator asks you before spawning more than one Haiku/Sonnet subagent at once (how many, which tier, what each owns). `route-guard` enforces it: the 2nd spawn within 20 s triggers a permission prompt. Opt out with `ORCHESTRATOR_FANOUT_OK=1` or by creating `.claude/orchestrator-fanout-ok`.

## The information diet

The worker never reads the orchestrator's full context (only its scoped brief); the orchestrator never reads the worker's transcript (only its report). Minimal briefs out, minimal reports in, no forking parent context into routine workers, no auto-review.

Every brief states the **outcome**, **owned files**, **guardrails**, **needed context**, and a **binary pass gate**; the worker reports "done" only when every criterion passes, else the blocker.

## Checkpoints

Choose at setup: **beads** (`bd`, a lightweight dependency-aware issue tracker — structured, git-friendly, resumable) or a **markdown** `CHECKPOINT.md` ledger (zero dependency). The choice is written to `.claude/orchestrator-checkpoints`; the orchestrator sticks to it. One checkpoint per delegated task means you can stop whenever the budget runs out and resume without re-reading anything.

## Why subagents were all Opus, and the fix

1. **Generic spawns inherit the parent.** With no `subagent_type`/`model` on the call, the subagent has no frontmatter and runs on Opus. The skill now requires both fields on every spawn.
2. **`route-guard` hook** (`plugin/hooks/route-guard.js`, PreToolUse on Agent/Task) rewrites any spawn to the cheapest fitting tier, blocks `opus`/`inherit` on our workers, honours `/no-subagents`, warns on `CLAUDE_CODE_SUBAGENT_MODEL` and on >8 spawns per session, and logs every decision.
3. **Pins match your gateway.** `setup.sh` now pins the newest `sonnet`/`haiku` key in `modelOverrides` (previously only `claude-sonnet-4-6`/`claude-haiku-4-5`, which never matched 5.x gateways). Without a gateway, plain `sonnet`/`haiku` aliases are used.
4. **Cost-aware delegation rules** (see the skill): skip delegation for tiny jobs, batch briefs, cap fan-out, cheapest-tier-first, short reports, keep the Opus context from growing.

## Cost awareness

The bundled `plugin/` (`orchestrator-budget`) provides `spending plugin` functionality with two additions:

- **Lag fix.** The original only refreshed spend when a hook fired and throttled to 60s, so the number went stale between prompts. A detached background refresher (`refresher.js`) rewrites the snapshot on an interval independent of your turns, so the status line and injected context track live spend. It self-locks (one per machine), self-expires, and stays within the shared keychain refresh cadence.
- **Task-budget soft-gate.** A daily task cap (default 45 EUR, in `~/.config/orchestrator-budget/orchestrator-budget.json`) injects a STOP-strength instruction when crossed: checkpoint, surface where things stand, and hold. It warns and lets Opus decide — it never mechanically kills the session.

Run this plugin **or** the standalone `spending plugin` plugin, not both (they share hooks and a snapshot).

## The Pages site & `npm run deploy`

[erscheinung.github.io/opus-sonnet-conductor](https://erscheinung.github.io/opus-sonnet-conductor/) is built from `site/index.html` and contains: the interactive cost calculator, the routing simulator (which runs the real `route-guard` regexes), the effort chart, the techniques cards with source links, and the installer in **mock-play** mode at `/installer/` (nothing is read or written; a red ribbon says so).

```bash
npm install
npm run preview    # build + http://localhost:8080
npm run deploy     # runs tests, builds dist/, publishes it to gh-pages as one fresh commit (incl. .nojekyll)
```

`deploy` uses plain git (no extra dependency): it force-pushes a single fresh commit so no stale files linger, using your configured git identity. For the real installer run `launch-installer.command`.

## Layout

```
.
├── agents/                      # haiku-reader, sonnet-worker, sonnet-worker-lite
├── skills/
│   ├── adaptive-orchestrator/   # routing, parallelism budget, evidence-based levers
│   └── no-subagents/            # /no-subagents toggle
├── plugin/                      # vendored cost hook + lag fix + task budget + route-guard
├── installer/                   # GUI (gui.html) + local server (server.py)
├── site/index.html              # GitHub Pages landing (template)
├── data/pricing.json            # sourced prices & measurements (single source of truth)
├── scripts/
│   ├── build-pages.js           # builds dist/ for Pages
│   └── cost-model.js            # shared cost model (CLI, tests, site)
├── tests/                       # route-guard, task-budget, cost-model, routing scenarios
├── setup.sh · launch-installer.command · AGENTS.md
└── README.md
```

## Installation

```bash
./setup.sh                 # project-level (recommended): skills, /no-subagents, agents, checkpoints, optional cost plugin
./setup.sh --global        # into ~/.claude
./setup.sh --target <path> --checkpoints beads    # non-interactive
```

It will not overwrite existing files without confirmation. Cost plugin, after setup copies it into `<project>/.claude/plugins/orchestrator-budget`:

```
/plugin marketplace add <project>/.claude/plugins/orchestrator-budget
/plugin install orchestrator-budget
```

Invoke with `/adaptive-orchestrator`, toggle delegation with `/no-subagents`, check spend with `/orchestrator-spending`. Run `npm test` for all unit tests.

## Model IDs

| Alias | Current model ID |
|---|---|
| Opus | `claude-opus-5-5` |
| Sonnet | `claude-sonnet-5-5` |
| Haiku | `claude-haiku-5-5` |

Subagent frontmatter uses the generic `sonnet` / `haiku` aliases, which resolve to whatever your gateway maps them to. See the [models overview](https://platform.claude.com/docs/en/models/overview).

## Limitations

- Effort is per subagent definition (model can be set per call); the worker variant is the effort lever.
- If `CLAUDE_CODE_SUBAGENT_MODEL` is set anywhere it overrides every agent — `setup.sh` warns, `route-guard` flags it.
- The budget gate is advisory; Claude Code has no native "stop at X" that kills a session.
- The cost hook is macOS-specific (reads the provider refresh token from the macOS keychain).
- The calculator is illustrative: it ignores cache-write premiums and thinking tokens.
- `setup.ps1` (Windows) is not yet ported.

## Related

- [Codex Astra/Luna orchestrator](https://github.com/Erscheinung/codex-astra-luna-orchestrator)
- [Anthropic: Optimizing for cost and intelligence](https://platform.claude.com/docs/en/about-claude/models/optimizing-for-cost-and-intelligence) · [Advisor tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/advisor-tool)
