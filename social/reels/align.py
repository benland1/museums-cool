import subprocess,json,re,sys
from pocketsphinx import Decoder
import pocketsphinx
W={"raft-of-the-medusa":"louvre","starry-night-rhone":"orsay","magpie":"orsay","night-watch":"rijks","milkmaid":"rijks","fortune-teller":"met","red-boy":"met"}
for k,mu in W.items():
    s=open(f'/home/claude/museums-cool/{mu}/narration.js').read(); m=re.search(r"'?%s'?:\s*(\"(?:[^\"\\]|\\.)*\"|'(?:[^'\\]|\\.)*')"%k,s); t=m.group(1)[1:-1]
    a=f'/home/claude/museums-cool/{mu}/audio/{k}.mp3'
    pcm=subprocess.run(['ffmpeg','-v','error','-i',a,'-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout
    d=Decoder(samprate=16000,loglevel='FATAL')
    ws=re.sub(r'\b1816\b','eighteen sixteen',t); ws=re.sub(r'\b1868\b','eighteen sixty eight',ws); ws=re.sub(r'\b1642\b','sixteen forty two',ws); ws=re.sub(r'\b1715\b','seventeen fifteen',ws)
    ws=re.sub(r"[^a-zA-Zéèôç' ]",' ',ws.lower().replace("’","'")).split()
    ok=[w for w in ws if d.lookup_word(w)]; miss=[w for w in ws if not d.lookup_word(w)]
    al=''
    for w in miss: d.add_word(w,{'géricault':'ZH EH R IH K OW','rhône':'R OW N','gogh':'G AO K','vermeer':'V ER M IH R','banninck':'B AE N IH NG K','cocq':'K AA K','goya\'s':'G OY AH Z','goya':'G OY AH','lazuli':'L AE Z UH L IY','lapis':'L AE P IH S','delacroix':'D EH L AH K W AA','monet':'M OW N EY','frans':'F R AA N S','rembrandt':'R EH M B R AE N T','arles':'AA R L','impressionism':'IH M P R EH SH AH N IH Z AH M','gaslight':'G AE S L AY T'}.get(w,'AH'),False)
    d.reinit_feat() if False else None
    d.set_align_text(' '.join(ws)); d.start_utt(); d.process_raw(pcm,full_utt=True); d.end_utt()
    r=[(g.word,round(g.start_frame/100,2),round((g.end_frame+1)/100,2)) for g in d.seg() if not g.word.startswith('<') and g.word!='(NULL)']
    sil=subprocess.run(['ffmpeg','-i',a,'-af','silencedetect=n=-36dB:d=0.2','-f','null','-'],capture_output=True,text=True).stderr
    S=[tuple(map(float,x)) for x in zip(re.findall(r'silence_start: ([\d.]+)',sil),re.findall(r'silence_end: ([\d.]+)',sil))]
    print('##',k,'len',round(len(pcm)/32000,2),'missing',miss); print(' '.join(f'{w}@{a}' for w,a,b in r)); print('sil',[(round(a,2),round(b,2)) for a,b in S])
