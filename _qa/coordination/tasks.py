#!/usr/bin/env python3
"""Shared task claims via Git refs; no force pushes, no secrets."""
import argparse, json, pathlib, re, subprocess, sys, datetime
ROOT=pathlib.Path(__file__).resolve().parents[2]
def git(*args,check=True):
 return subprocess.run(['git','-C',str(ROOT),*args],text=True,capture_output=True,check=check)
def codes(): return re.findall(r'^- ([A-T]\d{2}) ·', (ROOT/'CASTLE-MASTER-INDEX.md').read_text(),re.M)
def ref(code): return 'refs/heads/coordination/claim/'+code

def main():
 p=argparse.ArgumentParser();p.add_argument('action',choices=['status','claim','release']);p.add_argument('code',nargs='?');p.add_argument('--agent');p.add_argument('--remote',default='origin');a=p.parse_args()
 if a.remote=='origin' and 'emmanuelhcastillo-blip/castle-photography-web' not in git('remote','get-url','origin').stdout: p.error('wrong repository')
 if a.action=='status':
  r=git('ls-remote','--heads',a.remote,'refs/heads/coordination/claim/*');print(r.stdout,end='');return
 if a.code not in codes():p.error('unknown task code')
 if not a.agent or not re.fullmatch(r'[A-Za-z0-9_.-]{1,64}',a.agent):p.error('valid --agent required')
 target=ref(a.code)
 if a.action=='claim':
  tree=git('rev-parse','HEAD^{tree}').stdout.strip();msg=json.dumps({'code':a.code,'agent':a.agent,'utc':datetime.datetime.now(datetime.timezone.utc).isoformat()})
  commit=git('-c','user.name=Castle coordination','-c','user.email=castle-automation@users.noreply.github.com','commit-tree',tree,'-m',msg).stdout.strip()
  r=git('push','--force-with-lease='+target+':',a.remote,commit+':'+target,check=False)
 else:
  r=git('ls-remote',a.remote,target);sha=r.stdout.split()[0] if r.stdout.strip() else None
  if not sha:p.error('no active claim')
  git('fetch',a.remote,target);owner=json.loads(git('show','-s','--format=%B',sha).stdout)
  if owner['agent']!=a.agent:p.error('claim belongs to another agent')
  r=git('push','--force-with-lease='+target+':'+sha,a.remote,':'+target,check=False)
 print(r.stdout+r.stderr,end='');sys.exit(r.returncode)
if __name__=='__main__':main()
