import json, subprocess, sys
from pathlib import Path
lock = json.loads(Path('design-lock.json').read_text())
failed = []
for path, expected in lock.items():
    p = Path(path)
    actual = subprocess.check_output(['git','hash-object',path], text=True).strip() if p.is_file() else 'missing'
    if actual != expected:
        failed.append(path)
if failed:
    sys.exit('Design lock mismatch; founder review required: ' + ', '.join(failed))
print('Design lock verified: ' + str(len(lock)) + ' protected files')
