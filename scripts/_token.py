#!/usr/bin/env python3
"""Print the GitHub token from the profile env file. Used by publish.sh."""
import pathlib
import re
import sys

p = pathlib.Path.home() / ".hermes/profiles/coder-super/.env"
m = re.search(r"^(?:GITHUB_TOKEN|GH_TOKEN)=(.*)$", p.read_text(), re.M) if p.exists() else None
token = (m.group(1) if m else "").strip().strip('"').strip("'")
if not token:
    sys.exit("no GitHub token found")
print(token)
