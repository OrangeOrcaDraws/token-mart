# Token Mart

[English](locales/en.md) · [简体中文](locales/zh.md) · [繁體中文](locales/zh-Hant.md) · [日本語](locales/ja.md) · [한국어](locales/ko.md) · [Español](locales/es.md) · [Português (Brasil)](locales/pt-BR.md)

Ask for a token receipt directly in chat. Print a **Konbini** receipt, tape a page into your **Journal**, or clock out with a **Midnight** ticket.

| Konbini · EN | Journal · 中文 | Midnight · 日本語 |
| :---: | :---: | :---: |
| ![Year to date](examples/konbini_en.png) | ![中文年度手账](examples/journal_zh.png) | ![年間の深夜残業票](examples/midnight_ja.png) |

These three examples use the same simulated data.

[Download token-mart v4.7 (ZIP)](https://github.com/OrangeOrcaDraws/token-mart/releases/download/v4.7/token-mart-v4.7.zip)

## Make a receipt in chat

Use the standalone token-mart folder with a harness that supports SKILL.md and local command execution. Keep its scripts, sidecars and assets together. Node 22.15+ and Chrome, Chromium or Edge are recommended. No extra npm package or API key is required.

Attach the ZIP to a compatible harness and ask in one sentence:

> 请把这个压缩包里的 Token Mart 安装成当前工具的个人 Skill，安装成功后读取 SKILL.md，先用中文列出用量单选项，等我选完再生成。

> Install Token Mart from this ZIP as a personal Skill for this harness, then read SKILL.md, show the receipt options and wait for my choice.

If the host needs to reload skills, invoke Token Mart after reloading. The welcome menu uses the chat language. Reply “default” or change just the options you care about. The menu runs before any log scan. A custom cashier line is on by default in chat. Choose offline for a bundled line or off to keep just the cashier.

> Give me a Japanese year-to-date Midnight ticket for DeepSeek. Give the cashier a coffee.

> 用今天的 Codex 记录做张中文便利店小票，GPT 收银，摸摸头，再按数据吐槽一句。

Run directly from the skill folder:

```sh
node scripts/receipt.mjs --menu --lang zh
node scripts/receipt.mjs --source codex --lang zh --range today --theme konbini --tip pat
node scripts/receipt.mjs --source antigravity --lang zh --range ytd --theme journal --full
node scripts/receipt.mjs --help
```

The renderer outputs PNG, standalone HTML and text to ~/Downloads/TokenMart or --out. Pass --chrome for a custom executable. With --html-only or without Chrome, open the offline HTML to save. All sources use the same compact layout. Rank recognized versions by their total estimated API cost over the selected period, highest first, before rounding. Compact shows the top three and folds remaining versions, unidentified entries and unpriced usage into Other Models. Full shows every version in the same order, followed by unpriced entries. If no prices exist, show token counts without a cost ranking. Show auto-review separately at the end when present. Skip empty rows. Use --full for all individual versions and separately numbered anonymous entries. Both layouts use the same totals and estimates. Use --as-of with an ISO timestamp to reproduce a cutoff from local records. Auto cashier follows the highest-estimated-cost recognized model (GPT, Claude, Gemini, DeepSeek, Grok, Qwen). Override with --cashier. Festive Christmas editions activate automatically during Dec 15–31 (override with --holiday auto|xmas|none). The brand always identifies the data source.

| Source | Local evidence |
| --- | --- |
| antigravity | Read-only SQLite, verified on this Mac |
| codex | Current and archived JSONL rollouts, repeated cumulative counters deduplicated within a session, cached and reasoning tokens counted once |
| claude | Claude Code assistant usage by message ID including cache creation and reads |
| deepseek | DeepSeek Harness assistant/message records including compressed JSONL |
| gemini-cli, pi | Synthetic fixtures only, Gemini chat JSON and Pi JSONL |

The first four sources were tested with local histories. Reports reflect recorded data and cannot restore deleted logs or guarantee billing accuracy. Codex skips files modified before the start date for bounded ranges. Copied histories, forks and missing IDs can affect attribution. No automatic cross-source totals. Missing rates are marked explicitly.

### Shared offline pricing

All six sources use the same [LiteLLM catalog](https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json) (Berri AI, MIT, see LICENSE-LiteLLM). The 2026-12-19 snapshot contains 4,796 text endpoints, including provider variants. Each gzip row stores the input threshold, input, output, cache read and cache write prices in USD per million tokens. The source URL, date and SHA-256 are inside the snapshot. Repository maintainers can refresh it with `python3 scripts/build_rates.py` or supply a downloaded upstream JSON, then run tests and package a new ZIP. The installed Skill never refreshes its own table.

Exact IDs take priority over known suffix normalization. Verified OpenAI rates take precedence. The remaining lookups use LiteLLM and then legacy local fallbacks. Estimates use standard text prices, including [Gemini 3.8 Flash introductory prices](https://aistudio.google.com/docs/pricing#gemini-3.8-flash) and [DeepSeek peak rates](https://api-docs.deepseek.com/quick_start/pricing/). No historical price reconstruction, off-peak adjustment, modality premiums or tool charges.

Run `node scripts/receipt.mjs --source codex --range ytd --audit` for coverage without rendering. Missing public prices can be checked by the host on official sites. Pass verified flat USD rates once with --rates as documented in SKILL.md. Rates never overwrite known prices. Internal labels remain anonymous in the public audit and are excluded from estimates when unresolved.

For Codex, [OpenAI Standard API prices](https://developers.openai.com/api/docs/pricing?latest-pricing-expanded=true) checked 2026-12-19 cover GPT-6/6.2/6.3 Astra, GPT-6.1/6.2 Sol, GPT-6.1 Terra and GPT-6 Luna. Each request above 272,000 input tokens including cached input uses long rates. Cached reads are a subset of input. Estimates assume standard service, with no added retention charges, priority premiums or discounts. Auto-review remains unpriced. Totals include recorded service tokens. Estimates are not subscription bills. For missing public prices the Skill can check official sources in chat. The renderer itself stays offline.

The scripts parse logs locally. --summary prints only aggregates and receipt labels. The default chat roast uses the current conversation model and --comment, so the summary can enter a hosted model context. Direct CLI rendering uses offline lines unless --comment or --no-comment is supplied. Keep real output private. Package only the allowlisted files in scripts/package.py. Never install or share a development directory containing work files.

## Make a receipt

Choose **Today**, **7D**, **30D**, or **Session**. The daily ranges use local calendar dates. Session covers the latest conversation with recorded model usage, including linked workers. Last activity comes from the most recent usage record in the selected range.

For an annual card choose **Year to date** or a previous calendar year with local records. Use any regular range button to leave annual mode. The selected window ends today or on December 31 for past years. First and last record dates indicate the observed span. Missing history cannot be reconstructed. Records without a step timestamp may use the trajectory timestamp or database modification time.

Active days count distinct local dates. Sessions count distinct root conversations. The separate most-used model, peak day and busiest month metrics still measure tokens. The earliest period wins ties. Night usage covers 00:00 up to 05:00 local time. Annual badges prioritize at least half of usage at night, then 80% cache hits, one million tokens, seven active days and finally first steps.

**Fun tip** starts off. Pick a percentage, head pat, coffee, day off, extra tokens or an explicit no-tip response. Nothing is charged or added to the estimate. Gemini picks a local line from the same snapshot for the panel, PNG and text. Changing the theme keeps the line.

Switch between the seven languages above to localize the panel, card, and text version. Enter a **Name / @handle** (up to 24 characters) to sign your card. The panel stores the name in your browser's local storage. For an anonymous card, leave the field blank. The **Credit** button adds a small agy-receipt footer and is off by default.

The PNG is 880 px wide. In the desktop WebView, copying failed and the save notice did not prove that a file was written. Use the chat renderer above.

**Est. API cost** applies bundled USD rates, including cache pricing where available. The cache line shows the estimated savings already accounted for in that price. Unknown names are anonymized and still contribute to the token total. A partial estimate includes priced records only, including for cache savings. Unpriced rows remain visible. If your subscription covered all usage in the selected range, turn on **Covered by subscription** to show $0.00 in extra charges. Refreshing or reloading usage clears this confirmation. The panel reads usage records and estimates API cost. It has no billing data. The preview images use sample data.

## Privacy

The sidecar reads local SQLite files in read-only mode and serves the panel over loopback. There are no network calls, analytics, external fonts, or npm packages. Prompts, conversation titles, IDs, and full paths are never returned by the API. **Hide project names** is on at launch. Toggling it off shows folder basenames locally below the card and the PNG always excludes them. Anyone with access to the running local server can query its aggregate usage and opt in to those basenames.

## Develop

```sh
node --test
node sidecars/receipt_panel/main.mjs
```

The second command serves the same panel at `http://127.0.0.1:4173/` for local QA. The panel is for development in the source checkout.

The SQLite/protobuf parser, retry deduplication, model map, and offline rate snapshot are adapted from [ahmetdotsh/agy-usage](https://github.com/ahmetdotsh/agy-usage), copyright 2026 Ahmet Sahin, under the MIT License. Neon uses the [Gemini API standard rate](https://ai.google.dev/gemini-api/docs/pricing#gemini-4-neon). Gemini-chan artwork supplied by OrangeOrcaDraws.

[MIT License](LICENSE)
