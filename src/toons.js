let toonGame='Apex Legends',toonSearch='',toonPage=0
function artList(g){return Object.hasOwn(characterArt,g)?characterArt[g]:[]}
function artUrl(t){
 if(t.game==='Minecraft'&&t.hero==='Minecraft skin'&&/^[a-zA-Z0-9_]{3,16}$/.test(t.name))return 'https://mc-heads.net/avatar/'+t.name+'/160'
 return artList(t.game).find(x=>x[0]===t.hero)?.[1]||''
}
function toonAvatar(t,c='avatar'){
 const url=artUrl(t)
 return `<span class="toonIcon ${c}"><span>${E(t.mark)}</span>${url?`<img alt="${E(t.hero)}" src="${E(url)}" referrerpolicy=no-referrer loading=lazy onerror="this.remove()">`:''}</span>`
}
function rosterName(t){return E([t.hero!==t.name?t.hero:'',t.role].filter(Boolean).join(' · '))}
function toonCard(t){
 const selected=me.toon?.id===t.id
 return `<section class="toonCard ${selected?'worn':''}">${toonAvatar(t,'toonPortrait')}<div><small>${E(t.game)}</small><h2>${E(t.name)}</h2><p>${rosterName(t)}</p><div class=wrap>${selected?B('Use regular avatar',"sync('equip',null,null)"):B('Use on profile',`sync('equip',null,${t.id})`,'primary')}${games.includes(t.game)?B('Find teammates',`filter={games:games[${games.indexOf(t.game)}]};go(0)`):''}${B('Remove',`retireToon(${t.id})`,'bare')}</div></div></section>`
}
function retireToon(id){if(confirm('Remove this character from your collection?'))sync('retire',null,id)}
function myToons(){
 const collection=state.toons||[]
 const choices=[...new Set([ ...Object.keys(characterArt),'Elite Dangerous','Minecraft','World of Warcraft',...me.games,...games,'Other game'])]
 return `<div class=toonIntro><div><small>MY TOONS / ${collection.length} SAVED</small><h1>${me.toon?E(me.toon.name):'Choose your main'}</h1><p>${me.toon?E(me.toon.game)+' · '+rosterName(me.toon):'Build a collection across games. Choose one character as your SquadSwipe avatar whenever you want.'}</p></div>${me.toon?toonAvatar(me.toon,'toonMain'):''}</div>
 <p>Only your active toon appears on your profile. Picks are self-reported. Private collections ${mode?'save to your account':'in demo mode stay on this device'}.</p>
 ${collection.length?'<div class=toonCollection>'+collection.map(toonCard).join('')+'</div>':''}
 <section class=sheet><div class=row><h2>Add a character</h2><select id=toonGame aria-label="Character game" onchange="switchGame(this.value)">${choices.map(g=>`<option ${toonGame===g?'selected':''}>${E(g)}</option>`).join('')}</select></div>
 <div class=wrap>${B('Create custom toon','addToon()','bare','Plus')}${toonGame==='Elite Dangerous'?B('Choose journal ship','pickShip()','primary'):''}${toonGame==='World of Warcraft'?B('Read realm folder','pickRealm()','primary'):''}${toonGame==='Minecraft'?B('Load Minecraft skin','minecraftToon()','primary'):''}</div>
 ${artList(toonGame).length?`<label>${artList(toonGame).length} characters · choose a portrait<input type=search placeholder="Search by name" value="${E(toonSearch)}" oninput="toonSearch=this.value;toonPage=0;document.getElementById('toonGrid').innerHTML=toonTiles()"></label><div id=toonGrid>${toonTiles()}</div>`:'<p>Use a name, class and emblem for this game. Custom entries don’t verify ownership.</p>'}
 <small>Portraits load from external game and community sites. Artwork belongs to its respective owners. SquadSwipe is independent.</small></section>`
}
function switchGame(g){toonGame=g;toonSearch='';toonPage=0;draw()}
function toonTiles(){
 const all=artList(toonGame).map(([hero],i)=>({hero,i})).filter(t=>t.hero.toLowerCase().includes(toonSearch.toLowerCase()))
 return '<div class=toonTiles>'+all.slice(0,24+toonPage*24).map(({hero,i})=>`<button onclick="addToon(${i})">${toonAvatar({game:toonGame,hero,mark:'✦'},'toonPortrait')}<strong>${E(hero)}</strong></button>`).join('')+'</div>'+(all.length>24+toonPage*24?B('Show more characters','toonPage++;draw()'):'')+(all.length?'':'No matches. Try a custom toon.')
}
function addToon(i=-1,n='',r='',skin=false){
 const hero=skin?'Minecraft skin':artList(toonGame)[i]?.[0]||''
 const name=n||hero
 modal('Add to My Toons',`<form>${hero&&!skin?toonAvatar({hero,game:toonGame,mark:'✦'},'toonMain'):''}${toonGame==='Other game'?'<label>Game<input name=game maxlength=48 required></label>':`<b>${E(toonGame)}</b>`}
 ${skin?'<p>MCHeads receives your public Minecraft username to render your skin. No password needed. Missing skins may display a default.</p>':''}
 <label>${skin?'Minecraft username':'Character name'}<input name=toon required maxlength=${skin?16:48} ${skin?'pattern="[a-zA-Z0-9_]{3,16}"':''} value="${E(skin?'':name)}"></label><label>Role, class or play style<input name=role required maxlength=48 value="${E(r||me.styles[0])}"></label>${select('Emblem','mark',toonMarks,hero?'✦':'◈')}<button class=primary>Save privately</button></form>`)
 submit(f=>sync('collect',null,{name:f.get('toon'),role:f.get('role'),mark:f.get('mark'),game:f.get('game')||toonGame,hero}))
}
function minecraftToon(){addToon(-1,'','',true)}
function pickShip(){
 let ships=[]
 try{ships=Object.values(JSON.parse(localStorage.getItem('squadsync-v1')||'{}').ships||{})}catch{}
 if(!ships.length)return modal('Your Elite fleet','<p>Connect the journal folder on this browser first. Return here and choose your ship.</p><a href="/sync" target=_blank rel=noopener>Open SquadSync ↗</a>')
 chooseFound(ships.map(s=>[s.name||s.model,s.model]))
}
function chooseFound(rows){
 modal('Choose a character',rows.length?'<div id=foundToons class=wrap>'+rows.map(([name,role])=>B(E(name)+' · '+E(role),'')).join('')+'</div>':'No character folders found.')
 D.querySelectorAll('#foundToons button').forEach((b,i)=>b.onclick=()=>addToon(-1,...rows[i]))
}
async function pickRealm(){
 if(!window.showDirectoryPicker)return toast('Use Chrome or Edge on desktop to select a folder.')
 if(!confirm('Choose one realm folder under World of Warcraft / _retail_ / WTF / Account / your account. Only character folder names are listed locally.'))return
 try{
 const realm=await window.showDirectoryPicker({mode:'read'}),chars=[]
 for await(const entry of realm.values()){
 if(entry.kind!=='directory'||entry.name==='SavedVariables')continue
 for await(const file of entry.values())if(['savedvariables','config-cache.wtf','macros-cache.txt','chat-cache.txt','layout-local.txt'].includes(file.name.toLowerCase())){chars.push([entry.name,realm.name]);break}
 }
 chooseFound(chars)
 }catch(e){if(e.name!=='AbortError')toast('Unable to read that realm folder.')}
}
