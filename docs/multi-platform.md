# Multi-platform installation

Open Jarvis **0.3.1** provides native configuration adapters for **Codex, WorkBuddy, Claude Code, Cursor, Antigravity and Gemini CLI**, with shared employee and experience assets on one machine. Configuration adaptation and shared-library behavior have automated coverage. Client loading and actual model execution have separate validation limits below.

## Shared workflow, independent clients

Install Jarvis separately in each application. Each application has its own controller, native execution profiles and skill entrypoint. Rule activation follows that application's supported surface, as described below. A task started in one application stays there; Jarvis does not send tasks to another application or combine their active agents.

On one machine, these installations can read the same employee cards and approved experience, knowledge, resources and preferences. The shared asset root contains `employees/`, `knowledge/`, `resources/` and `preferences.md`. It is distinct from the native platform home. A profession remains independent of its task model: choose a capable employee, then bind the execution settings supported by the current client.

Keep model identifiers, effort, Fast and permission controls in each platform's adapter settings. A Codex model identifier or sandbox field is not automatically valid in another application. Sign-in sessions, third-party plugins, MCP account connections and external tools require their own setup and authorization; sharing employee assets does not migrate them.

## Choose the asset root

Jarvis resolves personal assets in this order:

1. Explicit `--assets-home PATH`, then `JARVIS_HOME`.
2. The asset root saved by the selected platform's Jarvis installation.
3. A compatible existing library, or the neutral `~/.jarvis` default for a new library.

The root is the library itself, rather than its parent: use `/absolute/path/to/.codex/jarvis` for an existing Codex library, not `/absolute/path/to/.codex`. Existing Codex assets remain compatible in place. New installations recommend `~/.jarvis`. When existing libraries conflict, resolve the ambiguity explicitly; the installer must not silently create separate stores. Review the resolved asset root in `audit` before installation, especially when an environment variable overrides a saved root.

An explicitly selected nonstandard Codex home retains its legacy `<home>/jarvis` default when no shared root is specified; pass `--assets-home` to choose the neutral library explicitly.

Select the same root for each client to share personal assets. Installing another client does not require moving the old Codex library. Project assets remain explicitly scoped with `--project PATH`; they do not become global through this shared personal root.

## Install 0.3.1

After the 0.3.1 Release is public, use this package runner:

```sh
npx --package=https://github.com/lbtlm/open-jarvis/releases/download/v0.3.1/open-jarvis-0.3.1.tgz open-jarvis --help
```

The examples below use the 0.3.1 release package. A reviewed source checkout can instead use `npm ci --ignore-scripts` and replace the package runner prefix with `node bin/open-jarvis.mjs`.

Use `--platform codex`, `--platform workbuddy`, `--platform claude-code`, `--platform cursor`, `--platform antigravity` or `--platform gemini-cli`. Omitting the option retains the Codex default. `--home PATH` selects that platform's native configuration root; it does not select the shared employee library. Codex still honors `CODEX_HOME`. For a disposable rehearsal, provide both an isolated `--home` and an isolated `--assets-home` explicitly.

The following example selects Claude Code and reuses an existing Codex library in place. Replace `/absolute/path/to/.codex/jarvis` with your intended absolute asset root, or use an absolute path to the recommended new `~/.jarvis` library. Review the audit before running install:

```sh
npx --package=https://github.com/lbtlm/open-jarvis/releases/download/v0.3.1/open-jarvis-0.3.1.tgz open-jarvis audit --platform claude-code --assets-home /absolute/path/to/.codex/jarvis
npx --package=https://github.com/lbtlm/open-jarvis/releases/download/v0.3.1/open-jarvis-0.3.1.tgz open-jarvis install --platform claude-code --assets-home /absolute/path/to/.codex/jarvis --starter none --yes
npx --package=https://github.com/lbtlm/open-jarvis/releases/download/v0.3.1/open-jarvis-0.3.1.tgz open-jarvis doctor --platform claude-code
npx --package=https://github.com/lbtlm/open-jarvis/releases/download/v0.3.1/open-jarvis-0.3.1.tgz open-jarvis employees --platform claude-code
npx --package=https://github.com/lbtlm/open-jarvis/releases/download/v0.3.1/open-jarvis-0.3.1.tgz open-jarvis plan --platform claude-code --employee EMPLOYEE_ID --difficulty standard
```

Replace `EMPLOYEE_ID` with a matching, approved card from the selected library. The `none` starter adds no cards; if the library is empty, approve and save a suitable employee before planning. `plan` optionally previews the selected employee, installed execution profile and settings; it is not required for each dispatch and does not dispatch an agent. The installation records its asset root in `<platform-home>/jarvis-platform.json`, together with the platform, instruction entrypoint and static capabilities, so later commands can omit `--assets-home`. An explicit root or `JARVIS_HOME` still overrides that binding.

For other clients, replace `claude-code` with `codex`, `workbuddy`, `cursor`, `antigravity` or `gemini-cli` and choose the same shared root. Audit the installation change before installing; use doctor for diagnosis and plan when a preview is useful. Each client gets its own native files and installation receipt. If you used a custom `--home`, repeat that same home in subsequent commands.

Save the exact manifest path returned by each installation. To restore that installation, use its platform and manifest:

```sh
npx --package=https://github.com/lbtlm/open-jarvis/releases/download/v0.3.1/open-jarvis-0.3.1.tgz open-jarvis rollback --platform claude-code --manifest /absolute/path/to/installation-manifest.json
```

The same command supports the other five platform names. Use the matching `--home` for a custom installation. The manifest is tied to its original platform and home; selecting another client is not a migration operation. Later edits can cause rollback to refuse restoration. Employee and experience assets are user-owned and are not removed by installer rollback.

For a reviewed local tarball, replace the release URL with the local package path, for example `npx --package ./open-jarvis-0.3.1.tgz open-jarvis`, keeping the suffix and options. Use the tarball from the intended Release and verify its checksum.

## Native adapters and official references

These are native configuration contracts. Model references were checked on 2026-12-18. Verify availability and effective settings in the running client and account.

| Platform | Native home default | Native configuration contract | Official references |
| --- | --- | --- | --- |
| Codex | `~/.codex` | Standalone TOML execution profiles; native skills and collaboration rules | [Subagents](https://learn.chatgpt.com/docs/agent-configuration/subagents), [skills](https://learn.chatgpt.com/docs/build-skills) |
| WorkBuddy | `~/.codebuddy` | CodeBuddy agents, rules and skills; project configuration can override user configuration | [WorkBuddy projects](https://www.codebuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Project), [directory layout](https://www.codebuddy.cn/docs/cli/codebuddy-dir), [subagents](https://www.codebuddy.cn/docs/cli/sub-agents) |
| Claude Code | `~/.claude` | Markdown agents with YAML frontmatter; model, effort, tools and permission mode use Claude's own semantics | [Subagents](https://code.claude.com/docs/en/sub-agents), [skills](https://code.claude.com/docs/en/skills), [memory](https://code.claude.com/docs/en/memory) |
| Cursor | `~/.cursor` | Markdown subagents and skills; project rules or UI-managed User Rules; model, `readonly` and `is_background` use Cursor's own semantics | [Subagents](https://cursor.com/docs/subagents), [skills](https://cursor.com/docs/skills), [rules](https://cursor.com/docs/rules) |

The generated role filenames are `agents/jarvis_sol.toml` (and the other underscore-named profiles) for Codex, and `agents/jarvis-sol.md` (and the other hyphen-named profiles) for the other clients. Their managed skill is `skills/jarvis-orchestrator/`. The instruction entrypoints are `AGENTS.md`, `CODEBUDDY.md`, `CLAUDE.md` and `jarvis-instructions.md`, respectively; the Cursor file is read explicitly by the skill.

WorkBuddy's project guide is the product-specific source for its configuration surface; linked CodeBuddy CLI documents explain the associated directory and agent formats. Those documents alone do not establish that every WorkBuddy build exposes every CLI capability. Project rules, skills or agents may override the installed user-level files; inspect the actual project before diagnosing a missing entrypoint.

Cursor documents automatic project loading for `.cursor/rules/*.mdc` and project `AGENTS.md`; global User Rules are configured in the client's Customize → Rules UI. Do not assume `~/.cursor/rules` or `~/.cursor/AGENTS.md` loads automatically. For the global installation, activate the installed skill explicitly with `/jarvis-orchestrator` in the task. A project rule entrypoint is only available if separately implemented and verified; installing the global skill does not create one.

Jarvis does not translate every platform's model catalog or promise a model is available. Non-Codex profiles default to `inherit`; the controller's active model stays under client control. Explicit model preferences must use identifiers and settings accepted by that platform. For WorkBuddy, Claude Code and Cursor, Jarvis accepts only `inherit` for the controller; select its active model in the client. Their `--fast` and `--controller-effort` options cannot set a controller preference and are rejected. Use `audit` or `install` with `--models /absolute/path/to/platform-models.json` for supported subagent mappings such as `sol` or `reviewer`. Cursor subagent effort/Fast settings belong in that mapping with an explicit model; WorkBuddy and Claude Code Fast mappings are unsupported. No Codex model mapping is automatically applied to another platform. Account or team policy may select a different effective model, including a Cursor fallback. Record the requested and effective values separately.

For WorkBuddy, select an account-available model in the client. Confirm any explicit subagent model against the installed build's agent editor or native schema. [WorkBuddy model configuration](https://wb.tencentbuddy.com/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Model).

For Claude Code, agent definitions accept `inherit`, supported aliases such as `sonnet` and `opus`, or an available full model ID. The Agent tool's per-call model alias can take precedence. [Claude Code subagent model selection](https://code.claude.com/docs/en/sub-agents#choose-a-subagent-model).

For Cursor, use `inherit` or an available model ID for custom subagents. Reasoning and speed options depend on that model and build, and built-in subagents have their own settings. [Cursor subagent configuration](https://cursor.com/docs/subagents).

## Antigravity and Gemini CLI adapters

Use `--platform antigravity` or `--platform gemini-cli` (`gemini` is an alias). The source checkout commands below can also use the 0.3.1 release package runner shown above.

| Client | Native home | Instructions | Skill name | Model contract |
| --- | --- | --- | --- | --- |
| Antigravity App / CLI | `~/.gemini/config` | `AGENTS.md` | `jarvis-orchestrator-antigravity` | Static profiles: `inherit`, `flash`, `pro`; dynamic request: `inherit`, `flash_lite`, `flash`, `pro` |
| Gemini CLI | `~/.gemini` | `GEMINI.md` | `jarvis-orchestrator-gemini` | Native model ID or `inherit` |

Antigravity offers Gemini 4 Carbon for deeper reasoning, Neon for a balance of reasoning and speed, and Hydrogen for fast execution. Select an available session model in the client. `inherit` requests the current model. `flash` and `pro` request native tiers, whose effective model is selected by the client. Jarvis has no fixed Carbon, Neon or Hydrogen mapping for those tiers. [Antigravity model selector](https://antigravity.google/docs/models/), [custom subagents](https://antigravity.google/docs/subagents/).

Gemini CLI uses its own `/model` picker for the session. For an explicit child model, set a supported native ID in the agent definition through `--models`. The session picker and `--model` flag do not override a child definition with its own ID. Confirm access in Gemini CLI before using a model name seen in another Google product. [Gemini CLI model selection](https://geminicli.com/docs/cli/model/), [Gemini CLI subagents](https://geminicli.com/docs/core/subagents/).

Both install `agents/jarvis-*.md`. They share the existing employee/experience library through `--assets-home`, while keeping separate receipts and bindings. Neither writes account settings, authentication, MCP configuration, hooks, or the existing `sam-dev-kit` plugin. The common skill is generated from one payload source, with a distinct discoverable name per client. This avoids collisions with each other and with old `jarvis-orchestrator` plugin copies. Both clients can discover files belonging to the other client, so each instruction block explicitly applies only to its own client. Activate its matching skill and binding; reconcile legacy Jarvis plugin rules separately before live acceptance. Plugin rules can accumulate. [Antigravity discovery](https://antigravity.google/docs/customization-discovery/), [Gemini skill discovery](https://geminicli.com/docs/cli/using-agent-skills/).

A shared-root rebind can preserve skill-dock content outside the Jarvis markers when the previous receipt owns the instruction file and the unchanged old platform binding, and the existing Jarvis block exactly matches this package's block for the old root. Only the root reference inside that recognized block changes. A modified block, unknown old template, or altered/unowned binding still requires manual reconciliation. Rollback retains the pre-rebind external text.

Use an explicit shared root and inspect the proposal first:

```sh
node bin/open-jarvis.mjs audit --platform antigravity --assets-home /absolute/shared/library
node bin/open-jarvis.mjs install --platform antigravity --assets-home /absolute/shared/library --starter none --yes
node bin/open-jarvis.mjs doctor --platform antigravity
```

Repeat with `--platform gemini-cli` to install that client separately. An installation home override is the native home for the selected client, not the employee library. No client is installed or upgraded automatically.

Antigravity's dynamic default mapping is Micro/Light → `flash_lite`, Simple/Standard → `flash`, Investigation/Complex/Reviewer → `pro` when the static profile says `inherit`. Explicit static `flash`/`pro` mappings are retained. `plan --model inherit|flash_lite|flash|pro` selects a dynamic request explicitly. Static Markdown remains within the documented three-tier contract; `flash_lite` is not fabricated as a supported static field. Effort and Fast mappings are rejected on both adapters because a portable per-child binding has not been established. Antigravity CLI's session `--effort` is a separate control. [Native subagent fields](https://antigravity.google/docs/subagents/).

```sh
node bin/open-jarvis.mjs plan --platform antigravity --employee EMPLOYEE_ID --difficulty light --model flash_lite --workspace inherit --type-name research --prompt "Read the assigned file and report the agreed checks." --json
node bin/open-jarvis.mjs plan --platform gemini-cli --employee EMPLOYEE_ID --difficulty standard --prompt "Read the assigned file and report the agreed checks." --format markdown
```

A plan returns a serializable `nativeDispatch` proposal, not a dispatched agent. Without `--prompt` the proposal identifies missing task input. Antigravity returns `invoke_subagent` with `Subagents` entries containing `TypeName`, `Role`, `Prompt`, `Model` and `Workspace`. `--type-name self|research|browser` selects a builtin; omitting it or supplying a custom name returns a `define_subagent` definition first. Workspace is explicitly selectable as `inherit`, `branch`, or `share`; omission preserves `inherit`. Jarvis never creates a branch just because a task is complex.

Reviewer requires a custom definition with `EnableWriteTools: false`, `EnableMCPTools: false` and `EnableSubagentTools: false`. A builtin cannot establish these custom controls and is rejected for Reviewer. Static Reviewer files also have an explicit read-tool allowlist. Definitions retain inherited scopes and sandbox behavior, so these requests require verification in the running client. They do not certify a filesystem read-only sandbox.

Antigravity Plan/Execute is a separate planning/approval flow: Plan establishes scope, ownership and acceptance; Execute carries out that approved contract using the native worker. Difficulty chooses the worker tier in either phase, without changing the controller's chosen mode. `--mode=plan` is not a Reviewer lock, and the adapter does not turn on `auto` or `accept-edits`. [Execution modes](https://antigravity.google/docs/cli/modes/).

Gemini returns the current unified `invoke_agent` proposal with `agent_name` and `prompt`, plus a legacy named-agent proposal with `query`. Only use the shape exposed by the installed client. The published guide and current official source differ here; neither is proof of the local tool schema. Gemini's Reviewer allowlist omits shell, edit and MCP tools. Its isolated context/tool registry does not create a separate filesystem workspace. [Gemini subagents](https://geminicli.com/docs/core/subagents/), [current native tool schema](https://github.com/google-gemini/gemini-cli/blob/main/packages/core/src/agents/agent-tool.ts), [Markdown agent input](https://github.com/google-gemini/gemini-cli/blob/main/packages/core/src/agents/agentLoader.ts).

Local read-only discovery on 2026-12-08 found `~/.gemini/bin/agy.exe --version` reporting **1.5.19**; its adjacent version record still reported 1.1.11 and was not treated as authoritative. Whitelisted strings from that installed executable confirm the four dynamic model tiers, Workspace descriptions, invocation fields and definition controls. They also show a hidden `Model` schema field and both uppercase/snake_case definition variants in different harness layers. Verify the actual exposed schema before dispatch; if the required tier/control cannot be bound, report that dispatch as blocked instead of silently inheriting. Gemini CLI was not found on PATH or in the inspected npm installation directories; no local Gemini version, loading or invocation is claimed. Automated isolated installation/doctor/rollback and proposal tests cover file behavior; no live model request or effective Reviewer permission test was performed by these checks.

## Verify the client after installation

Use `audit` for the proposed file changes and `doctor` for static installed-file checks. Configuration generation, a passing fixture test and a successful doctor result do not prove native registration, skill loading, model access, runtime permission enforcement or a completed child-agent call.

Open a fresh task in the selected application and perform a bounded real dispatch. Record the application and version, discovered native role, employee card and asset root, requested model/effort/Fast, returned agent identifier, and effective settings when exposed. When the client does not expose evidence, mark the setting as requested or unverified. A planning preview is not a dispatch.

For Reviewer, distinguish native tool restrictions from a filesystem read-only sandbox. Excluding editing tools does not independently prove that shell commands, connectors or other channels cannot write. A platform's read-only field is a platform capability, not a portable Codex sandbox. Verify the effective controls required by the task; if a required guarantee cannot be preserved or verified, report that delegation as blocked.

## 0.2.0 client validation boundary

Automated adapter/shared-library checks and a scoped independent read-only review passed. The owner chose to skip the remaining live-client validation and proceed with release; skipped checks are not recorded as successful.

| Client | Observed evidence | Unverified boundary |
| --- | --- | --- |
| Codex | Isolated configuration read passed with desktop-bundled `codex-cli 0.164.0-alpha.11.1`, without a model request | Live dispatch, actual model execution and effective Reviewer read-only controls |
| WorkBuddy 5.8.3 | Real installation wrote 14 managed files to the native home; static `doctor` passed; GUI opened | Skill/employee invocation was not completed; further live checks skipped |
| Claude Code 2.1.39 | Real installation wrote 14 managed files; static `doctor` passed; model probe returned `Not logged in`, with zero model calls or charges | Live loading/dispatch and effective model/permissions; further checks skipped |
| Cursor | Configuration adapter and shared-library behavior have automated coverage | Jarvis was not installed in a real Cursor client and no client invocation ran; live checks skipped |

These observations do not establish that all four clients successfully invoked employees or honored every generated field. Record future runtime acceptance per application and version. Release CI and public-package smoke validate the package/install path separately; they do not replace live model or permission evidence.
