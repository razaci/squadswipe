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
 modal('Moderator dashboard',`<p>${roster.length} players · ${reports.length} open reports</p>`+roster.filter(v=>v.j!==me.id).sort((a,b)=>reports.filter(r=>r.j===b.j).length-reports.filter(r=>r.j===a.j).length).map(v=>{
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
 return scene(p)+badges(p)+`<div class=wrap>${p.games.map(cover).join('')}</div><p>${E(p.times.join(' · '))} · ${E(p.region)}</p><div class=wrap>${handles.join(' ')}</div>`
}
function customize(p){
 return `<details class=sheet><summary>Customize profile & gaming links</summary><div id=scenePreview>${scene(p)}</div>${select('Profile background','theme',themes,p.theme)}<label>Custom banner<input type=file accept="image/jpeg,image/png,image/webp" onchange="uploadBanner(this)"></label>${B('Use theme instead',"banner='';document.getElementById('scenePreview').innerHTML=''","mini")}${select('Personality','vibe',vibes,p.vibe)}${select('Status','status',moods,p.status)}${select('Playing now','playing',['',...games],p.playing)}<small>Pick a favorite game or leave blank. Your gaming handles are public to players who see your profile. Links are self-reported.</small>${['Steam','Xbox','Discord','Twitch'].map(k=>`<label>${k==='Steam'?'Steam custom profile name':k}<input name="${k}" maxlength=32 pattern="[a-zA-Z0-9_ .#\\-]{2,32}" value="${E(p.handles?.[k]||'')}"></label>`).join('')}</details>`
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
 return {theme:f.get('theme'),banner,playing:f.get('playing'),status:f.get('status'),vibe:f.get('vibe'),handles:Object.fromEntries(['Steam','Xbox','Discord','Twitch'].map(k=>[k,f.get(k)]))}
}

let section='',radarGame='',tonight=false
function sectionBar(){
 const options=[['Radar','Squad Radar','Target'],['Friends','Friends','Users'],['Locker','Rewards','Trophy'],['Clubs','Communities','Users']]
 return '<div class=clubBar>'+options.map(([k,t,i])=>B(t,`hub('${k}')`,section===k?'active':'',i)).join('')+'</div>'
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
 return `<h1>Rewards</h1>${scene(me)}<div class=split>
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
 }).join('')+'<h2>Events & tournaments</h2>'+B('Host an event','go(1);createRoom()','primary')+events.map(([k,r])=>`<section class=panel>${game(r.game)}<h2>${E(r.title)}</h2>${eventTools(k,r)}<p>${timing(r)} · ${r.members.length}/${r.size}</p>${r.members.includes(me.id)?B('Group chat',`openChat('${k}')`)+B('Calendar',`calendarFile('${k}')`):r.champion?'Finished':r.members.length<r.size?act('Join','join',k,'primary'):'Full'}</section>`).join('')
}
function eventTools(k,r){
 if(!r.kind)return ''
 const name=id=>id===me.id?'You':E(people[id]?.name||'Former player')
 return '<small>'+E(r.kind)+'</small>'+(r.champion?'<h3>Winner · '+name(r.champion)+'</h3>':r.kind==='Tournament'&&r.members[0]===me.id&&r.start<=Date.now()&&r.members.length>1?B('Record winner',`recordWinner('${k}')`):'')
}
function recordWinner(k){
 modal('Final result','<form><label>Select the winner<select name=winner>'+state.rooms[k].members.map(id=>`<option value="${id}">${id===me.id?'You':E(people[id].name)}</option>`).join('')+'</select></label><button class=primary>Confirm final result</button></form>')
 submit(f=>sync('winner',k,f.get('winner')))
}
function callInvite(){
 if(confirm('Send a Jitsi Meet link in this chat? Anyone with the link can join. Calls open on Jitsi, which may ask the host to sign in.'))sync('msg',chat,'https://meet.jit.si/SquadSwipe-'+crypto.randomUUID())
}
