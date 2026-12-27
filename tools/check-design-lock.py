"""Check every published input, fallback page and validator against the reviewed release."""
import json
from pathlib import Path
import subprocess
import sys

def git(*args):
    return subprocess.check_output(['git',*args],text=True).strip()

manifest=Path('design-lock.json')
expected=json.loads(manifest.read_text(encoding='utf-8'))
# Only non-published documentation is exempt. New pages and files fail closed.
non_ui={'README.md','DESIGN_LOCK.md','AGENTS.md','PROJECT_STATUS.md','LICENSE',
        'design-lock.json','.gitignore'}
tracked=set(git('ls-files').splitlines())
required={p for p in tracked if p not in non_ui and not p.startswith('notes/')}
required.update({'index.html','assets/style.css','assets/site.js','site/build.mjs',
                 'site/showcase.mjs','site/products.mjs','tools/check-design-lock.py',
                 'tools/snapshot.mjs','tests/browser.py','tests/site.test.mjs','CNAME',
                 '.github/workflows/pages.yml','_config.yml','release.txt'})
bad=set(expected)^required
for name in required.intersection(expected):
    path=Path(name)
    if path.is_symlink() or not path.is_file() or git('hash-object','--',name)!=expected[name]:
        bad.add(name)
if bad:
    sys.exit('Design lock mismatch. Founder review required for '+', '.join(sorted(bad)))
print('Design lock verified for',len(expected),'files')
