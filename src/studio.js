let studioGame='Elite Dangerous',studioIndex=-1,angle=-1,stageApi,stageSerial=0,studioZoom=1
const models=new Map()
function openStudio(g){
 studioGame=g;studioIndex=-1;angle=-1;section='Studio';closeBox();draw();scrollTo(0,0)
}
function studioItems(){
 if(studioGame!=='Elite Dangerous')return artList(studioGame)
 let fleet=[]
 try{fleet=Object.values(JSON.parse(localStorage.getItem('squadsync-v1')||'{}').ships||{}).sort((a,b)=>b.at-a.at)}catch{}
 const ships=fleet.filter(s=>hullKey(s.model)).map(s=>[s.name||s.model,hullKey(s.model),s])
 ships.push(['WARBIRD','Federation_Corvette',{name:'WARBIRD',ident:'RAZACI',jump:14.49,hull:1,cargo:256,at:Date.parse('2026-12-12T17:21:35Z'),featured:true}])
 return ships.concat(Object.entries(hullCatalog).map(([k,v])=>[v,k]))
}
function pickDisplay(i){
 const rows=studioItems()
 studioIndex=(i+rows.length)%rows.length;angle=-1;studioZoom=1;paintStudio()
}
function viewAngle(v){angle=v;studioZoom=1;paintStudio()}
function viewerKey(){return JSON.stringify([studioGame,...studioItems()[studioIndex].slice(0,2)])}
function attachModel(input){
 if(!input.files[0])return
 if(input.files[0].size>24000000)return toast('Please choose a GLB under 24 MB.')
 models.set(viewerKey(),input.files[0]);viewAngle(-1)
}
function viewerSize(f){
 if(stageApi)stageApi.zoom(f)
 if($('#focusArt'))$('#focusArt').style.transform='scale('+(studioZoom=Math.max(.55,Math.min(3,studioZoom/f)))+')'
}
async function launchStage(ship,idx,file){
 const canvas=$('#sceneCanvas'),seq=stageSerial
 try{
 const library=await import('/stage.js')
 if(seq!==stageSerial||!canvas.isConnected)return
 const api=await library.stage(canvas,{ship,index:idx,file})
 if(seq!==stageSerial||!canvas.isConnected){api.dispose();return}
 stageApi=api
 $('#stageHint').textContent='Drag to orbit · pinch or scroll to zoom'
 }catch(e){
 if(seq!==stageSerial||!canvas.isConnected)return
 $('#stageHint').textContent=file?'Unable to load model. Try a self-contained GLB under 24 MB.':'3D unavailable in this browser. Try hardware acceleration or use the reference views.'
 canvas.hidden=true
 if(ship)$('#fallbackArt').hidden=false
 }
}
function paintStudio(){
 stageApi?.dispose();stageApi=null;stageSerial++;studioZoom=1
 const ship=studioGame==='Elite Dangerous',rows=studioItems()
 if(studioIndex<0||studioIndex>=rows.length)studioIndex=ship?0:Math.max(0,rows.findIndex(([n])=>n===(me.toon?.game===studioGame?me.toon.hero:'Wraith')))
 const [name,asset,log]=rows[studioIndex],file=models.get(viewerKey()),label=ship?hullCatalog[asset]:studioGame
 const users=Object.values(people).filter(p=>!p.recent&&p.toon?.game===studioGame&&(ship?[name,label].includes(p.toon.role):p.toon.hero===name))
 const mine=state.toons.find(t=>t.game===studioGame&&(ship?t.name===name:t.hero===name))
 const action=mine?B(me.toon?.id===mine.id?'Unequip':'Use on profile',`sync('equip',null,${me.toon?.id===mine.id?'null':mine.id})`,'primary'):B('Save to My Toons',`saveDisplay()`,'primary')
 const controls=ship?['3D concept','Illustration','Top','Underside']:['3D showcase','Portrait']
 const picture=ship?hullImage(asset,Math.max(angle,0)):asset
 const still=`<img id=focusArt referrerpolicy=no-referrer class="${ship?'hullArt':'portraitArt'}" src="${E(picture)}" alt="${E(name)} reference" onerror="this.alt='Reference unavailable'">`
 M.innerHTML=`<div class=studioHeader>${B('← Launchpad',"hub('Launchpad')",'mini')}<select aria-label="Viewer game" onchange="openStudio(this.value)">${['Elite Dangerous',...Object.keys(characterArt)].map(g=>`<option ${studioGame===g?'selected':''}>${E(g)}</option>`).join('')}</select></div>
 <section class=studio><div class=studioBar><div><small>${ship?'SHIP HANGAR':'CHARACTER GALLERY'} / ${studioIndex+1} OF ${rows.length}</small><h1>${E(name)}</h1><b>${E(label)} ${log?.ident?' · '+E(log.ident):''}</b></div>
 <div class=wrap>${B('← Prev','pickDisplay(studioIndex-1)')}${B('Next →','pickDisplay(studioIndex+1)')}</div></div>
 <select aria-label="Viewer selection" onchange="pickDisplay(+this.value)">${rows.map(([n,k,l],i)=>`<option value=${i} ${studioIndex===i?'selected':''}>${l?(l.featured?'Featured · ':'Journal · '):''}${E(n)}</option>`).join('')}</select>
 <div class=angles>${controls.map((s,i)=>B(!i&&file?'My 3D model':s,`viewAngle(${i-1})`,angle===i-1?'primary mini':'mini')).join('')}</div>
 <div class=viewStage>${angle===-1?`<canvas id=sceneCanvas></canvas>${file?'':ship?`<div id=fallbackArt hidden>${still}</div>`:still}`:still}</div>
 <div id=stageHint>${angle===-1?'Loading 3D…':'Still reference · use + and − to inspect'}</div>
 <div class=wrap>${angle===-1?B('Pause rotation',"if(stageApi)this.textContent=stageApi.spin()?'Pause rotation':'Resume rotation'"):''}${B('−','viewerSize(1.22)')}${B('+','viewerSize(.82)')}${B('Reset view','stageApi?.reset();studioZoom=1;viewerSize(1)')}</div>
 <p>${file&&angle<0?'Your local model · '+E(file.name):angle>=0?'Reference image · default appearance':ship?'Original 3D concept. For the actual hull design, select Illustration, Top or Underside.':'Still portrait with rotating 3D rings. Load a GLB to orbit a full character model.'}</p>
 ${log?`<div class=statsLine><b>${log.featured?'Featured snapshot':'Journal'} · ${new Date(log.at).toLocaleDateString()}</b><span>${Number(log.jump||0).toFixed(2)} ly range</span><span>${Number(log.cargo||0)} t capacity</span>${log.hull!=null?`<span>${Math.round(log.hull*100)}% hull</span>`:''}</div>`:''}
 <div class=wrap>${action}${B('Load GLB',"document.getElementById('fileGLB').click()")}<input hidden id=fileGLB type=file accept=".glb" onchange="attachModel(this)">${file?B('Unload model','models.delete(viewerKey());viewAngle(-1)'):''}${ship?'<a class=badge href="/sync?game=Elite%20Dangerous" target=_blank rel=noopener>Flight log ↗</a>':''}</div>
 <small>Use a model you own or have permission to use. GLBs stay in this tab until reload.</small></section>
 <section class=sheet><h2>${mode?'Players':'Sample players'} using ${E(ship?label:name)}</h2><p>Based on selected SquadSwipe avatars. Game activity is self-reported.</p>${personnel(users)}${B('See all '+E(studioGame)+' players','showGamePlayers()')}</section>
 ${ship?hullNotice:'<small>Game portraits belong to their respective owners.</small>'}`
 if(angle===-1)launchStage(ship,Object.keys(hullCatalog).indexOf(asset),file)
}
function showGamePlayers(){
 modal(E(studioGame),personnel(Object.values(people).filter(p=>!p.recent&&(p.games.includes(studioGame)||p.toon?.game===studioGame))))
}
function saveDisplay(){
 toonGame=studioGame
 const [name,asset]=studioItems()[studioIndex]
 if(studioGame==='Elite Dangerous')addToon(-1,name,hullCatalog[asset])
 else addToon(studioIndex)
}
