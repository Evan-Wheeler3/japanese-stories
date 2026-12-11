"""Generate draft line audio and measured timing using a local VOICEVOX server."""
import argparse, json, pathlib, urllib.request, urllib.parse, wave
from episode_contract import load_episode, load_speakers
p=argparse.ArgumentParser()
p.add_argument('episode',type=pathlib.Path)
p.add_argument('--speakers',type=pathlib.Path,required=True)
p.add_argument('--base',default='http://127.0.0.1:50021')
p.add_argument('--out',type=pathlib.Path,required=True)
a=p.parse_args()
def post(path,params,body=b''):
    req=urllib.request.Request(a.base+path+'?'+urllib.parse.urlencode(params),data=body,headers={'Content-Type':'application/json'})
    with urllib.request.urlopen(req,timeout=180) as r: return r.read()
payload, episode_duration = load_episode(a.episode)
lines=payload['lines']
speakers=load_speakers(a.speakers,lines)
a.out.mkdir(parents=True,exist_ok=True)
timing=[]
for line in lines:
    speaker=speakers[line['speaker']]
    stem=f"line-{line['id']:03d}"
    query=json.loads(post('/audio_query',{'text':line['ja'],'speaker':speaker}))
    query['speedScale']=1.0
    audio=post('/synthesis',{'speaker':speaker},json.dumps(query).encode())
    wav=a.out/(stem+'.wav')
    wav.write_bytes(audio)
    with wave.open(str(wav),'rb') as w: duration=w.getnframes()/w.getframerate()
    start=float(line['start'])
    if start+duration>float(line['end']): raise ValueError(f"{stem} exceeds draft scene window; retime screenplay")
    # VOICEVOX query durations are estimates, not forced alignment.
    cursor=float(query.get('prePhonemeLength',0))
    mouth=[]
    for phrase in query['accent_phrases']:
        for mora in phrase['moras']+([phrase['pause_mora']] if phrase.get('pause_mora') else []):
            c=float(mora.get('consonant_length') or 0)
            v=float(mora.get('vowel_length') or 0)
            cursor+=c
            vowel=mora.get('vowel','')
            if vowel in ('a','i','u','e','o') and v>0:
                mouth.append({'start':cursor,'end':cursor+v,'shape':vowel})
            cursor+=v
    estimated=cursor+float(query.get('postPhonemeLength',0))
    if estimated>0:
        ratio=duration/estimated
        for m in mouth: m['start']*=ratio; m['end']*=ratio
    timing.append({'id':line['id'],'speaker':line['speaker'],'ja':line['ja'],'en':line['en'],'start':start,'end':start+duration,'audio':stem+'.wav','mouth':mouth})
    (a.out/(stem+'.query.json')).write_text(json.dumps(query,ensure_ascii=False,indent=2),encoding='utf-8')
(a.out/'timing.json').write_text(json.dumps({'status':'draft-unreviewed','alignment':'estimated-from-synthesis-query','episode_duration':episode_duration,'lines':timing},ensure_ascii=False,indent=2),encoding='utf-8')
print(f"Generated {len(timing)} draft lines ({episode_duration:g}s episode) in {a.out}")
