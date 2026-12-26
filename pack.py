from pathlib import Path
import base64
def read(name):return Path(name).read_text(encoding='utf-8-sig')
html=read('index.html')
css=read('style.css').replace('font.woff2','data:font/woff2;base64,'+base64.b64encode(Path('font.woff2').read_bytes()).decode())
html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
for f in ['app.js','maps.js','barangays.js']:
 html=html.replace('<script src="'+f+'"></script>','<script>'+read(f).replace('</script','<\\/script')+'</script>')
for clip in ['correct_pop.mp3','wrong_zap.mp3']:
 html=html.replace(clip,'data:audio/mpeg;base64,'+base64.b64encode(Path(clip).read_bytes()).decode())
Path('Pulo.html').write_text(html+'\n<!--\n'+read('MAP-LICENSE.txt')+read('FONT-LICENSE.txt')+'\n-->',encoding='utf8')
