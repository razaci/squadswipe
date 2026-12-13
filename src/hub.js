const artwork={"1":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1172470/header.jpg","3":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1808500/header.jpg","4":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/252490/header.jpg","6":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/252950/header.jpg","7":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2357570/header.jpg","8":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2767030/header.jpg","9":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/553850/header.jpg","10":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1938090/header.jpg","11":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1085660/header.jpg","13":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/730/header.jpg","14":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3240220/header.jpg","15":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/413150/header.jpg","16":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/230410/header.jpg","17":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2073850/header.jpg","18":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2807960/header.jpg","19":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/105600/header.jpg","20":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1623730/header.jpg","21":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/381210/header.jpg","23":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/39210/header.jpg","24":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/570/header.jpg","25":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/359550/header.jpg","28":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/945360/header.jpg","30":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/739630/header.jpg","31":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1172620/header.jpg","32":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1086940/header.jpg","33":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2344520/header.jpg","34":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2694490/header.jpg","35":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1245620/header.jpg","36":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1551360/header.jpg","40":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2246340/header.jpg","41":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/275850/header.jpg","42":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2001120/header.jpg","43":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1426210/header.jpg","44":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/594650/header.jpg","45":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/221100/header.jpg","46":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/548430/header.jpg","47":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1966720/header.jpg","48":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3241660/header.jpg","49":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1824220/header.jpg","50":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/578080/header.jpg","53":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1240440/header.jpg","54":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1364780/header.jpg","55":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1778820/header.jpg","59":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/728880/header.jpg","60":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/108600/header.jpg","61":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/526870/header.jpg","62":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/427520/header.jpg","63":"https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/648800/header.jpg"}
let stream=null,liveFeed=false,lastFetch=0,refreshJob
function disconnectFeed(){stream?.disconnect();stream=null;liveFeed=false;clearTimeout(refreshJob)}
function queueRefresh(){clearTimeout(refreshJob);refreshJob=setTimeout(()=>{if(!me)return;if(busy)queueRefresh();else sync()},280)}
function connectFeed(){
 lastFetch=Date.now()
 if(!mode||stream||!state.realtime||!window.SquadRealtime)return
 try{
 const {url,pub}=state.realtime
 stream=new SquadRealtime.RealtimeClient(url.replace('https:','wss:')+'/realtime/v1',{params:{apikey:pub}})
 stream.channel('activity').on('postgres_changes',{event:'UPDATE',schema:'public',table:'squad_signal'},queueRefresh).subscribe(s=>{liveFeed=s==='SUBSCRIBED'})
 }catch{disconnectFeed()}
}
function rules(){modal('Privacy & community rules',`<p>For players aged 18 and over. Use a nickname, respect boundaries and share only pictures and links you have permission to share. No harassment, impersonation, spam or cheating.</p><p>Game art loads from Steam’s image servers where available, which receive your network address. External profile links are supplied by players.</p><p>SquadSwipe uses Cloudflare and Supabase to provide accounts, profiles, groups and chat. Email is used for sign-in. It is not shown on your profile. Other players can see profile details, activity and shared rooms based on your settings. Group members can read earlier messages.</p><p>Messages are stored on the server. Operators with database access may access them. Report abuse from a player’s menu. Moderators can review reports, suspend players and ban accounts.</p><p>Delete your account in Profile → Privacy & account. Reports, backups and data already shared with other people may remain. Local demos store data in this browser.</p>`)}
function accountSettings(){
 modal('Privacy & account',B('Privacy & community rules','rules()')+B('Download my profile','exportMe()')+(mode?B('Delete my account','eraseForm()','pass'):''))
}
function exportMe(){
 let a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({profile:me,preferences:state.saved,posts:Object.values(state.logs).flat().filter(m=>m.id===me.id)},null,2)],{type:'application/json'}))
 a.download='SquadSwipe-profile.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function eraseForm(){
 modal('Delete account?',`<p>This permanently removes your profile, direct chats, group membership and sign-in. Your group messages will be replaced with removal notices. Reports and backups may remain.</p><form><label>Password<input type=password required name=password autocomplete=current-password></label><label>Type DELETE<input required pattern="DELETE"></label><button class=primary>Delete permanently</button></form>`)
 submit(f=>sync('deleteAccount',undefined,null,{password:f.get('password')}))
}
function moderation(){
 if(!state.admin)return
 const {reports,roster}=state.admin
 modal('Moderator dashboard',commandCenter()+`<p>${roster.length} players · ${reports.length} open reports</p>`+roster.filter(v=>v.j!==me.id).sort((a,b)=>reports.filter(r=>r.j===b.j).length-reports.filter(r=>r.j===a.j).length).map(v=>{
 const matches=reports.filter(r=>r.j===v.j)
 return `<section class=panel><b>${E(v.name)}</b> · ${v.until>Date.now()?'Restricted':'Active'}${matches.map(r=>'<p>'+E(r.data)+'</p>').join('')}<div class=wrap>${(v.until>Date.now()?['restore']:['suspend','ban']).concat(matches.length?['resolve']:[]).map(a=>B(a==='suspend'?'Suspend 24h':a,`decide('${v.j}','${a}')`)).join('')}</div></section>`
 }).join(''))
}
async function decide(j,a){if(confirm(a+' · '+state.admin.roster.find(v=>v.j===j).name+'?')&&await sync('moderate',j,a))moderation()}

let banner=''
function cover(g){const src=artwork[games.indexOf(g)];return `<div class=cover>${src?`<img loading=lazy referrerpolicy=no-referrer src="${src}" onerror="this.remove()" alt="">`:''}<strong>${E(g)}</strong></div>`}
function presence(p){return !p.online?'Offline':(p.status||'Online')+(p.playing?' · '+p.playing:'')}
function scene(p){return `<div class="scene t${Math.max(0,themes.indexOf(p.theme))} frame${Number(p.frame)||0}" style="${p.banner?'--banner:url('+p.banner+')':''}"><div class=flexline>${avatar(p)}<div><h2>${E(p.name)}</h2>${E(p.vibe||'Laid-back')} · ${E(p.platform)} ${p.level?' · Lv '+p.level:''}</div></div></div>`}
function extras(p){
 const handles=Object.entries(p.handles||{}).map(([k,v])=>{
 const urls={Steam:'https://steamcommunity.com/id/',Twitch:'https://www.twitch.tv/',Xbox:'https://www.xbox.com/play/user/'}
 return urls[k]?`<a class=linkout target=_blank rel="noreferrer" href="${urls[k]+encodeURIComponent(v)}">${k} · ${E(v)}</a>`:E(k+' · '+v)
 })
 return scene(p)+identityLine(p)+badges(p)+`<div class=wrap>${p.games.map(cover).join('')}</div><p>${E(p.times.join(' · '))} · ${E(p.region)}</p><div class=wrap>${handles.join(' ')}</div>`
}
function customize(p){
 return `<details class=sheet><summary>Customize profile & gaming links</summary><div id=scenePreview>${scene(p)}</div>${select('Profile background','theme',themes,p.theme)}<label>Custom banner<input type=file accept="image/jpeg,image/png,image/webp" onchange="uploadBanner(this)"></label>${B('Use theme instead',"banner='';document.getElementById('scenePreview').innerHTML=''","mini")}<label>Status message<input name=headline maxlength=75 value="${E(p.headline||'')}"></label><label>Proudest achievement<input name=achievement maxlength=90 value="${E(p.achievement||'')}"></label>${select('Looking for','goal',goalsList,p.goal)}${select('Communication','comms',commsList,p.comms)}${select('Platform preference','cross',crossList,p.cross)}<label><input type=checkbox name=zone ${Number.isInteger(p.zone)?'checked':''}> Share UTC offset for scheduling</label>${select('Personality','vibe',vibes,p.vibe)}${select('Status','status',moods,p.status)}${select('Playing now','playing',['',...games],p.playing)}<small>Pick a favorite game or leave blank. Your gaming handles are public to players who see your profile. Links are self-reported.</small>${['Steam','Xbox','Discord','Twitch','PlayStation'].map(k=>`<label>${k==='Steam'?'Steam custom profile name':k}<input name="${k}" maxlength=32 pattern="[a-zA-Z0-9_ .#\\-]{2,32}" value="${E(p.handles?.[k]||'')}"></label>`).join('')}</details>`
}
async function uploadBanner(el){
 const file=el.files[0];if(!file)return
 const btn=D.querySelector('form .primary');btn.disabled=true
 try{
 if(file.size>8000000||!/^image\/(jpeg|png|webp)$/.test(file.type))throw Error()
 const im=await createImageBitmap(file),c=document.createElement('canvas'),s=Math.min(im.width/3,im.height)
 c.width=540;c.height=180;c.getContext('2d').drawImage(im,(im.width-3*s)/2,(im.height-s)/2,3*s,s,0,0,540,180);im.close()
 for(let q=.79;q>.1;q-=.1){const url=c.toDataURL('image/jpeg',q);if(url.length<30000){banner=url;$('#scenePreview').innerHTML=scene({...me,banner,name:me?.name||'Preview',pic:me?.pic||0});return}}
 throw Error()
 }catch{alert('Choose a smaller JPG, PNG or WebP.')}finally{btn.disabled=false}
}
function personalize(f){
 return {headline:f.get('headline'),achievement:f.get('achievement'),goal:f.get('goal'),cross:f.get('cross'),comms:f.get('comms'),zone:f.has('zone')?-new Date().getTimezoneOffset():null,theme:f.get('theme'),banner,playing:f.get('playing'),status:f.get('status'),vibe:f.get('vibe'),handles:Object.fromEntries(['Steam','Xbox','Discord','Twitch','PlayStation'].map(k=>[k,f.get(k)]))}
}

let section='',radarGame='',tonight=false
function sectionBar(){
 const options=[['Launchpad','Launchpad','Bookmark'],['Toons','My Toons','Gamepad2'],['Signals','Signals','Sparkles'],['Radar','Squad Radar','Target'],['Friends','Friends','Users'],['Locker','Rewards','Trophy'],['Clubs','Communities','Users'],['Pulse','Activity','Sparkles'],['Party','Party Finder','Gamepad2'],['Explore','Explore','Target']]
 return (state.news?'<section class=sheet>'+E(state.news)+'</section>':'')+'<div class=clubBar><a class=badge href=/sync target=_blank rel=noopener>SquadSync ↗</a>'+options.map(([k,t,i])=>B(k==='Signals'&&state.signals?.pairs.length?t+' · '+state.signals.pairs.length:t,`hub('${k}')`,section===k?'active':k==='Signals'?'primary':'',i)).join('')+'</div>'
}
function hub(k){closeBox();section=section===k?'':k;draw()}
function tonightRange(start,end){
 const d=new Date(),lo=d.setHours(17,0,0,0),hi=d.setHours(26,0,0,0)
 return start<hi&&end>Math.max(Date.now(),lo)
}
function personnel(list){
 return list.map(p=>`<section class=sheet><div class=row><div class=flexline>${avatar(p)}<div><b>${E(p.name)}</b><br><small>${E(presence(p))} · ${score(p)}%</small></div></div><div class=wrap>${p.matched?B('Chat',`openChat('${p.id}')`,'primary mini'):''}${B('Profile',`more('${p.id}')`,'mini')}</div></div></section>`).join('')||'<p class=minor>No players here yet.</p>'
}
function friendButton(p){return p.matched?B(p.friend?'Remove friend':p.asked?'Accept friend request':p.sent?'Cancel friend request':'Add friend',`changeFriend('${p.id}')`):''}
async function changeFriend(id){if(await sync('friend',id)){closeBox();toast(people[id].friend?'Added to friends':people[id].sent?'Request sent':'Removed')}}
function friends(list){
 return `<h1>Friends</h1><p class=mut>Add a friend from a mutual match’s profile.</p><div class=label>Requests</div>${personnel(list.filter(p=>p.asked&&!p.friend))}<div class=label>Your friends</div>${personnel(list.filter(p=>p.friend))}<div class=label>Other matches</div>${personnel(list.filter(p=>p.matched&&!p.friend&&!p.asked))}`
}
function radar(list){
 const rooms=Object.entries(state.rooms).filter(([,r])=>r.live&&r.members.length<r.size&&(tonight?tonightRange(r.start,r.end):r.start<=Date.now()))
 const looking=list.filter(p=>p.status==='Looking for squad'&&(tonight?(p.times.includes('Evenings')||p.times.includes('Late nights')):p.online))
 const stats=games.map((g,i)=>({g,i,n:looking.filter(p=>p.games.includes(g)).length,l:rooms.filter(([,r])=>r.game===g).length})).filter(x=>x.n+x.l||me.games.includes(x.g)).sort((a,b)=>b.l+b.n-a.l-a.n)
 return `<div class=row><h1>Squad Radar</h1>${B('Instant squad','quick()','primary','Zap')}</div>
 <div class=clubBar>${B('Right now','tonight=false;draw()',tonight?'':'active')}${B('Play tonight','tonight=true;draw()',tonight?'active':'')}${radarGame?B('All games',"radarGame='';draw()"):''}</div>
 <p class=mut>${tonight?'Evening or late-night players and open sessions between 5 PM and 2 AM local time.':'Online players looking for a squad and open lobbies in progress.'}</p>
 ${!radarGame?`<div class="split radar">${stats.map(x=>`<button class=sheet onclick="radarGame=games[${x.i}];draw()">${cover(x.g)}<span>${x.n} looking<br>${x.l} lobbies</span></button>`).join('')}</div>`:`<h2>${E(radarGame)}</h2>${personnel(looking.filter(p=>p.games.includes(radarGame)))}${rooms.filter(([,r])=>r.game===radarGame).map(([k,r])=>`<div class=sheet><b>${E(r.title)}</b> ${timing(r)}<p>${r.members.length} / ${r.size} players</p>${r.members.includes(me.id)?B('Group chat',`openChat('${k}')`):act('Join','join',k,'primary')}</div>`).join('')||'<p>No open lobbies.</p>'}`}`
}
function quick(){
 const t=new Date();t.setHours(20,0,0,0)
 const stamp=tonight&&+t>Date.now()?new Date(+t-t.getTimezoneOffset()*60000).toISOString().slice(0,16):''
 modal('Instant squad',`<p>Join the best matching instant group for your region, platform, game and team size within 30 minutes of your start. If none fits, open a public lobby for others to join.</p><form>${select('Game','game',me.games,radarGame)}${select('Players','size',[2,3,4,5,6,8],4)}${select('Hours for a new lobby','hours',[1,2,3,4],2)}<label>Start within 24 hours or leave blank for now<input type=datetime-local name=start value="${stamp}"></label><button class=primary>Find my squad</button></form>`)
 submit(async f=>{
 const ok=await sync('instant',undefined,{game:f.get('game'),size:+f.get('size'),hours:+f.get('hours'),start:f.get('start')?new Date(f.get('start')).getTime():0})
 if(ok){go(1);toast('Your instant squad is in Play Now')}
 return ok
 })
}

function badges(p){return `<div class=wrap>${(p.badges||[]).map(b=>'<span class=badge>'+I('Trophy')+' '+E(b)+'</span>').join('')}</div>`}
function locker(){
 const n=me.xp%100
 return `<h1>Rewards</h1>${scene(me)}${leaders()}<div class=split>
 <section class=panel><div class=row><b>Level ${me.level}</b><em>${me.xp} XP</em></div><progress class=meter value=${n} max=100></progress><small>${100-n} XP until level ${me.level+1}</small>
 <p>${me.days} session days · ${me.stars} endorsements</p>${badges(me)||''}
 <p class=minor>Earn 40 XP for a daily session check-in with another player and 20 XP for each endorsement you receive.</p></section>
 <section class=panel><div class=label>Weekly challenge</div><h2>Three days together</h2><p>Check in on three different days this week for 50 extra XP.</p><progress class=meter value=${Math.min(me.weekly,3)} max=3></progress><small>${me.weekly>=3?'Completed':me.weekly+' of 3 days'} · Resets Monday UTC</small><p>${me.today?'Checked in today':'Open an active Play Now lobby to check in.'}</p>${B('Play Now','go(1)','primary')}</section></div>
 <div class=label>Profile frames</div><div class=split>${frameNames.map((name,i)=>`<section class="panel frame${i}"><div class=flexline>${avatar(me)}<b>${name}</b></div><p>${me.level<=i?'Unlock at level '+(i+1):i===me.frame?'Equipped':B('Equip',`sync('frame',undefined,${i})`)}</p></section>`).join('')}</div>`
}
function clubs(){
 const entries=Object.entries(state.rooms)
 const events=entries.filter(([,r])=>r.kind).sort((a,b)=>a[1].start-b[1].start)
 return '<h1>Communities</h1><p>Join a group chat for one of your games. Members can see your profile and chat history.</p>'+me.games.map((g,i)=>{
 const room=entries.find(([,r])=>r.club&&r.game===g&&r.members.includes(me.id))
 return `<section class=panel><div class=row>${game(g)}${room?B('Chat · '+room[1].members.length,`openChat('${room[0]}')`,'primary')+act('Leave','leave',room[0]):B('Join',`sync('club',null,me.games[${i}])`,'primary')}</div></section>`
 }).join('')+'<h2>Events & tournaments</h2>'+B('Host an event','go(1);createRoom()','primary')+events.map(([k,r])=>`<section class=panel>${game(r.game)}<h2>${E(r.title)}</h2>${eventTools(k,r)}<p>${timing(r)} · ${r.members.length}/${r.size}</p>${r.members.includes(me.id)?B('Group chat',`openChat('${k}')`)+B('Calendar',`calendarFile('${k}')`):r.champion?'Finished':r.rounds?'In progress':r.members.length<r.size?act('Join','join',k,'primary'):'Full'}</section>`).join('')
}
function eventTools(k,r){
 if(!r.kind)return ''
 const name=id=>id===me.id?'You':E(people[id]?.name||'Former player')
 return bracketView(r,name)+'<small>'+E(r.kind)+'</small>'+(r.champion?'<h3>Winner · '+name(r.champion)+'</h3>':r.kind==='Tournament'&&r.members[0]===me.id&&r.start<=Date.now()&&r.members.length>1?B('Score round',`scoreRound('${k}')`):'')
}
function callInvite(){
 if(confirm('Send a Jitsi Meet link in this chat? Anyone with the link can join. Calls open on Jitsi, which may ask the host to sign in.'))sync('msg',chat,'https://meet.jit.si/SquadSwipe-'+crypto.randomUUID())
}
function identityLine(p){
 return (p.toon?'<p class=toonTag>'+E(p.toon.name)+' · '+E(p.toon.game)+' · '+E(p.toon.role)+'</p>':'')+'<div class=wrap>'+[p.goal,p.comms,p.cross,Number.isInteger(p.zone)?'UTC '+(p.zone>=0?'+':'')+p.zone/60:null].filter(Boolean).map(x=>'<small>'+E(x)+'</small>').join('')+'</div>'+(p.headline?'<p>'+E(p.headline)+'</p>':'')+(p.achievement?'<p>🏆 '+E(p.achievement)+'</p>':'')
}
function historyBox(){
 modal('Swipe history',[...state.passed,...state.likes].reverse().filter(id=>people[id]).map(id=>`<div class=sheet>${E(people[id].name)} · ${people[id].recent?'Cooling off for a week':state.passed.includes(id)?B('Second chance',`sync('revisit','${id}');closeBox()`):B('View',`more('${id}')`)}</div>`).join('')||'No swipes yet.')
}
let sharedOnce=false
function openShared(){
 if(sharedOnce)return
 if(['#hangar','#apex'].includes(location.hash)){section='Studio';studioGame=location.hash==='#hangar'?'Elite Dangerous':'Apex Legends'}
 else if(location.hash==='#toons')section='Toons'
 else if(!location.hash||['#fridge','#launchpad'].includes(location.hash))section='Launchpad'
 sharedOnce=true
 if(location.hash==='#crew')setTimeout(crewSearch,0)
 const id=new URLSearchParams(location.search).get('player')
 if(id&&Object.hasOwn(people,id))setTimeout(()=>more(id),0)
}
function shareCard(){
 const url=location.origin+'/?player='+me.id
 modal('My gamer card',extras(me)+(mode&&!me.hidden?`<p>Visible to signed-in players who can see your profile.</p><input readonly onclick="this.select()" value="${E(url)}">`+B('Copy link',`navigator.clipboard.writeText(D.querySelector('input').value).then(()=>toast('Copied'))`):'<p>Sharing requires a visible live profile.</p>'))
}
function pulse(list){
 return '<h1>Activity</h1><div class=wrap>'+B('New post','composePulse()','primary')+B('Create a clan','go(2);createRoom()')+B('Friends online','hub(\'Friends\')')+'</div><p>Latest 100 posts · eight recent posts per player</p>'+state.posts.map(p=>{
 const author=p.owner===me.id?me:people[p.owner]
 const react=(label,value)=>B(label,`sync('react','${p.id}','${value}')`,p.mine===value?'primary':'')
 return `<section class=panel><div class=row><b>${E(author.name)}</b><small>${E(p.kind)} · ${new Date(p.at).toLocaleString()}</small></div><p>${E(p.text)}</p>${p.image?`<img class=pulseMedia src="${p.image}" alt="Player upload">`:''}${p.clip?`<a target=_blank rel=noreferrer href="${E(p.clip)}">Watch clip ↗</a>`:''}<div class=wrap>${p.kind==='Poll'?react('Yes '+p.yes,'yes')+react('No '+p.no,'no'):react('🔥 '+p.cheers,'cheer')}${p.owner===me.id?act('Delete post','removePost',p.id):B('View player',`more('${p.owner}')`)+B('Report',`block('${p.owner}',true)`)}</div></section>`
 }).join('')+(state.posts.length?'':'<section class=sheet>Start a poll, share your setup or find a group for the next two hours.</section>')
}
function composePulse(){
 modal('Share with players',`<form>${select('Post type','kind',postKinds)}<textarea name=text required maxlength=350 placeholder="What are you playing?"></textarea><label>Screenshot or setup photo<input name=image type=file accept="image/jpeg,image/png,image/webp"></label><label>YouTube or Twitch Clips link<input type=url name=clip></label><small>Visible to players who can see your profile. Remove personal information first.</small><button class=primary>Publish</button></form>`)
 submit(async f=>{
 const file=f.get('image');let image=''
 if(file.size){
 try{
 if(file.size>8000000||!/^image\/(jpeg|png|webp)$/.test(file.type))throw Error()
 const im=await createImageBitmap(file),c=document.createElement('canvas'),ratio=Math.min(1,720/Math.max(im.width,im.height))
 c.width=im.width*ratio;c.height=im.height*ratio;c.getContext('2d').drawImage(im,0,0,c.width,c.height);im.close()
 for(let q=.8;q>.05;q-=.1){image=c.toDataURL('image/jpeg',q);if(image.length<40000)break}
 if(image.length>=40000)throw Error()
 }catch{alert('Choose a smaller photo.');return false}
 }
 return sync('post',null,{text:f.get('text'),kind:f.get('kind'),clip:f.get('clip'),image})
 })
}
function partyTools(k,r){
 const joined=r.members.includes(me.id),host=r.members[0]===me.id
 const team=r.members.map(id=>id===me.id?me:people[id]).filter(Boolean)
 const action=(t,a)=>act(t,a,k)
 const tags=[r.private?'Invitation only':'',r.clan?r.logo+' Clan':'',r.beacon>Date.now()?'⚡ Filling now':''].filter(Boolean).join(' · ')
 if(!joined)return '<p>'+tags+'</p>'
 const pairs=team.flatMap((a,i)=>team.slice(i+1).map(b=>compatibility(a,b)))
 const mean=items=>Math.round(items.reduce((a,b)=>a+b,0)/items.length)
 const chemistry=pairs.length?`<h3>${mean(pairs.map(o=>Object.values(o).reduce((a,b)=>a+b,0)))}% squad chemistry</h3>${Object.entries(compatibility(me,me)).map(([key,max])=>`<div class=row>${key}<meter value="${mean(pairs.map(o=>o[key]))}" max="${max||7}"></meter></div>`).join('')}`:'Invite a second player to see squad chemistry.'
 const invite=host&&r.private?Object.values(people).filter(p=>p.matched&&!r.members.includes(p.id)&&!r.invited?.includes(p.id)).map(p=>B('Invite '+E(p.name),`sync('inviteMember','${k}','${p.id}')`)).join(''):''
 return `<b>${tags}</b><details class=sheet><summary>Squad chemistry · ${team.filter(p=>r.ready?.[p.id]>Date.now()).length}/${team.length} ready</summary>${chemistry}${encoreTools(k,r)}${team.map((p,i)=>`<p>${E(p.name)} · ${!i?'Host':r.roles?.[p.id]?'Officer':'Member'} ${r.ready?.[p.id]>Date.now()?'✓':''} ${E(r.picks?.[p.id]||'')} ${host&&i&&r.clan?B('Toggle officer',`sync('officer','${k}','${p.id}')`):''}</p>`).join('')}<div class=wrap>${action('Ready · 10 min','ready')}${me.games.map((g,i)=>B('Vote '+E(g),`sync('pickGame','${k}',me.games[${i}])`)).join('')}${invite}${host&&r.live&&!r.private?action('Beacon · 15 min','beacon'):''}${host&&r.size<=8?action('Rematch','again')+action('Next week','weekly')+action('Save private squad','keep'):''}</div></details>`
}
function party(list){
 const open=Object.entries(state.rooms).filter(([,r])=>r.live&&r.members.length<r.size&&!r.champion&&!r.rounds).sort((a,b)=>(b[1].beacon||0)-(a[1].beacon||0))
 const online=list.filter(p=>p.online)
 const picks=[...new Set(list.filter(p=>p.friend).flatMap(p=>p.games))].filter(g=>!me.games.includes(g))
 return '<h1>Party Finder</h1><div class=wrap>'+B('Host party','go(1);createRoom()','primary')+B('Squad Roulette','roulette()')+B('Instant squad','quick()')+'</div><section class=sheet><h2>Online by region</h2>'+regions.map(g=>E(g)+' · '+online.filter(p=>p.region===g).length).join(' / ')+'</section>'+open.map(([k,r])=>`<section class=panel>${game(r.game)}<h2>${E(r.title)}</h2>${timing(r)} · ${r.size-r.members.length} open ${partyTools(k,r)}${r.members.includes(me.id)?B('Chat',`openChat('${k}')`):act('Join','join',k,'primary')}</section>`).join('')+(picks.length?'<h2>Games your friends play</h2><div class=wrap>'+picks.map(cover).join('')+'</div>':'')
}
function roulette(){
 const pool=Object.values(people).filter(p=>p.online&&!p.recent&&p.games.some(g=>me.games.includes(g))&&score(p)>=45)
 if(pool.length)more(pool[Math.floor(Math.random()*pool.length)].id);else toast('No compatible players online yet.')
}
function leaders(){
 const all=[me,...Object.values(people)].sort((a,b)=>b.season-a.season||b.stars-a.stars)
 const total=all.reduce((n,p)=>n+p.weekly,0)
 return `<section class=sheet><h2>Season standings</h2><p>${me.streak} day play streak · 90-day season · visible players</p>${all.slice(0,8).map((p,i)=>`<div class=row><b>${i+1} · ${E(p.name)}</b><span>${p.season} days · ${p.stars} ★</span></div>`).join('')}<p>Community goal · ${total}/25 session days this week</p><progress max=25 value=${total}></progress></section>`
}
function commandCenter(){
 const {settings:s,roster,revision,rooms}=state.admin,now=Date.now()
 const gamesTotal=games.map(g=>[g,roster.filter(p=>p.games.includes(g)).length]).sort((a,b)=>b[1]-a[1])
 return `<section class=sheet><h2>Command center</h2><p>${roster.filter(p=>now-p.seen<65000).length} online · ${rooms} groups · ${roster.reduce((n,p)=>n+p.matches,0)/2} matches</p><p>Database revision ${revision} · ${liveFeed?'Live updates':'Polling'}</p>${[1,7,30].map(n=>`<div class=row>Active in ${n}d <meter max=${roster.length} value=${roster.filter(p=>now-p.seen<n*86400000).length}></meter> ${roster.filter(p=>now-p.seen<n*86400000).length}</div>`).join('')}<h3>Top games</h3>${gamesTotal.slice(0,5).map(([g,n])=>E(g)+' · '+n).join('<br>')}<label>Announcement<input id=news maxlength=200 value="${E(s.news||'')}"></label>${select('Featured game','featured',['',...games],s.featured)}<label><input id=pause type=checkbox ${s.pause?'checked':''}> Maintenance mode</label><label><input id=feedOff type=checkbox ${s.feedOff?'checked':''}> Pause posts</label>${B('Publish settings','saveControls()','primary')}<label>Player<select id=awardTo>${roster.map(p=>`<option value="${p.j}">${E(p.name)}</option>`).join('')}</select></label><label>Custom badge · blank removes<input maxlength=35 id=award></label>${B('Set badge','giveAward()')}</section>`
}
async function saveControls(){if(await sync('command','settings',{news:$('#news').value,featured:D.querySelector('[name=featured]').value,pause:$('#pause').checked,feedOff:$('#feedOff').checked}))moderation()}
async function giveAward(){if(await sync('command',$('#awardTo').value,$('#award').value))moderation()}
function bracketView(r,name){
 if(r.kind!=='Tournament')return ''
 return '<details class=sheet><summary>Tournament bracket</summary>'+[r.members,...(r.rounds||[])].map((pool,n)=>'<h3>'+(pool.length===1?'Finalist':'Round '+(n+1))+'</h3>'+pool.map((id,i)=>i%2?'':'<p>'+name(id)+(pool[i+1]?' vs '+name(pool[i+1]):pool.length>1?' · Bye':'')+'</p>').join('')).join('')+'</details>'
}
function scoreRound(k){
 const r=state.rooms[k],pool=r.rounds?.at(-1)||r.members
 modal('Advance winners','<p>Submitting locks registration. If someone leaves, pairings reset.</p><form>'+pool.map((id,i)=>i%2?'':`<label>Match ${1+i/2}<select required name=pick><option value="">Select winner</option>${pool.slice(i,i+2).map(j=>`<option value="${j}" ${!pool[i+1]?'selected':''}>${j===me.id?'You':E(people[j].name)}</option>`).join('')}</select></label>`).join('')+'<button class=primary>Confirm results</button></form>')
 submit(f=>sync('round',k,f.getAll('pick')))
}
function exploreGames(list){
 const links=[['Free games','https://store.epicgames.com/en-US/free-games'],['Steam specials','https://store.steampowered.com/specials/'],['Gaming news','https://store.steampowered.com/news/'],['Live streams','https://www.twitch.tv/directory']]
 const out=(text,url)=>`<a class=linkout rel=noreferrer target=_blank href="${E(url)}">${E(text)} ↗</a>`
 const clans=Object.values(state.rooms).filter(r=>r.clan).map(r=>({r,n:r.members.reduce((sum,id)=>sum+(id===me.id?me:people[id]).weekly,0)})).sort((a,b)=>b.n-a.n)
 const ranked=games.map((g,i)=>({g,i,count:list.filter(p=>p.games.includes(g)).length})).sort((a,b)=>b.count-a.count)
 return '<h1>Explore</h1><div class=wrap>'+links.map(pair=>out(...pair)).join('')+'</div><h2>Weekly clan race</h2>'+(clans.map(({r,n},i)=>`<section class=sheet>${i+1} · ${r.logo} ${E(r.title)} · ${n} check-ins</section>`).join('')||B('Start a clan','go(2);createRoom()'))+'<h2>Game library</h2><p>Ranked by favorite games among visible players. Store and streaming links open externally.</p><div class=split>'+ranked.map(({g,i,count})=>`<div class=sheet>${cover(g)}<p>${E(g)} · ${count} players</p><div class=wrap>${B('Find players',`filter={games:games[${i}]};go(0)`)}${out('Steam','https://store.steampowered.com/search/?term='+encodeURIComponent(g))}${out('Twitch','https://www.twitch.tv/search?term='+encodeURIComponent(g))}</div></div>`).join('')+'</div>'
}
function signals(){
 const {mine,pairs}=state.signals
 const duos=Object.entries(state.rooms).filter(([,r])=>r.duo&&r.members.includes(me.id))
 return `<section class=signalHero><small>SQUADSWIPE / SIGNALS</small><h1>What do you bring?</h1><p>Pick the role you’ll play and the one you need. We’ll show players who want the exact reverse, in the same game and mood, with at least ten minutes together.</p>${B(mine?'Change signal':'Send a signal','signalForm()','primary')} ${mine?B('Stop','sync(\'tune\',null,null)'):''}</section>
 ${duos.map(([k,r])=>`<section class=panel>${game(r.game)}<h2>Both of you said yes</h2><p>${E(r.title)} · ${timing(r)}</p>${B('Open private chat',`openChat('${k}')`,'primary')} ${act('Leave','leave',k)}${encoreTools(k,r)}</section>`).join('')}
 ${mine?`<section class=sheet><div class=row>${game(mine.game)}<b>Until ${new Date(mine.end).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</b></div><h2>${E(mine.offer)} ⇄ ${E(mine.need)}</h2><p>${E(mine.mode)} · ${pairs.length?'Choose one player privately. Changing your pick replaces the previous one.':'No reverse match yet. You can keep browsing while your signal runs.'}</p></section>`:''}
 ${pairs.map(x=>`<section class=panel><div class=flexline>${avatar(people[x.id])}<h2>${E(people[x.id].name)}</h2></div><p>They bring ${E(mine.need)} and want ${E(mine.offer)} · ${x.minutes} minutes together</p>${act(x.asked?'Withdraw my pick':'I’m in if they are','exchange',x.id,'primary')} ${B('View player',`more('${x.id}')`)}</section>`).join('')}
 <section class=sheet><h2>No awkward invites</h2><p>Your pick stays private until you both choose each other. Then a two-person room opens until the earlier signal expires. Different platforms require both players to welcome crossplay. Check game support before starting.</p><h2>One more round?</h2><p>In a group of 2–8, open Squad chemistry and tap Encore. Only a unanimous yes is revealed. Votes expire after 30 minutes or when the room ends.</p></section>`
}
function signalForm(){
 const s=state.signals.mine||{}
 modal('Send a signal',`<form>${select('Game','game',me.games,s.game)}${select('I bring','offer',signalRoles,s.offer||'Support')}${select('I need','need',signalRoles,s.need||'Navigate')}${select('Mood','mode',signalMoods,s.mode)}${select('Minutes available','minutes',[20,40,60,90,120],60)}<small>Only compatible players see this signal. Editing clears your pick. You can be matched while away from the page.</small><button class=primary>Start listening</button></form>`)
 submit(f=>sync('tune',null,{...Object.fromEntries(f),minutes:Number(f.get('minutes'))}))
}
function encoreTools(k,r){
 const vote=state.signals?.encores[k]
 if(!vote)return ''
 return `<div class=sheet><b>${vote.all?'Everyone wants another round!':'One more round?'}</b><p>${vote.all?'Plan it in group chat.':'Private for up to 30 minutes. Only unanimous agreement is shown.'}</p>${act(vote.own?'Withdraw Encore':'Vote Encore','encore',k)}</div>`
}

function crewSearch(){
 let entries=[]
 try{entries=Object.values(JSON.parse(localStorage.getItem('squadsync-v1')||'{}').players||{})}catch{}
 const norm=x=>String(x).trim().toLowerCase()
 const matches=Object.values(people).filter(p=>entries.some(e=>p.games.includes(e.game)&&[p.name,...Object.values(p.handles||{})].some(v=>norm(v)===norm(e.name))))
 modal('Possible teammates','<p>Same game and matching name or handle. Verify identities in game. Contacts stay on this device.</p>'+matches.map(p=>B(E(p.name),`more('${p.id}')`)).join('')+(matches.length?'':'<p>No visible profiles matched your cards yet.</p>'))
}
