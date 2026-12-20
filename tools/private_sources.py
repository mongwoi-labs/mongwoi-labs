"""Owner-only GitHub visibility utility. No writes unless --apply and confirmed.

Run with Python 3.10+ and gh authenticated on your own computer.
  python tools/private_sources.py
  python tools/private_sources.py --apply
  python tools/private_sources.py --apply --only REPOSITORY_NAME

Only edits the private field. Never deletes, rewrites, forks, changes licences,
updates Pages settings, prints credentials or automatically makes code public.
Public forks and previously downloaded copies can remain public.
"""
import argparse
import json
import subprocess
import sys
import time
from urllib.parse import urlsplit
from urllib.request import urlopen

OWNER = "mongwoi-labs"


def api(path, *args):
    command = ["gh", "api", "--hostname", "github.com", path, *args]
    return json.loads(subprocess.check_output(command, text=True))


def public_site(repo):
    settings = api(repo + "/pages")
    url = settings["html_url"]
    if not settings.get("public") or urlsplit(url).scheme != "https":
        raise RuntimeError(f"Cannot verify public HTTPS Pages for {repo}.")
    with urlopen(url, timeout=20) as response:
        if response.status != 200 or not response.read(1):
            raise RuntimeError(f"Page unavailable at {url}")
    return url


def eligible(item):
    return (item["owner"]["login"] == OWNER and item["visibility"] == "public"
            and not item["fork"] and not item["archived"]
            and item["permissions"].get("admin", False))


def apply(item):
    repo = "repos/" + item["full_name"]
    current = api(repo)
    if (not eligible(current) or current["id"] != item["id"]
            or current["has_pages"] != item["has_pages"]):
        raise RuntimeError("Repository state changed. Review the inventory again.")
    url = public_site(repo) if current["has_pages"] else None
    print("Making private", item["full_name"], flush=True)
    api(repo, "--method", "PATCH", "-F", "private=true")
    updated = api(repo)
    if updated["visibility"] != "private":
        raise RuntimeError("Private visibility could not be verified.")
    if url:
        for delay in (0, 5, 15):
            time.sleep(delay)
            if public_site(repo) != url:
                raise RuntimeError("Pages URL changed. Check Pages settings immediately.")
    print("Verified private", item["name"], url or "")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--apply", action="store_true")
    parser.add_argument("--only", action="append", help="Restrict to one name. Repeatable.")
    args = parser.parse_args()
    account = api("user")
    if account["login"] != OWNER:
        raise RuntimeError("Use the repository owner's GitHub CLI account.")
    plan = (account.get("plan") or {}).get("name", "unknown")
    print("GitHub account", OWNER, "plan", plan)
    repos = []
    page = 1
    while True:
        batch = api(f"user/repos?affiliation=owner&per_page=100&page={page}")
        repos.extend(batch)
        if len(batch) < 100:
            break
        page += 1
    selected = []
    for item in repos:
        name = item["name"]
        if args.only and name not in args.only:
            continue
        if not eligible(item):
            status = "skip (fork, archived, already private or unavailable)"
        elif item["has_pages"] and plan != "pro":
            status = "skip (cannot confirm private-source Pages support)"
        else:
            status = "candidate with public Pages" if item["has_pages"] else "candidate"
            selected.append(item)
        print(name, status)
    if not args.apply or not selected:
        print("No changes made.")
        return
    print("Public stars and watchers can be lost. Public forks may detach.")
    print("README files stay in Git. A private profile README disappears from the public profile.")
    print("Pages sites may briefly republish. The tool stops on failed verification.")
    print("Change only these repositories:", ", ".join(r["name"] for r in selected))
    if input("Type PRIVATE to continue: ") != "PRIVATE":
        return
    for item in sorted(selected, key=lambda r: (r["name"] == OWNER, r["has_pages"])):
        apply(item)


if __name__ == "__main__":
    try:
        main()
    except (RuntimeError, OSError, KeyError, subprocess.CalledProcessError) as exc:
        sys.exit(f"Stopped. Check the last repository and its Pages site before continuing. {exc}")
