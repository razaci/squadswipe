import fs from 'node:fs'
const read=p=>fs.readFileSync(p,'utf8')
fs.mkdirSync('dist',{recursive:true})
const demo=read('index.html')
const art=demo.match(/background-image:url\((data:image[^)]+)\)/)[1]
const icons=demo.match(/const icons=(.*?), \$=s=>/)[1]
const html=read('src/base.html').replace('</style>',read('src/social.css')+'</style>').replace('ART',art).replace('ICONS',()=>icons)+'<script>'+read('src/core.js')+read('src/ui.js')+'\n'+read('src/hub.js')+'\n'+ 'const characterArt='+read('src/characters.json')+';\n'+read('src/toons.js')+'\n'+read('src/launchpad.js')+'\n'+read('src/hulls.js')+'\n'+read('src/studio.js')+'\n'+read('src/start.js')+'</script></html>'
fs.writeFileSync('dist/index.html',html)
for(const name of ['stage.js','three-license.txt','_redirects','feed.js','squad-banner.png','icon192.png','icon512.png','manifest.webmanifest','Lucide-LICENSE.txt','sw.js'])fs.copyFileSync(name,'dist/'+name)
fs.writeFileSync('dist/_routes.json',JSON.stringify({version:1,include:['/api'],exclude:[]}))


const gameList=read('src/base.html').match(/const games=(\[.*?\]), styles=/)[1]
const sync=read('sync.html').replace('/*HULLS*/',()=>read('src/hulls.js')).replace('/*GAME_LIST*/',()=>gameList).replace('/*PARSER*/',()=>read('journal.js'))
fs.writeFileSync('dist/sync.html',sync)
fs.cpSync('reader','dist/reader',{recursive:true})
