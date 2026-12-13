from pathlib import Path
import re,base64
def read(path):return Path(path).read_text('utf8')
def js(path):
 return re.sub(r'^(?:import .*|export \{.*)$','',read('js/'+path+'.js'),flags=re.M).replace('export ','')
src=''
for i in range(1,6):
 src+=f'const ch{i}=(()=>{{'+js(f'story/ch{i}')+'\nreturn {SCENES,HUBS,DEDUCTIONS};})();\n'
src+='\n'.join(map(js,['story/clues','story','story/margins','rain','music','engine']))
assert '</script' not in src
s=read('index.html')
s=re.sub(r'  <link [^>]*href="https://fonts[^>]+>','',s)
s=s.replace('assets/favicon.svg','data:image/svg+xml;base64,'+base64.b64encode(Path('assets/favicon.svg').read_bytes()).decode())
s=s.replace('<link rel="stylesheet" href="css/style.css">','<style>\n'+read('css/style.css')+'\n</style>').replace('<script type="module" src="js/engine.js"></script>',"""<script>
(()=>{'use strict';
"""+src+"\n})();\n</script>")
Path('第七间教室.html').write_text(s,'utf8')
