from pathlib import Path
ROOT=Path(__file__).resolve().parent
out=[]
def key(name,body):
 out.append('@keyframes '+name+' {'+body+'}')
 out.append('@keyframes '+name+'-alt {'+body+'}')
for i in range(1,6):
 start=(i-1)*20;end=i*20-.05
 body=''
 if start:body+='0%,'+str(start-.05)+'%{opacity:.48;transform:scale(1);filter:brightness(.8)}'
 body+=f'{start}%,{end}%{{opacity:1;transform:scale(1.08);filter:brightness(1.2) drop-shadow(0 0 9px #f2e1aa55)}}'
 if i<5:body+=f'{i*20}%,99.99%{{opacity:.48;transform:scale(1);filter:brightness(.8)}}'
 body+='100%{opacity:'+('1' if i==1 else '.48')+';transform:scale('+('1.08' if i==1 else '1')+');filter:brightness('+('1.2' if i==1 else '.8')+')}'
 key('dep-focus-'+str(i),body)
 cap=''
 if start:cap+=f'0%,{start-.05}%{{opacity:0}}'
 cap+=f'{start}%,{end}%{{opacity:1}}'
 if i<5:cap+=f'{i*20}%,99.99%{{opacity:0}}'
 cap+='100%{opacity:'+('1' if i==1 else '0')+'}'
 key('dep-caption-'+str(i),cap)
 out.append(f'.lesson-custom-scope .story-replay[open] ~ .story-canvas .sample-{i} {{animation-name:dep-focus-{i}-alt}}')
 out.append(f'.lesson-custom-scope .story-replay[open] ~ .story-captions .caption-{i} {{animation-name:dep-caption-{i}-alt}}')
key('dep-progress','0%{transform:scaleX(0)}100%{transform:scaleX(1)}')
for i in range(1,4):
 start=(i-1)*100/3;end=i*100/3-.08
 cap=''
 if start:cap+=f'0%,{start-.08:.3f}%{{opacity:0}}'
 cap+=f'{start:.3f}%,{end:.3f}%{{opacity:1}}'
 if i<3:cap+=f'{i*100/3:.3f}%,99.99%{{opacity:0}}'
 cap+='100%{opacity:'+('1' if i==1 else '0')+'}'
 key('dep-scene-'+str(i),cap)
 out.append(f'.lesson-custom-scope .secretion-replay[open] ~ .secretion-stage .frame-{i} {{animation-name:dep-scene-{i}-alt}}')
 out.append(f'.lesson-custom-scope .secretion-replay[open] ~ .secretion-captions .scap-{i} {{animation-name:dep-scene-{i}-alt}}')
out.append('.lesson-custom-scope .story-replay[open] ~ .story-progress i,.lesson-custom-scope .secretion-replay[open] ~ .secretion-progress i {animation-name:dep-progress-alt}')
key('dep-cargo','0%,33.3%{left:28%}61%,100%{left:51%}')
key('dep-release','0%,66.6%{left:59%;opacity:0}67%{left:59%;opacity:1}97%{left:84%;opacity:1}100%{left:84%;opacity:0}')
out+=['.lesson-custom-scope .moving-cargo {position:absolute;left:28%;top:49.5%;width:12%;aspect-ratio:1;border:3px solid #edaeb4;border-radius:50%;background:#284853;transform:translateY(-50%);animation:dep-cargo 15s linear infinite paused}',
'.lesson-custom-scope .moving-cargo i,.lesson-custom-scope .moving-cargo b,.lesson-custom-scope .moving-cargo em {position:absolute;width:14%;aspect-ratio:1;border-radius:50%;background:#f1b4bd;left:25%;top:25%}',
'.lesson-custom-scope .moving-cargo b {left:59%;top:31%}',
'.lesson-custom-scope .moving-cargo em {left:43%;top:65%}',
'.lesson-custom-scope .released-dot {position:absolute;width:2.4%;aspect-ratio:1;border-radius:50%;background:#f1b4bd;left:59%;animation:dep-release 15s linear infinite paused;opacity:0}',
'.lesson-custom-scope .rd1 {top:42%}',
'.lesson-custom-scope .rd2 {top:51%}',
'.lesson-custom-scope .rd3 {top:60%}',
'.lesson-custom-scope .secretion-replay[open] ~ .secretion-stage .moving-cargo {animation-name:dep-cargo-alt}',
'.lesson-custom-scope .secretion-replay[open] ~ .secretion-stage .released-dot {animation-name:dep-release-alt}']
(ROOT/'animations.css').write_text('\n'.join(out)+'\n')
