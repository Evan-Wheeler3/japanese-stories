"""Generate draft line audio and measured timing using a local VOICEVOX server."""
import argparse, json, pathlib, urllib.request, urllib.parse, wave, re
p=argparse.ArgumentParser()
p.add_argument('episode',type=pathlib.Path)
p.add_argument('--speakers',type=pathlib.Path,required=True)
p.add_argument('--base',default='http://127.0.0.1:50021')
p.add_argument('--out',type=pathlib.Path,required=True)
p.add_argument('--dialogue',default='dialogue.json',help='dialogue file in the episode folder, e.g. dialogue.kana-draft.json')
p.add_argument('--ids',default='',help='comma-separated line IDs to generate (default: all)')
p.add_argument('--speed',type=float,default=1.0,help='speedScale; learner pacing uses about 0.85')
p.add_argument('--phrase-gap',type=float,default=0.0,help='seconds of silence added between accent phrases (word groups) that have no pause')
a=p.parse_args()
def post(path,params,body=b''):
    req=urllib.request.Request(a.base+path+'?'+urllib.parse.urlencode(params),data=body,headers={'Content-Type':'application/json'})
    with urllib.request.urlopen(req,timeout=180) as r: return r.read()
RUBY=re.compile(r'\{([^{}|]+)\|([^{}|]+)\}')
lines=json.loads((a.episode/a.dialogue).read_text(encoding='utf-8'))['lines']
if a.ids: lines=[l for l in lines if l['id'] in {int(i) for i in a.ids.split(',')}]
def spoken(line):
    # 'tts' (optional): exact text for the engine when the kana reading parses badly, e.g. はい。二百円です。,
    # where に in にひゃく is read as a particle. It must say the reviewed reading.
    if 'tts' in line: return line['tts']
    # With furigana markup, synthesise the reviewed reading so the engine cannot misread kanji.
    text=RUBY.sub(lambda m:m.group(2),line['jaRuby']) if 'jaRuby' in line else line['ja']
    # Spaces between word groups (わかちがき) are for captions only: as speech they become pauses.
    # Spaces after sentence punctuation are kept, so earlier approved audio is unchanged.
    return re.sub(r'(?<![、。！？…!?])\s+','',text)
speakers=json.loads(a.speakers.read_text())
a.out.mkdir(parents=True,exist_ok=True)
timing=[]
for line in lines:
    # A speaker is a VOICEVOX style ID, or {"id": 11, "speed": 0.9, "gap": 0.1, "intonation": 1.3, "pitch": 0.0}
    # to override --speed / --phrase-gap and set intonationScale / pitchScale for that character.
    cfg=speakers[line['speaker']]
    cfg=cfg if isinstance(cfg,dict) else {'id':cfg}
    speaker=cfg['id']
    if not isinstance(speaker,int): raise ValueError('Speaker IDs must be integers')
    stem=f"line-{line['id']:03d}"
    query=json.loads(post('/audio_query',{'text':spoken(line),'speaker':speaker}))
    # 'kana' (optional): AquesTalk-style kana with the accent marked, e.g. ドーイタシマ'シテ, when the engine's pitch accent is wrong.
    # It must say the same words as the line; lines without it are synthesised exactly as before.
    if 'kana' in line: query['accent_phrases']=json.loads(post('/accent_phrases',{'text':line['kana'],'speaker':speaker,'is_kana':'true'}))
    query['speedScale']=float(cfg.get('speed',a.speed))
    if 'intonation' in cfg: query['intonationScale']=float(cfg['intonation'])
    if 'pitch' in cfg: query['pitchScale']=float(cfg['pitch'])
    gap=float(cfg.get('gap',a.phrase_gap))
    if gap>0:
        # Learner pacing: a short silence between word groups so each one can be heard and repeated.
        for phrase in query['accent_phrases'][:-1]:
            if not phrase.get('pause_mora'):
                phrase['pause_mora']={'text':'、','consonant':None,'consonant_length':None,'vowel':'pau','vowel_length':gap,'pitch':0.0}
    audio=post('/synthesis',{'speaker':speaker},json.dumps(query).encode())
    wav=a.out/(stem+'.wav')
    wav.write_bytes(audio)
    with wave.open(str(wav),'rb') as w: duration=w.getnframes()/w.getframerate()
    start=float(line['start'])
    if start+duration>float(line['end']): raise ValueError(f"{stem} exceeds draft scene window; retime screenplay")
    # VOICEVOX query durations are estimates, not forced alignment.
    cursor=float(query.get('prePhonemeLength',0))
    mouth=[];moras=[]
    for phrase in query['accent_phrases']:
        for mora in phrase['moras']+([phrase['pause_mora']] if phrase.get('pause_mora') else []):
            c=float(mora.get('consonant_length') or 0)
            v=float(mora.get('vowel_length') or 0)
            if mora is not phrase.get('pause_mora'): moras.append({'text':mora.get('text',''),'start':cursor,'end':cursor+c+v})
            cursor+=c
            vowel=mora.get('vowel','')
            if vowel in ('a','i','u','e','o') and v>0:
                mouth.append({'start':cursor,'end':cursor+v,'shape':vowel})
            cursor+=v
    estimated=cursor+float(query.get('postPhonemeLength',0))
    if estimated>0:
        ratio=duration/estimated
        for m in mouth+moras: m['start']*=ratio; m['end']*=ratio
    timing.append({'id':line['id'],'speaker':line['speaker'],'ja':line['ja'],'en':line['en'],'start':start,'end':start+duration,'audio':stem+'.wav','duration':duration,'spoken':spoken(line),'mouth':mouth,'moras':moras})
    (a.out/(stem+'.query.json')).write_text(json.dumps(query,ensure_ascii=False,indent=2),encoding='utf-8')
(a.out/'timing.json').write_text(json.dumps({'status':'draft-unreviewed','alignment':'estimated-from-synthesis-query','lines':timing},ensure_ascii=False,indent=2),encoding='utf-8')
print(f'Generated {len(timing)} draft lines in {a.out}')
