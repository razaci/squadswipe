
let photo='';const seed={vibe:'Laid-back',status:'Looking for squad',name:'PixelRush',pic:3,games:games.slice(0,4),styles:[styles[0],styles[2]],times:times.slice(0,2),platform:'PC',region:'NA West',mic:'Mic on',skill:'Intermediate',bio:'Always up for a good game.'}
function demo(){
 let db={users:{self:account(seed)},rooms:{},logs:{},seq:0,reports:[]}
 ;['NightFox','Ember','Echo_07','Tempo','PixelNova','Drift'].forEach((name,i)=>{
 let v=account({...seed,name,pic:i%4,games:[[0,1,2],[2,3,4],[3,5,6],[1,2,7],[0,8,12],[4,5,2]][i].map(n=>games[n]),styles:[styles[i%2],styles[2],styles[i%2?4:5]],times:i>1?[times[i%5]]:seed.times,region:regions[i%3],platform:platforms[i%3],mic:i===2?'No mic':'Mic on',bio:['Chill games after work. I play support, make questionable calls, and always go for the revive.','Looking for a regular trio. Good comms and a little chaos welcome.','Building bases and exploring maps. Happy to show new players around.','Here for weekend wins and late night laughs.','Let’s climb together. I usually play controller.','Survival games, cozy builds and the occasional speedrun.'][i]})
 v.bot=i!==4;v.seen=0;if(i%2===0)v.likes=['self'];db.users['u'+i]=v
 update(db,'u'+i,{a:'create',data:{game:v.p.games[0],title:['Unrated • Chill comms','Zero Build trios','Evening extraction crew','Ranked after work','Tactical Tuesdays','Weekend builders'][i],hours:i<2?2:0,size:i%2?3:5}});v.seen=0
 })
 db.users.u0.toons=[{id:10001,game:'Apex Legends',name:'Wraith',hero:'Wraith',mark:'✦',role:'Skirmisher'}];db.users.u0.activeToon=10001
 db.users.u0.signal={version:0,game:games[0],mode:'Easygoing',offer:'Navigate',need:'Support',end:Date.now()+7200000}
 return db
}
let db=mode?null:JSON.parse(localStorage.squadV1||'null')||demo(),busy=false
async function sync(a,j,data,extra={}){
 if(busy)return false;busy=true
 try{
 let next
 if(mode)next=await (await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({a,j,data,...extra})})).json()
 else{update(db,'self',{a,j,data});if(a==='exchange'&&db.users[j]?.bot&&db.users.self.signal?.pick===j)update(db,j,{a,j:'self'});localStorage.squadV1=JSON.stringify(db);next=view(db,'self')}
 if(next?.error){if(!me&&!D.open)loginPage();throw Error(next.error)}
 if(next?.onboard){closeBox();me=state=null;profile(false);return true}
 if(!next){sharedOnce=false;models.clear();launchpadGame='';launchpadText='';launchpadOnline=false;section='';disconnectFeed();filter={};tab=0;state=me=null;closeBox();loginPage();return true}
 let change=JSON.stringify(next)!==JSON.stringify(state)
 if(!a&&state&&change&&Object.keys(next.logs).some(k=>!state.logs[k]||next.logs[k].length>state.logs[k].length))notifyPlayer()
 if(!a&&me&&people){const friend=Object.values(next.people).find(p=>p.friend&&p.online&&people[p.id]&&!people[p.id].online);if(friend)toast(E(friend.name)+' is online')}
 state=next;me=next.me;people=next.people;connectFeed();openShared()
 if(section==='Studio'&&!a&&$('.studio'))return true
 if(a||section==='Toons'&&!$('#toonGame')||section!=='Toons'&&(change||tab===1))draw()
 if(change&&D.open&&$('#inbox'))inbox()
 if(chat&&D.open&&change){if(next.logs[chat])showLog();else closeBox()}
 return true
 }catch(e){if(D.open){let err=D.querySelector('.err')||D.appendChild(document.createElement('p'));err.className='err';err.style.color='salmon';err.textContent=e.message;D.scrollTop=D.scrollHeight}else toast(e.message);return false}finally{busy=false}
}
const overlap=(p,k)=>p[k].filter(x=>me[k].includes(x)).length/Math.min(me[k].length,p[k].length)
function score(p){return rating(me,p)}
const act=(t,a,id,c='',i='')=>B(t,`sync('${a}','${id}')`,c,i)
function draw(){
 if(section!=='Studio'&&stageApi){stageApi.dispose();stageApi=null}
 $('header').innerHTML=`<div class=brand><i>${I('Gamepad2')}</i>Squad<em>Swipe</em></div><nav>${tabs.map((t,i)=>B(t,'go('+i+')',!section&&tab===i?'on':'',['Compass','Zap','Users','MessageCircle','Bookmark'][i])).join('')}</nav><div class="wrap frame${me.frame||0}">${me?B(avatar(me)+'<span class=profileName>'+E(me.name)+'</span>'+I('ChevronDown'),'profile()','bare')+bell():''}</div>`
 const list=Object.values(people).sort((a,b)=>Number(b.invite)-Number(a.invite)||score(b)-score(a))
 if(section){
 if(section==='Studio'){paintStudio();return}
 if(section==='Launchpad'){drawLaunchpad(list);return}
 M.innerHTML=sectionBar()+({Radar:radar,Friends:friends,Locker:locker,Clubs:clubs,Pulse:pulse,Party:party,Explore:exploreGames,Signals:signals,Toons:myToons}[section])(list)
 return
 }
 const options=list.filter(p=>!p.recent&&!state.likes.includes(p.id)&&!state.passed.includes(p.id)&&Object.entries(filter).every(([k,v])=>!v|| (k==='online'?p.online:Array.isArray(p[k])?p[k].includes(v):p[k]===v)))
 current=options[0]
 const n=Object.values(filter).filter(Boolean).length
 M.innerHTML=`<div class=row><h1>${['Discover players','Play Now','Squads','Messages','Saved players'][tab]}</h1>${tab===0?B('Filters'+(n?' · '+n:''),'filters()','','SlidersHorizontal'):tab<3?B(tab===1?'Host lobby':'Create squad','createRoom()','primary','Plus'):''}</div>`
 M.innerHTML+=sectionBar()
 if(tab===0){
 M.innerHTML+=B('Swipe history','historyBox()','bare')+B('Share gamer card','shareCard()','bare')
 if(!current){M.innerHTML+=`<div class=panel><h2>You’re caught up</h2><p>${mode?'New players appear here when they register or fit your filters.':'Revisit passed players or edit your filters.'}</p><div class=wrap>${B('Clear filters','filter={};draw()')}${B('Revisit passes',"sync('reset')")}${B('View messages','go(3)')}</div></div>`}
 else card(current)
 }else if(tab<3){
 let rows=Object.entries(state.rooms).filter(([k,r])=>r.live===(tab===1)).sort((a,b)=>(a[1].start||0)-(b[1].start||0)).map(([k,r])=>{
 let joined=r.members.includes(me.id)
 return `<section class=panel><div class=row>${game(r.game)}<small>${r.members.length}/${r.size} players ${r.live?timing(r):''}</small></div><h2>${E(r.title)}</h2>${eventTools(k,r)}${partyTools(k,r)}<p>${r.members.map(j=>j===me.id?'You':E(people[j].name)).join(' · ')}</p><div class=wrap>${joined&&r.live&&r.start<=Date.now()&&r.members.length>1&&!me.today?act('Check in +40 XP','checkin',k):''}${joined&&r.live&&r.start?B('Add to calendar',`calendarFile('${k}')`):''}${joined?B('Group chat',`openChat('${k}')`,'primary')+act('Leave','leave',k):r.champion?'Finished':r.rounds?'In progress':r.members.length<r.size?act('Join','join',k,'primary'):'Full'}${r.members.filter(j=>j!==me.id).map(j=>B(E(people[j].name),`more('${j}')`,'bare','Ellipsis')).join('')}</div></section>`}).join('')
 M.innerHTML+=rows||'<div class=panel>Start the first group here.</div>'
 }else{
 M.innerHTML+=list.filter(p=>tab===3?p.matched||p.request:state.saved.includes(p.id)).map(p=>`<div class=panel><div class=row><div class=wrap>${avatar(p)}<b>${E(p.name)}<br><small>${p.matched?'Matched':p.invite?'Play invite':p.request?'Team request':'Saved'}</small></b></div><div class=wrap>${p.matched?B('Chat',`openChat('${p.id}')`,'primary'):state.likes.includes(p.id)?'Pending':B('Team up',`choose('like','${p.id}')`,'primary')}${p.request?act('Decline','pass',p.id):''}${tab===4?act('Remove','save',p.id):''}${B('More',`more('${p.id}')`)}</div></div><p>${E(state.logs[p.id]?.at(-1)?.text||p.bio)}</p></div>`).join('')||'<div class=panel>'+(tab===3?'Mutual matches and play invites will appear here.':'Bookmark players in Discover to find them here.')+'</div>'
 }
 M.innerHTML+=`<center style="margin-top:24px">${B(mode?'Account · '+E(me.name):'Demo mode · Sample players',mode?'profile()':'demoMenu()','bare','Info')}</center>`
 if(tab===0&&current)gesture()
}
function card(p){
 let saved=state.saved.includes(p.id)
 M.innerHTML+=`<article><div class=hero>${avatar(p,'portrait')}<span class="status ${p.online?'':'offline'}">${E(presence(p))}</span><div class=identity><h2>${E(p.name)}</h2><div class=wrap>${I('MapPin')} ${E(p.region)} &nbsp; ${I('Monitor')} ${E(p.platform)} &nbsp; ${I('Mic')} ${E(p.mic)}</div></div></div>
 <div class=info><div class=row>${B(score(p)+'% match','why()','match','Sparkles')}${B(I('Ellipsis'),`more('${p.id}')`,'bare')}</div>${identityLine(p)}<p>${E(p.bio)}</p>
 <div class=label>Favorite games</div><div class=wrap>${p.games.map(cover).join('')}</div>
 <div class=label>Play style</div><div class=wrap>${p.styles.map(t=>'<span class=tag>'+I(['Coffee','Trophy','Users','Sprout','Target','Smile'][styles.indexOf(t)]||'Gamepad2')+E(t)+'</span>').join('')}</div>
 <div class="wrap schedule">${I('Clock')} ${p.times.map(E).join(' & ')} ${p.invite?'<em>Invited you!</em>':''}</div></div></article>
 <div class=actions><button title="Undo last pass" class=round onclick="undo()">${I('Undo2')}</button>${B('Pass',"choose('pass')",'pass','X')}<button class="round ${saved?'selected':''}" title="${saved?'Unsave':'Save'} player" onclick="sync('save','${p.id}')">${I('Bookmark')}</button>${B('Team up',"choose('like')",'primary','Gamepad2')}</div>
 <div class=keys><kbd>←</kbd> Pass <kbd>↑</kbd> Invite to play <kbd>→</kbd> Team up</div>`
}
function gesture(){
 let el=$('article'),x,y
 el.onpointerdown=e=>{if(e.target.closest('button'))return;x=e.clientX;y=e.clientY;el.setPointerCapture(e.pointerId)}
 el.onpointermove=e=>{if(x!=null)el.style.transform=`translateX(${e.clientX-x}px) rotate(${(e.clientX-x)/35}deg)`}
 el.onpointercancel=()=>{x=null;el.style.transform=''}
 el.onpointerup=e=>{if(x==null)return;let dx=e.clientX-x,dy=e.clientY-y;el.onpointercancel();if(Math.abs(dx)>60)choose(dx>0?'like':'pass');else if(dy< -65)choose('invite')}
}
onkeydown=e=>{if(!section&&!D.open&&me&&!tab&&current&&!e.repeat&&['ArrowLeft','ArrowRight','ArrowUp'].includes(e.key)){e.preventDefault();choose(e.key==='ArrowLeft'?'pass':e.key==='ArrowRight'?'like':'invite')}}
function undo(){state.passed.length?sync('undo'):toast('No passes to undo')}
async function choose(a,j=current.id){
 if(!await sync(a,j))return
 closeBox()
 let p=people[j]
 if(a==='pass')return
 if(p.matched)modal('Squad up!',`<center>${avatar(me)} ${avatar(p)}<h2>You matched with ${E(p.name)}</h2></center>`+B('Send a message',`openChat('${j}')`,'primary','MessageCircle')+B('Keep exploring','go(0)'))
 else toast(a==='like'?'Team request sent':'Play invite sent')
}
function why(){modal('Match breakdown',Object.entries(compatibility(me,current)).map(([k,v])=>`<div class=scoreRow>${k} <em>+${v}</em></div>`).join('')+'<p>Shared games · '+(current.games.filter(g=>me.games.includes(g)).map(E).join(', ')||'None')+'</p>')}
function more(j){
 let p=people[j]
 modal(E(p.name),extras(p)+friendButton(p)+(p.matched?B("Unmatch",`if(confirm('End match and hide for a week?')){sync('unmatch','${j}');closeBox()}`):"")+`<p>${E(p.bio)}</p><p>${E(p.platform)} · ${E(p.skill)} · ${p.stars} endorsements</p>`+
 (p.matched?state.votes.includes(j)?'<p>Endorsed</p>':B('Endorse teammate',`sync('vote','${j}');closeBox()`):B('Invite to play now',`choose('invite','${j}')`,'primary'))+
 B('Block player',`block('${j}')`)+B('Report and block',`block('${j}',true)`))
}
function block(j,report=false){modal('Hide this player?',`<p>This hides their profile, messages and shared groups permanently. ${report?(mode?'A report will be stored for the site operator.':'Demo reports stay in this browser.'):''}</p><form>${report?'<textarea required maxlength=500 placeholder="What happened?" name=reason></textarea>':''}<button class=primary>Confirm block</button></form>`);submit(f=>sync(report?'report':'block',j,f.get('reason')))}
function openChat(j){
 chat=j;modal(E(people[j]?.name||state.rooms[j].title),`<div class=log></div>${B('Voice or video','callInvite()','bare')}${B('Share Discord invite','discordInvite()','bare')}<form><input required maxlength=600 name=text placeholder="Write a message…" autocomplete=off><button class=primary>Send</button></form>`)
 showLog();D.querySelector('form').onsubmit=async e=>{e.preventDefault();let input=D.querySelector('input');if(await sync('msg',j,input.value))input.value='';input.focus()}
}
D.oncancel=()=>chat=''
function showLog(){let el=$('.log');el.innerHTML=state.logs[chat].map(m=>`<p class="${m.id===me.id?'mine':''}"><small>${m.id===me.id?'You':E(people[m.id]?.name||'Former member')} ${m.time?' · '+new Date(m.time).toLocaleString():''}</small><br>${discordLink(m.text)}</p>`).join('')||'Say hello to your teammate!';el.scrollTop=el.scrollHeight
 const j=chat,n=state.logs[j].length
 if(unread(j))setTimeout(()=>sync('read',j,n),10)
}
function submit(fn){D.querySelector('form').onsubmit=async e=>{e.preventDefault();if(await fn(new FormData(e.target)))closeBox()}}
const select=(title,k,items,v)=>`<label>${title}<select name=${k}>${items.map(x=>`<option value="${E(x)}" ${x===v?'selected':''}>${E(x||'Any')}</option>`).join('')}</select></label>`
const groups=[['Goal','goal',goalsList],['Communication','comms',commsList],['Crossplay','cross',crossList],['Game','games',games],['Play style','styles',styles],['Availability','times',times],['Platform','platform',platforms],['Region','region',regions],['Skill','skill',skills],['Voice','mic',['Mic on','No mic']]]
function filters(){
 modal('Filters','<form>'+groups.map(([t,k,v])=>select(t,k,['',...v],filter[k])).join('')+`<label><input type=checkbox name=online ${filter.online?'checked':''}> Online only</label><button class=primary>Apply filters</button></form>`+B('Reset filters','filter={};go(0)'))
 submit(f=>{filter=Object.fromEntries(f);draw();return true})
}
function createRoom(){
 modal(tab===1?'Host a lobby':'Create a squad',`<form><label>Group name<input name=title required maxlength=80 placeholder="Chill runs, mic optional"></label>${tab===2?select('Group','type',['Public','Private','Clan'])+select('Clan emblem','logo',['⚡','🐺','🔥','🌙']):''}${select('Game','game',me.games)}${select('Total players','size',[2,3,4,5,6,8],4)}${tab===1?select('Format','kind',['Session','Event','Tournament'])+'<label>Start time · leave blank to play now<input type=datetime-local name=start></label><small>Local time · '+E(Intl.DateTimeFormat().resolvedOptions().timeZone)+'</small>'+select('Duration in hours','hours',[1,2,3,4],2):''}<button class=primary>Create</button></form>`)
 submit(f=>sync('create',undefined,{...Object.fromEntries(f),start:f.get('start')?new Date(f.get('start')).getTime():0,size:+f.get('size'),hours:+f.get('hours')}))
}
const credentials='<label>Email<input type=email name=login required autocomplete=username></label><label>Password<input name=password type=password minlength=8 required></label>'
function profile(register=false){
 let p=me||seed;banner=p.banner||'';photo=p.photo||''
 modal(register?'Create account':'Gaming profile',`<form>${register?credentials:''}<label>Display name<input name=name required pattern="[A-Za-z0-9_\\-]{2,20}" value="${register?'':E(p.name)}"></label><label>Custom picture</label><small>Your picture and gaming profile are visible to other players.</small><div class=upload><span id=preview>${avatar(p)}</span><input type=file accept="image/jpeg,image/png,image/webp" onchange="upload(this)"></div><small>Choose a preset below to replace your picture.</small><div class=wrap>${[0,1,2,3].map(pic=>`<label><input type=radio onchange='preset(this)' onclick='preset(this)' name=pic value=${pic} ${pic===p.pic?'checked':''}> ${avatar({pic})}</label>`).join('')}</div>${customize(p)}<label>About you<textarea name=bio maxlength=180>${E(p.bio)}</textarea></label>${groups.slice(3).map(([t,k,v],i)=>i>2?select(t,k,v,p[k]):`<div class=label>${t} · pick at least one</div>${i===0?'<input type=search placeholder="Find a game · up to 8" oninput="searchGames(this)"><div class="library wrap">':'<div class=wrap>'}${v.map(x=>`<label class=tag><input type=checkbox name=${k} value="${x}" ${p[k].includes(x)?'checked':''}>${x}</label>`).join('')}</div>`).join('')}<label><input type=checkbox name=hidden ${p.hidden?'checked':''}> Hide from discovery</label><small>Matches and players in shared groups can still see you.</small><label><input type=checkbox name=invisible ${p.invisible?'checked':''}> Hide online status</label><label><input type=checkbox required ${register||!me?'':'checked'}> I’m 18 or older</label><button class=primary>${register?'Create account':'Save profile'}</button></form>`+(!register?'<div class="wrap settings">'+B('Preferences','preferences()')+B('Privacy & account','accountSettings()')+(state?.admin?B('Moderate','moderation()'):'')+'</div>':'')+(mode&&me&&!register?B('Sign out',"sync('logout')"):''))
 submit(f=>{
 let data={...personalize(f),hidden:f.has('hidden'),invisible:f.has('invisible'),photo,name:f.get('name'),bio:f.get('bio'),pic:+f.get('pic')}
 groups.slice(3).forEach(([,k],i)=>data[k]=i<3?f.getAll(k):f.get(k))
 return sync(register?'register':'profile',undefined,data,register?Object.fromEntries(['login','password'].map(k=>[k,f.get(k)])):{})
 })
}
function loginPage(){
 $('header').innerHTML='<div class=brand><i>'+I('Gamepad2')+'</i>Squad<em>Swipe</em></div>'
 M.innerHTML=`<div class="welcome">
 <a class="poster" href="#join" onclick="event.preventDefault();profile(true)" aria-label="Join SquadSwipe free"><img src="/squad-banner.png?v=free" width="2172" height="724" fetchpriority="high" alt="SquadSwipe — Find your next teammate. Join free"></a>
 <div class="entry"><section class="pitch"><div class="label"><em>Free to join · 18+</em></div>
 <h1>Everyone’s offline.<br>You’ve got two hours.<br><em>Who’s in?</em></h1>
 <p>Need a third for ranked or a co-op partner who won’t skip the cutscenes? Find players who share your games, your schedule, and your idea of a good time.</p>
 <p>Swipe right to team up. When you both say yes, chat opens. Start a lobby tonight or plan your next session.</p>
 <div class="wrap">${B('Create account','profile(true)','primary','Gamepad2')}<a href="/?demo#hangar">Ship Hangar ↗</a><a href="/?demo#apex">Character Gallery ↗</a><a href="/sync">SquadSync ↗</a><a href="/?demo">Try the demo ↗</a></div></section>
 <section class="panel"><h2>Sign in</h2><form>${credentials}<button class=primary>Sign in</button></form>
 <small>Email addresses are unverified and password resets are unavailable.</small>${B('Privacy & community rules','rules()','bare')}<p id=error></p></section></div></div>`
 M.querySelector('form').onsubmit=e=>{e.preventDefault();tab=0;sync('login',undefined,null,Object.fromEntries(new FormData(e.target)))}
}
function demoMenu(){modal('Demo mode','<p>Players and replies are simulated. Changes stay in this browser. Open the main site to sign in.</p>'+B('Edit demo profile','profile()')+B('Reset all demo data',"if(confirm('Erase demo changes?')){localStorage.removeItem('squadV1');location.reload()}"))}



function timing(r){
 if(r.start>Date.now())return ' · Starts '+new Date(r.start).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})+' · '+(r.end-r.start)/3600000+'h'
 return ' · Live · '+Math.ceil((r.end-Date.now())/60000)+' min left'
}
function unread(k){return state.logs[k].slice(state.read[k]||0).filter(m=>m.id!==me.id).length}
function alerts(){
 let rows=[]
 for(let p of Object.values(people))if(p.asked&&!p.friend)rows.push(`<div class=sheet>${E(p.name)} wants to be friends. ${friendButton(p)}</div>`);for(let p of Object.values(people))if(p.request)rows.push(`<section class=panel><div class=wrap>${avatar(p)}<b>${E(p.name)}</b></div><p>${p.invite?'Invited you to play now':'Wants to team up'} · ${score(p)}% match</p><div class=wrap>${B('Accept',`choose('like','${p.id}')`,'primary')}${B('Decline',`decline('${p.id}')`)}${B('Profile',`more('${p.id}')`)}</div></section>`)
 for(let k in state.logs){
 let n=unread(k)
 if(n)rows.push(`<section class=panel><b>${E(people[k]?.name||state.rooms[k].title)}</b><p>${n} unread · ${E(state.logs[k].at(-1).text.slice(0,80))}</p>${B('Read chat',`openChat('${k}')`,'primary')}</section>`)
 }
 return rows
}
function bell(){let n=alerts().length;return `<button title="Notifications" class="bare bell" onclick="inbox()">${I('Bell')}${n?'<b>'+n+'</b>':''}</button>`}
function inbox(){modal('Notifications','<div id=inbox>'+(alerts().join('')||'<p>No pending requests or unread messages.</p>')+'</div>')}
async function decline(j){if(await sync('pass',j))inbox()}
function calendarFile(k){
 let r=state.rooms[k],stamp=t=>new Date(t).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'')
 let summary=(r.game+' • '+r.title).replace(/[\r\n]/g,' ').replace(/[\\;,]/g,x=>'\\'+x)
 let lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//SquadSwipe//Local Sessions//EN','BEGIN:VEVENT','UID:'+k+'-'+r.start+'@squadswipe.local','DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(r.start),'DTEND:'+stamp(r.end),'SUMMARY:'+summary,'END:VEVENT','END:VCALENDAR','']
 let a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/calendar;charset=utf-8'}));a.download='SquadSwipe-'+k+'.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}

function preset(el){photo='';$('#preview').innerHTML=avatar({pic:+el.value});D.querySelector('[type=file]').value=''}
async function upload(el){
 const file=el.files[0];if(!file)return
 const btn=D.querySelector('form .primary');btn.disabled=true
 try{
 if(file.size>8000000||!/^image\/(jpeg|png|webp)$/.test(file.type))throw Error()
 const img=await createImageBitmap(file),s=Math.min(img.width,img.height),c=document.createElement('canvas')
 c.width=c.height=320;c.getContext('2d').drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,320,320);img.close()
 let q=.82,url
 do{url=c.toDataURL('image/jpeg',q);q-=.1}while(url.length>=46000&&q>.1)
 if(url.length>=46000)throw Error()
 photo=url;$('#preview').innerHTML=avatar({photo})
 }catch{alert('Choose a JPG, PNG or WebP under 8 MB.')}finally{btn.disabled=false}
}
function searchGames(input){for(let l of D.querySelectorAll('.library label'))l.hidden=!l.textContent.toLowerCase().includes(input.value.toLowerCase())}
const invitePattern=/^https:\/\/(?:discord\.gg\/|discord\.com\/invite\/)[a-zA-Z0-9_-]{2,64}$/
function discordLink(t){if(/^https:\/\/meet\.jit\.si\/SquadSwipe-[a-f0-9-]{36}$/.test(t))return `<a href="${E(t)}" target="_blank" rel="noopener noreferrer">Join voice or video on Jitsi ↗</a>`;return invitePattern.test(t)?`<a href="${E(t)}" target="_blank" rel="noopener noreferrer">Join on Discord ↗</a>`:E(t)}
function discordInvite(){let t=prompt('Paste a Discord invite link to preview it in your message. Only share links you trust.')?.trim();if(!t)return;if(!invitePattern.test(t))return alert('Use https://discord.gg/code or https://discord.com/invite/code');D.querySelector('[name=text]').value=t}
function preferences(){
 modal('Preferences',`<p>Browser alerts work while SquadSwipe is open.</p>${B(localStorage.alerts==='on'?'Disable alerts':'Enable alerts','toggleAlerts()')}<div class=label>Theme color</div><p>Choose a color for this device.</p><div class="wrap settings">${['Lime','Ice','Sunset'].map((t,i)=>B(t,'theme('+i+')',Number(localStorage.theme||0)===i?'selected':'')).join('')}</div>`)
}
function theme(i){localStorage.theme=i;document.body.style.setProperty('--lime',['#c0ff56','#68e9ff','#ffad77'][i]);preferences()}
if(localStorage.theme)document.body.style.setProperty('--lime',['#c0ff56','#68e9ff','#ffad77'][Number(localStorage.theme)])
async function toggleAlerts(){
 if(localStorage.alerts==='on')localStorage.alerts='off'
 else if('Notification' in window&&await Notification.requestPermission()==='granted')localStorage.alerts='on'
 else return alert('Notifications are unavailable or blocked on this device.')
 preferences()
}
async function notifyPlayer(){
 toast('New match or message')
 if(document.hidden&&localStorage.alerts==='on'&&window.Notification?.permission==='granted'){
 try{let opts={body:'New match or message',tag:'squad'};let reg=await navigator.serviceWorker?.getRegistration();if(reg)await reg.showNotification('SquadSwipe',opts);else new Notification('SquadSwipe',opts)}catch{}
 }
}
if(mode&&'serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{})
