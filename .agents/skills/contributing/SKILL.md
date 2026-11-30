---
name: contributing
description: Use when creating branches, managing worktrees, writing commits, opening Pull Requests, posting PR/issue comments, or deploying changes in this repository. Covers branching, worktrees, and deployment workflow, commitlint textemoji commit format, and agent attribution footers.
---

# Contributing

## Branching, Worktrees, & Deployment Workflow

- **Default to a Pull Request:** Always work on a branch (or worktree), push it, and open a Pull Request. Pushing or triggering builds directly on `main` (including unverified changes) is only allowed when the user explicitly asks for it.
- **Branch naming:** Always create branches using `<prefix>/<branch_name>` (e.g., `feat/update-design`, `fix/nav-overflow`, `nick/experiment`), where `<prefix>` can be whatever descriptive prefix fits.
- After opening a Pull Request, check for merge conflicts; if they exist, resolve them against `main` and push.
- Verify both GitHub Actions CI (`npm run lint`, `npm run typecheck`, `npm run build`) and the Cloudflare Workers Preview deployment before merging to `main`.
- Merging to `main` triggers Cloudflare Workers Builds to deploy `surj-homepage` to `surjikal.com`.
- **Worktree cleanup:** When working in a git worktree, delete/clean up the worktree (`git worktree remove <path>` / `git worktree prune`) and remove the merged local branch (`git branch -d <branch>`) after the PR is merged.

## Commit Format

- **Enforced by:** `commitlint` (`commitlint.config.mjs`) via `.githooks/commit-msg` and GitHub Actions CI (conventional commit format + max 72 characters).
- **Format (agents):** `<type>: <textemoji> <short fun lowercase summary>` (max 72 characters).
- **Textemoji required (agents only):** Every agent-authored commit subject must include a kaomoji / textemoji from [references/textemojis.md](references/textemojis.md) (1,726 options from [textemoji.org](https://www.textemoji.org/)). **Read a random section of `references/textemojis.md` and pick a varied one** — avoid repeating recent `git log` textemojis or defaulting to the same few. Not enforced by `commitlint` so human commits without textemojis are allowed.
- **PR titles/subjects:** Do not need textemojis — textemojis are only for agent-authored commit messages.
- **Allowed types:** `feat`, `fix`, `docs`, `chore`, `ci`, `refactor`, `style`, `perf`, `test`, `build`, `revert`.
- **Example:** `feat: (づ｡◕‿‿◕｡)づ add shiny new thing`
- **Commit body as LLM work log:** Use commit bodies to persist decisions, architectural choices, trade-offs, rejected alternatives, and non-obvious context so git history serves as a durable work log for future LLMs. Write densely and directly for LLM consumers (no human-oriented prose needed), and **never include private, secret, or sensitive information** — this repository is public.

## Agent Attribution Footer

- Always include a footer formatted as `<verb> <harness> / <model>` when writing PRs or comments:
  - **PRs:** `vibed with <harness> / <model>`
  - **Comments:** `roasted by <harness> / <model>`
- Precede the footer with a horizontal rule (`---`) when there is body content above it.
