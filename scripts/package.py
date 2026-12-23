"""Build the portable skill with a public-file allowlist."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import sys
root = Path(__file__).resolve().parents[1]
files = ['SKILL.md','LICENSE','README.md','scripts/receipt.mjs','scripts/sources.mjs','scripts/menu.mjs','scripts/package.py']
files += ['locales/'+tag+'.md' for tag in 'en zh zh-Hant ja ko es pt-BR'.split()]
files += ['LICENSE-LiteLLM','sidecars/receipt_panel/litellm.json.gz','sidecars/receipt_panel/rates.mjs']
files += ['assets/'+name+'.png' for name in ['GPT','Claude','DeepSeek','gemini-chibi','Grok','Qwen']]
files += ['sidecars/receipt_panel/'+name+'.mjs' for name in ['usage_reader','receipt','card','copy','checkout']]
files += ['examples/'+n+'.png' for n in ['konbini_en','journal_zh','midnight_ja']]
out = Path(sys.argv[1])
out.parent.mkdir(parents=True,exist_ok=True)
with ZipFile(out,'x',compression=ZIP_DEFLATED) as package:
    for name in files:
        package.write(root/name,'token-mart/'+name)
with ZipFile(out) as package:
    assert package.testzip() is None
    assert all(str(Path.home()).encode() + b'/' not in package.read(name) for name in package.namelist())
print(out.resolve())
