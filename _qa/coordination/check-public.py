#!/usr/bin/env python3
from pathlib import Path
import re, subprocess
root=Path(__file__).resolve().parents[2]
config=(root/'_config.yml').read_text()
excluded=set(re.findall(r'^  - ([\w.-]+)$',config,re.M))
required={'AGENTS.md','CASTLE-MASTER-INDEX.md','CASTLE-AUDIT-SPRINT.md','_qa','docs','antigua','studio','studio-next','studio-v8'}
assert required <= excluded, required-excluded
files=subprocess.check_output(['git','-C',str(root),'ls-files'],text=True).splitlines()
for f in files:
 if f.endswith('.md') and f.split('/')[0] not in excluded:
  raise SystemExit('Unexcluded documentation: '+f)
print('Public deployment exclusions verified for all tracked Markdown and historical directories')
