# Changelog

## [0.3.1] - 2026-12-18

- Close accepted subagents as soon as no follow-up is needed. Verify native release before marking work done, and verify that related subprocesses have stopped before cancellation or writer replacement. This prevents idle agents from retaining process and MCP memory.
- Match testing to the change and its risk. Check the main path and real boundaries for core changes and fixes, run full regressions for shared foundations or high-risk changes, and reuse passing evidence for unchanged inputs.
- Refresh the Codex wizard and new-install recommendations for GPT-6 Luna, GPT-6.2 Sol and GPT-6.3 Astra. Keep existing selections and leave Ultra off by default. Update native model references for Antigravity, Gemini CLI, Claude Code, Cursor and WorkBuddy.

## 0.3.0

- Add Antigravity and Gemini CLI adapters alongside Codex, WorkBuddy, Claude Code and Cursor, with shared assets and platform-specific dispatch proposals. Automated isolated configuration checks do not establish live dispatch, effective model settings or Reviewer permissions.
- Default to four general starter employees: office, writing, sales and general assistant. The former `development` and `video` starter arguments are no longer accepted and are not mapped to other professions; existing user cards are preserved.
- Set fresh Codex installation defaults to GPT-6.2 Astra / High for controller and complex, and GPT-6.2 Sol for light / Low, execution / Medium, investigation / High and reviewer / High. Preserve existing model mappings and settings during upgrades, with older models still selectable; retain guarded shared-root rebinding and rollback. Requested native settings remain distinct from verified runtime behavior.

## 0.2.1

- Balance Codex execution profiles: Luna / Medium for explicit low-risk work, GPT-6.1 Terra / High for daily implementation and reproducible fixes, GPT-6.1 Sol / Medium for investigation and design, and Sol / High for critical work and independent review. Keep the five native role IDs and the generic Sol / Medium subagent fallback.
- Route Simple/Standard work to the daily execution profile, add `investigation`, and prioritize the installed Complex profile for critical risk while preserving Reviewer-card priority. Keep professional matching, risk-triggered review, and one-executor delivery without recursive delegation or routine extra review.
- Support explicit task-local XHigh through the existing `plan --effort` preview and compatible runtime binding, without adding a permanent role or enabling Ultra/Fast globally. Preserve the user-selected controller, custom model/effort/Fast choices, native platform inheritance, protected upgrades, idempotence and rollback.
- Let an assigned Luna executor start a clear micro task within its authorized workspace using only relevant project rules and skills, without rescanning the global employee library or configuration. Align role instructions, routing guidance and installer/package regressions with these responsibilities.

## 0.2.0

- Update `smol-toml` to 1.9.1 to fix quadratic parsing complexity for valid TOML described in [GHSA-r4xh-jqrq-34v2](https://github.com/advisories/GHSA-r4xh-jqrq-34v2).

- Add independent Codex, WorkBuddy, Claude Code and Cursor configuration adapters, selected with `--platform`, while keeping each client's models, permissions and account connections separate.
- Share employee cards, approved experience, knowledge, resources and preferences through `--assets-home` / `JARVIS_HOME` and saved platform bindings. Reuse existing Codex libraries in place, default new libraries to `~/.jarvis`, and reject ambiguous existing roots.
- Generate each platform's native profiles and skill/instruction entrypoints; retain the Codex default and `--home` compatibility. Use explicit skill activation for Cursor rather than assuming user-level rule files load automatically.
- Extend audit, install, doctor, planning, portable assets and manifest-based rollback across the adapters, with platform-bound schema-4 receipts and legacy Codex receipt support. Reject native identity collisions, ancestor links and invalid stored model settings.
- Keep requested settings separate from effective runtime evidence, and distinguish Reviewer tool restrictions from filesystem read-only enforcement. Automated adaptation/shared-library checks and scoped independent review passed; WorkBuddy and Claude real installations passed static doctor checks, while live employee invocation remains unverified. Remaining live-client checks were skipped at the owner's request; Cursor was not installed or invoked.

## 0.1.7

- Recover the applicable current rules, recognized templates or accepted examples, and actual consumer constraints for repeated deliverables. Use the same delivery contract during execution and acceptance without adding routine rereads, full-library scans, new ledgers or automatic memory updates.
- Preserve the supported Reviewer `approval_policy = "never"` customization with `sandbox_mode = "read-only"` when a validated receipt and exact package or recorded baseline match establish ownership; continue refusing unrelated instruction or permission changes.
- Record preserved Reviewer preferences and effective controller settings in schema-3 receipts while reading legacy v1/v2 receipts. Refresh stale validated ownership without rewriting already-correct files, retain prior receipts, and support rollback through the updated installer and exact upgrade manifest.
- Reject concurrent Reviewer changes between validation and snapshot creation, and recheck all managed content before granting ownership in a new receipt, including zero-content refreshes.

## 0.1.6

- Reassess employee capability fit, runtime-instance compatibility and execution settings when the objective, deliverable, profession, project or owned scope materially changes. Treat employee-card reuse separately from runtime-instance reuse, and continue compatible work on the same objective with only the changed information.
- Reuse applicable rules, skills, cards and retrieval results already read by the current executor; inspect newly relevant information or reread affected sources when they change or become unavailable. Begin scoped execution without empty acknowledgements and verify the affected paths without routine whole-repository diffs.
- Preserve professional capability matching, approved Markdown experience checks and user-selected model, effort and Fast settings; task reassessment does not itself require repeated card discovery or global configuration changes.
- Retry temporary-directory cleanup within a bounded window after runtime configuration checks to tolerate transient Windows file locks without hiding persistent failures.

## 0.1.5

- Prefer employee capability before task settings, including code micro-edits; keep one executor and scoped reuse, replacement cleanup and verification. Add `plan --difficulty micro` with installed-profile inheritance and model-validated task-only `--effort` overrides that require explicit runtime binding when different.

## 0.1.4

- Standardize employee labels as `Employee name · Profession | Topic`, with meaningful optional identifiers and optional avatars; keep tool IDs separate and respect client display limits.
- Add opt-in host-local QMD discovery instructions for employees, skills and experience, with bounded collection scope, embedding-only semantic lookup, source revalidation and a direct-file fallback. QMD remains an external optional dependency.
- Add optional QMD engine setup to the installation wizard and `install --qmd`, with explicit directory, npm/pnpm and backend choices; leave ordinary installation and existing QMD connections unchanged. Reuse QMD's native automatic GPU selection and CPU fallback, and distinguish missing embedding assets from unavailable CUDA system libraries.
- Add a user-controlled Markdown experience lifecycle with candidate previews, explicit approval, conflict-checked updates and scoped local search; reuse existing asset export/import without a new service or dependency.
- Include current experience references in task-plan previews and Markdown assignments, keeping employee capability matching, source verification and actual dispatch under the controller.

## 0.1.3

- Add scoped engineering discipline for code tasks: complete behavior with minimum necessary complexity, justified reuse or additions, change-created cleanup and behavior evidence; assess concrete design burden without line-count gates or routine extra reviewers.

## 0.1.2

- Keep approved employee names visible through dispatch, progress, handoff and acceptance; distinguish task labels, runtime IDs and execution profiles without changing runtime settings or client labels.

## 0.1.1

- Preserve custom model, effort and Fast selections from explicitly supplied prior installation receipts through CLI and wizard upgrades.
- Allow provider-qualified model IDs in portable export/import while retaining validation against traversal, absolute paths and control characters.
- Add preference-preservation, partial override, rollback and portable activation regressions; document external-receipt recovery limits.

## 0.1.0

- Add a Node.js installer and `open-jarvis` executable for modern Codex desktop and CLI, distributed as a GitHub Release tarball without automatic postinstall configuration changes.
- Provide read-only audit and doctor, protected installation backups, guarded upgrades and manifest-based rollback; detect installed-policy drift separately from runtime dispatch.
- Keep models, reasoning effort and Fast editable per role. Recommend GPT-6 Luna/Medium for light work and GPT-6.1 Sol Low/Medium/High for simple, routine and complex work while preserving existing user selections and compatible role keys.
- Use the user-selected controller for routing and final acceptance, with reusable executor and independent reviewer roles, explicit compatibility bindings and runtime verification boundaries.
- Apply the same task routing across skill invocation, subagents and explicitly requested separate tasks; retain Direct work, existing approvals, scoped evidence, soft reassessment and bounded repair/review.
- Require professional capability fit before employee reuse and propose temporary specialists when essential skills or languages are missing; document Agency Agents as a template source and Vercel Skills for focused discovery.
- Add optional development, writing, office and video starter cards, employee search and task-plan previews. Installation defaults to no starter, and task-specific skill bindings may extend card suggestions.
- Add bounded portable export/import for employee cards, skills and curated templates/resources, with user-controlled asset evolution and preservation of user-owned assets and model preferences.
- Fix CRLF role rendering on Windows and preserve unset/inherited Fast preferences during noninteractive upgrades.
- Use English as the primary README, with Chinese and Japanese documentation, a concise quick start, and upgrade/rollback guidance.
- Support npm exec and optional pnpm dlx through the same package smoke assertions while retaining npm and package-lock.json for repository dependencies.
- Automate GitHub Releases after approved dev-to-main merges: check source/version, test one tarball across the CI matrix, bind its SHA and checksum, and verify remote installation. Reject mismatched recovery assets and prevent an older draft from superseding a higher stable version.
