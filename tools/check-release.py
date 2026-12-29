"""Check publishing boundaries independently of the website's visual design."""
from pathlib import Path
import subprocess

domain = 'mongwoilabs.me'
if Path('CNAME').read_text().strip() != domain:
    raise SystemExit('Unexpected custom domain')
config = Path('_config.yml').read_text().splitlines()
if f'url: https://{domain}' not in config or 'baseurl: ""' not in config:
    raise SystemExit('Unexpected Pages origin or root path')
if '{{ site.github.build_revision }}' not in Path('release.txt').read_text():
    raise SystemExit('Missing branch release marker')

tracked = subprocess.check_output(['git', 'ls-files', '-z']).decode().split('\0')
for name in filter(None, tracked):
    path = Path(name)
    if path.is_symlink() or not path.is_file():
        raise SystemExit(f'Expected a regular tracked file at {name}')
print('Verified custom domain, release marker and regular files')
