import argparse,json,urllib.request,urllib.parse,pathlib
p=argparse.ArgumentParser()
p.add_argument('--speaker',type=int)
p.add_argument('--list',action='store_true')
p.add_argument('--base',default='http://127.0.0.1:50021')
a=p.parse_args()
def call(path,data=None):
    req=urllib.request.Request(a.base+path,data=data,headers={'Content-Type':'application/json'})
    with urllib.request.urlopen(req,timeout=120) as r:
        return r.read()
if a.list:
    print(json.dumps(json.loads(call('/speakers')),ensure_ascii=False,indent=2))
    raise SystemExit
if a.speaker is None: p.error('--speaker required')
root=pathlib.Path(__file__).parent
out=root/'auditions'/str(a.speaker)
out.mkdir(parents=True,exist_ok=True)
for line in json.loads((root/'audition.json').read_text()):
    q=urllib.parse.urlencode({'text':line['ja'],'speaker':a.speaker})
    query=json.loads(call('/audio_query?'+q,b''))
    (out/(line['id']+'.query.json')).write_text(json.dumps(query,ensure_ascii=False,indent=2))
    (out/(line['id']+'.wav')).write_bytes(call('/synthesis?'+urllib.parse.urlencode({'speaker':a.speaker}),json.dumps(query).encode()))
print(out)
