---
name: token-mart
description: "Make a local token usage receipt or annual journal PNG for Codex, Claude Code, Antigravity, DeepSeek Harness, Gemini CLI or Pi. Use for 用量小票、算力便利店、年度手账、Token 战报、トークンレシート or a personalized cashier roast, 토큰 영수증, recibo de tokens, recibo de uso da IA, 用量收據."
---

# Token Mart

Use Node 22.15+ from the folder containing this file. Work in the current chat.

Choose the requested output language first, then the chat language. Use en for English, zh for Simplified Chinese, zh-Hant for Traditional Chinese (including zh-TW and zh-HK), ja for Japanese, ko for Korean, es for Spanish and pt-BR for Brazilian Portuguese. Use the exact tag in generated content and commands. Write original text in the selected language, keeping product names intact.

## Welcome and selection

After installing in the current conversation, verify this folder is usable, then show the menu immediately. If the host only discovers skills later, show it on the first invocation. Never claim installation based only on receiving a ZIP.

For each new receipt request, run `node scripts/receipt.mjs --menu --lang TAG` (replace TAG with the chosen tag) using the conversation language (en, zh, zh-Hant, ja, ko, es, pt-BR, fallback en). Show the result as a single chat message. Identify the current harness as the source. If unknown, include one short source question in the same message. Use the requested output language if specified. Never ask about language or avatars by default. Preserve any choices already supplied. Wait for a reply before reading logs or rendering. Skip this step for an explicit “use defaults”, “直接出图”, or a revision to the current receipt. Never ask twice after the user selects.

Accept plain language, short replies and just “默认”, “預設”, “default”, “おまかせ”, “기본값”, “por defecto” or “padrão”. Merge the answer with explicit choices. Default to the current harness, today, compact Konbini, anonymous, automatic cashier, hidden tip and one personalized roast. Show only the menu for an options-only request.

## Translate the answer

- Select a single --source from codex, claude, antigravity, deepseek, gemini-cli, pi. Never silently combine histories or switch sources.
- --range today, 7d, 30d, session, ytd or a recorded prior year. --theme konbini, journal or midnight. --lang en, zh, zh-Hant, ja, ko, es or pt-BR. For every source, rank versions by total estimated API cost for the selected period, highest first. Compact shows the three highest estimates and combines remaining and unpriced entries under Other Models. Full shows all versions in descending estimated cost, with unpriced entries last. If all prices are unavailable, show usage without a cost ranking. Auto-review is always separate when present and never occupies a ranked slot. Empty rows disappear. Use --full for all individual versions (unidentified entries are numbered), --name only for a supplied nickname and --covered only after explicit confirmation of full subscription coverage.
- Pick one --tip from pat, coffee, holiday, tokens, 15%, 20%, 25%, none. Omit --tip to hide the row. Explicit “不给小费” shows none. These are purely cosmetic. --cashier defaults to auto. Honor explicit GPT, Gemini, Claude, DeepSeek, Grok, Qwen or off. --holiday defaults to auto (festive Christmas edition during Dec 15–31); honor explicit xmas or none.
- Default roast: first run the selected command with --summary --no-comment. Use only its aggregate statistics and selected treat to write one gentle original line in the current conversation. Keep it within 26 Chinese, Japanese or Korean characters or 54 English, Spanish or Portuguese characters. Pass as a safely quoted --comment argument. Avoid names, invented events and precise numbers likely to change between reads. Never launch another model or load raw logs into the conversation. The current harness may be hosted. For offline or private use, omit --comment and skip the summary to use bundled lines. For no roast, use --no-comment and skip the summary. Keep the cashier visible unless explicitly disabled.

## Pricing checks

All sources use one offline LiteLLM text-rate snapshot plus verified overrides. For an ordinary roast, inspect the missing-token list on stderr of --summary --no-comment. For other requests run --audit before rendering, unless the user requested offline operation. --audit returns a cutoff you can reuse with --as-of. Skip web search when no eligible prices are missing.

For each missing public model, use the current harness web search if available and permitted. Use official vendor pricing only. Search only the public provider and model names. Never send usage, logs, timestamps, file paths, prompts, private deployments, unknown IDs or internal variants. Never price codex-auto-review or unidentified service entries by analogy. A user asking for local-only processing skips all network checks.

When a single Standard USD text rate is confirmed, add --rates with one safely quoted JSON object to this render only. The exact missing public ID maps to [input,output,cacheRead,cacheWrite] in USD per million tokens. Use null for unspecified cache prices. Never treat an unknown charge as free. Example syntax with a fictitious ID: `--rates '{"gpt-999-sol":[2,10,0.1,2.5]}'`. Only supply flat rates that apply to the selected records. If the applicable tier, provider or model is ambiguous, leave it unpriced. No changes to files, Skill settings or future prices. Cite official links for temporary prices in chat and check stderr again after rendering. If search is unavailable, proceed with offline rates and disclose any remaining gaps. Mention that totals include unpriced tokens and dollar figures exclude them. Use --full for exact versions.

## Deliver

Render once, for example `node scripts/receipt.mjs --source codex --range 7d --lang zh --theme journal --tip pat --comment '你摸的是我的头，还是刷新键？'`. Use --out for a requested folder, otherwise ~/Downloads/TokenMart. Return the PNG link, source and period. Report partial reads, missing rates or empty ranges honestly. If Chrome is unavailable, provide the offline HTML and its Save PNG action. Keep real data private and never publish it.
