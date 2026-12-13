let launchpadGame='',launchpadText='',launchpadOnline=false
const launchpadTools=[
 ['My Toons',"hub('Toons')"],['Signals',"hub('Signals')"],['Party Finder',"hub('Party')"],['Squad Radar',"hub('Radar')"],['Communities',"hub('Clubs')"],['Friends',"hub('Friends')"],['Messages','go(3)'],['Rewards',"hub('Locker')"],['Activity',"hub('Pulse')"],['Saved players','go(4)'],['Discover players','go(0)'],['Play Now','go(1)'],['Squads','go(2)'],['Explore',"hub('Explore')"],['Profile','profile()'],['Preferences','preferences()'],['Privacy & account','accountSettings()']
]
function launchpadItems(){
 return [...new Set([...state.pins,...me.games,...state.toons.map(t=>t.game),...games])].filter(g=>games.includes(g))
}
function openLibraryGame(i){
 launchpadText='';M.querySelectorAll('.coldScroll,.coldLine').forEach(el=>el.scroll(0,0));launchpadGame=games[i];launchpadOnline=false;draw()
 const selected=$('.coldGame.chosen')
 if(selected)selected.scrollIntoView({block:'nearest',inline:'nearest'})
}
function launchpadToons(i,hero){
 launchpadText='';launchpadGame=games[i];toonGame=games[i];toonPage=0;toonSearch=hero===undefined?'':artList(toonGame)[hero][0]
 hub('Toons')
 if(hero!==undefined)addToon(hero)
}
function launchpadAction(kind){
 if(kind==='quick'){radarGame=launchpadGame;tonight=false;quick();return}
 if(kind==='signal')signalForm()
 else{go(1);createRoom()}
 D.querySelector('[name=game]').value=launchpadGame
}
function launchpadFavorite(){
 profile()
 const c=[...D.querySelectorAll('[name=games]')].find(x=>x.value===launchpadGame)
 if(c){c.checked=true;c.scrollIntoView({block:'center'});c.focus()}
}
function launchpadSearch(){
 const q=launchpadText.toLowerCase().trim()
 if(!q)return ''
 const match=s=>s.toLowerCase().includes(q)
 const result=[]
 if(match('SquadSync roster ship flight log'))result.push('<a class=badge href=/sync target=_blank rel=noopener>SquadSync ↗</a>')
 for(const [name,a] of launchpadTools)if(match(name))result.push(B(E(name),a))
 for(const [i,g] of games.entries())if(match(g))result.push(B(E(g),`openLibraryGame(${i})`))
 for(const p of Object.values(people))if(!p.recent&&match([p.name,p.toon?.name,...Object.values(p.handles||{})].join(' ')))result.push(B(avatar(p)+E(p.name),`more('${p.id}')`))
 for(const t of state.toons)if(match(t.name+' '+t.role))result.push(B(E(t.name)+' · My Toons',"hub('Toons')"))
 for(const [g,entries] of Object.entries(characterArt))entries.forEach(([hero],i)=>{
 if(match(hero)&&result.length<48)result.push(B(E(hero)+' · '+E(g),`launchpadToons(${games.indexOf(g)},${i})`))
 })
 return `<div class=sheet><div class=row><b>Search results</b>${B('Clear',"launchpadText='';draw()")}</div><div class=wrap>${result.slice(0,48).join('')||'Try a game title, player name, hero or tool.'}</div></div>`
}
function launchpadContact(p){
 return `<div class=coldFriend>${avatar(p)}<div><strong>${E(p.name)}</strong><small>${E(presence(p))} · ${score(p)}%</small></div>${p.matched?B('Chat',`openChat('${p.id}')`,'primary mini'):B('Profile',`more('${p.id}')`,'mini')}${act(state.saved.includes(p.id)?'Unsave':'Save','save',p.id,'mini')}</div>`
}
function drawLaunchpad(list){
 const positions=Array.from(M.querySelectorAll('.coldScroll,.coldLine'),el=>[el.scrollLeft,el.scrollTop])
 const scroll=$('#coldRail')?.scrollLeft||0
 const focused=document.activeElement?.id==='coldQuery',caret=$('#coldQuery')?.selectionStart
 const all=launchpadItems()
 if(!all.includes(launchpadGame))launchpadGame=all[0]
 const g=launchpadGame,i=games.indexOf(g),favorite=me.games.includes(g),pinned=state.pins.includes(g)
 const contacts=list.filter(p=>!p.recent&&(p.games.includes(g)||p.toon?.game===g)).sort((a,b)=>Number(b.online)-Number(a.online)||Number(b.friend)-Number(a.friend)||Number(state.saved.includes(b.id))-Number(state.saved.includes(a.id)))
 const online=contacts.filter(p=>p.online)
 const rooms=Object.entries(state.rooms).filter(([,r])=>r.game===g&&r.live&&!r.champion&&!r.rounds&&(r.members.includes(me.id)||r.members.length<r.size))
 const art=artList(g),toons=state.toons.filter(t=>t.game===g)
 const favoriteTools=favorite?B('Instant squad',"launchpadAction('quick')",'primary')+B('Send signal',"launchpadAction('signal')")+B('Host lobby',"launchpadAction('host')"):B('Add to profile for matchmaking','launchpadFavorite()')
 const syncLink=`<a class=badge target=_blank rel=noopener href="/sync?game=${encodeURIComponent(g)}">${g==='Elite Dangerous'?'Ship & flight log':'SquadSync roster'} ↗</a>`
 const rail=all.map(name=>`<button class="coldGame ${g===name?'chosen':''}" aria-pressed="${g===name}" onclick="openLibraryGame(${games.indexOf(name)})">${cover(name)}${state.pins.includes(name)?'<span>★</span>':''}</button>`).join('')
 const featured=art.filter(([h])=>!toons.some(t=>t.hero===h)).slice(0,Math.max(0,5-toons.length))
 const characters=toons.map(t=>B(toonAvatar(t,'toonPortrait')+`<strong>${E(t.name)}</strong><small>${t.id===me.toon?.id?'Active · unequip':'Use on profile'}</small>`,`sync('equip',null,${me.toon?.id===t.id?'null':t.id})`,'coldToon')).join('')+featured.map(([hero])=>B(toonAvatar({game:g,hero,mark:'✦'},'toonPortrait')+`<strong>${E(hero)}</strong><small>+ Collect</small>`,`launchpadToons(${i},${art.findIndex(a=>a[0]===hero)})`,'coldToon')).join('')
 M.innerHTML=`<section class=launchpad>
 <div class=coldTop><div><small>SQUADSWIPE / ${mode?'YOUR LIBRARY':'SAMPLE PLAYERS'}</small><h1>Launchpad</h1></div>
 <input id=coldQuery type=search aria-label="Search Launchpad" placeholder="Games, players, toons, tools…" value="${E(launchpadText)}" oninput="launchpadText=this.value;document.getElementById('coldResults').innerHTML=launchpadSearch()"></div>
 ${state.news?'<p>'+E(state.news)+'</p>':''}<div id=coldResults>${launchpadSearch()}</div>
 <div class="displayLinks"><button onclick="openStudio('Elite Dangerous')"><span>01 / ELITE DANGEROUS</span>Ship Hangar ↗</button><button onclick="openStudio(artList(launchpadGame).length?launchpadGame:'Apex Legends')"><span>02 / CHARACTERS & PLAYERS</span>Character Gallery ↗</button></div>
 <div class=coldShelf><div class=row><b>Game library · ${all.length}</b><select aria-label="Choose game library" onchange="openLibraryGame(+this.value)">${all.map(n=>`<option value="${games.indexOf(n)}" ${n===g?'selected':''}>${E(n)}</option>`).join('')}</select></div>
 <div id=coldRail>${rail}</div></div>
 <div class=coldDeck><div class=row><h2>${E(g)}</h2>${B(pinned?'★ Unpin':'☆ Pin game',`sync('pinGame',null,games[${i}])`,'mini')}</div>
 <div class=wrap>${art.length||g==='Elite Dangerous'?B('Open viewer','openStudio(launchpadGame)'):''}${favoriteTools}${syncLink}</div>
 <div class="row coldLabel"><b>Characters · ${toons.length} saved</b>${B(art.length?'Browse all '+art.length:'Add character',`launchpadToons(${i})`,'mini')}</div>
 ${characters?'<div class=coldLine>'+characters+'</div>':'<p>Build a character with a name, class and emblem.</p>'}
 ${g==='Elite Dangerous'?B('Choose journal ship',"toonGame=launchpadGame;pickShip()"):g==='Minecraft'?B('Load skin',"toonGame=launchpadGame;minecraftToon()"):g==='World of Warcraft'?B('Read realm folder',"toonGame=launchpadGame;pickRealm()"):''}</div>
 <div class=coldLower><div><div class=row><b>Players · ${online.length} online</b>${B(launchpadOnline?'Show all':'Online only','launchpadOnline=!launchpadOnline;draw()','mini')}</div>
 <div class=coldScroll>${(launchpadOnline?online:contacts).map(launchpadContact).join('')||'<p>No visible players here right now.</p>'}</div></div>
 <div><b>Sessions · ${rooms.length}</b><div class=coldScroll>${rooms.map(([k,r])=>`<div class=coldRoom><strong>${E(r.title)}</strong><small>${timing(r)} · ${r.members.length}/${r.size}</small>${r.members.includes(me.id)?B('Open chat',`openChat('${k}')`,'mini'):act('Join','join',k,'primary mini')}</div>`).join('')||'<p>No open sessions. Try another shelf or host one.</p>'}</div></div></div>
 <div class=coldShelf><b>Quick access</b><div class=wrap>${launchpadTools.map(([n,a])=>B(n,a,'mini')).join('')}${state.admin?B('Moderate','moderation()'):''}</div></div></section>`
 $('#coldRail').scrollLeft=scroll
 Array.from(M.querySelectorAll('.coldScroll,.coldLine')).forEach((el,i)=>{if(positions[i])el.scroll(...positions[i])})
 if(focused){$('#coldQuery').focus({preventScroll:true});$('#coldQuery').setSelectionRange(caret,caret)}
}

