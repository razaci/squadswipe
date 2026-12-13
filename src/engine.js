function account(p){return {p,likes:[],passed:[],saved:[],blocked:[],invites:[],seen:Date.now(),votes:[]}}
function pair(a,b){return [a,b].sort().join('-')}
function visible(db,id,j){return db.users[j]&&!(db.users[j].until>Date.now())&&!db.users[id].blocked.includes(j)&&!db.users[j].blocked.includes(id)}
function mutual(db,id,j){return db.users[id].likes.includes(j)&&db.users[j].likes.includes(id)}
function view(db,id){
 const u=db.users[id],people={},logs={},rooms={}
 for(const [j,v] of Object.entries(db.users))if(j!==id&&visible(db,id,j)&&(!v.p.hidden||mutual(db,id,j)||Object.values(db.rooms).some(r=>r.end>Date.now()&&r.members.includes(j)&&r.members.includes(id)))){
 const asked=!!v.friends?.includes(id),sent=!!u.friends?.includes(j);people[j]={recent:(u.cooldown?.[j]||0)>Date.now(),asked,sent,friend:asked&&sent,...v.p,toon:v.toons?.find(t=>t.id===v.activeToon),...progress(db,j),id:j,online:!v.p.invisible&&Date.now()-v.seen<65000||!!v.bot,matched:mutual(db,id,j),request:v.likes.includes(id)&&!u.likes.includes(j)&&!u.passed.includes(j),invite:v.invites.includes(id)&&!u.passed.includes(j),stars:Object.values(db.users).filter(x=>x.votes.includes(j)).length}
 if(people[j].matched)logs[j]=db.logs[pair(id,j)]||[]
 }
 for(const [k,r] of Object.entries(db.rooms))if(r.members.every(j=>visible(db,id,j))&&r.end>Date.now()){
 if(r.private&&!r.members.includes(id)&&!r.invited?.includes(id))continue; if(!r.members.includes(id)&&r.members.some(j=>!people[j]))continue;rooms[k]=r.members[0]===id?r:{...r,invited:undefined};if(r.members.includes(id))logs[k]=db.logs[k]||[]
 }
 return {pins:u.pins||[],signals:signalView(db,id,people,rooms),posts:communityView(db,id,people),read:u.read||{},toons:u.toons||[],me:{...u.p,toon:u.toons?.find(t=>t.id===u.activeToon),...progress(db,id),id},people,logs,rooms,likes:u.likes,passed:u.passed,saved:u.saved,votes:u.votes}
}
function valid(p){
 if(!p||!/^[-a-zA-Z0-9_]{2,20}$/.test(p.name)||typeof p.bio!='string'||p.bio.length>180||![0,1,2,3].includes(p.pic)||!['games','styles','times'].every(k=>Array.isArray(p[k])&&p[k].length&&p[k].every(t=>typeof t=='string'&&t.length<40&&t.length))||!['platform','region','skill','mic'].every(k=>typeof p[k]=='string'&&p[k].length<40))throw Error('Check your profile fields.')
 if(p.photo&&!(typeof p.photo==='string'&&p.photo.length<46000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p.photo)))throw Error('Invalid image')
 if(p.games.length>8)throw Error('Select up to eight games.')
 p.hidden=!!p.hidden;p.invisible=!!p.invisible;return Object.assign(decorate(p),Object.fromEntries(['hidden','invisible','photo','name','bio','pic','games','styles','times','platform','region','skill','mic'].map(k=>[k,p[k]])))
}
function update(db,id,{a,j,data}){
 const u=db.users[id],v=db.users[j],r=db.rooms[j],add=k=>{if(!u[k].includes(j))u[k].push(j)},remove=k=>u[k]=u[k].filter(x=>x!==j)
 u.seen=Date.now()
 if(!a)return
 if(a==='pinGame'){
 if(typeof data!=='string'||!data.trim()||data.length>48)throw Error('Check game title.')
 const pins=u.pins??=[]
 if(pins.includes(data))u.pins=pins.filter(g=>g!==data)
 else if(pins.length<100)pins.unshift(data)
 else throw Error('Please unpin a game first.')
 return
 }
 if(['collect','equip','retire'].includes(a))return toonAction(db,u,a,data)
 if(a==='tune'||a==='encore'||a==='exchange')return tune(db,id,a,j,data)
 if(['post','react','removePost','ready','pickGame','beacon','officer','inviteMember','again','keep','weekly'].includes(a))return socialize(db,id,a,j,data)
 if(a==='read'){
 const log=view(db,id).logs[j]
 if(Array.isArray(log)&&Number.isInteger(data)&&data>=0&&data<=log.length)(u.read??={})[j]=data
 return
 }
 if(a==='frame'&&Number.isInteger(data)&&frameNames[data]&&progress(db,id).level>data){u.frame=data;return}
 if(a==='checkin')return checkin(db,id,j)
 if(a==='instant')return instant(db,id,data)
 if(a==='profile'){u.p=valid(data);return}
 if(a==='undo'){u.passed.pop();return}
 if(a==='reset'){u.passed=[];return}
 if(a==='club'&&u.p.games.includes(data)){
 const open=Object.values(db.rooms).filter(x=>x.club&&x.game===data&&x.end>Date.now())
 if(open.some(x=>x.members.includes(id)))throw Error('Already joined.')
 const club=open.find(x=>x.members.length<x.size&&x.members.every(y=>visible(db,id,y)))
 if(club)club.members.push(id)
 else db.rooms['r'+(++db.seq)]={club:true,start:Date.now(),title:data+' community',game:data,size:50,members:[id],end:9e15,live:false}
 return
 }
 if(a==='create'){
 if(!data||typeof data.title!='string'||!data.title.trim()||data.title.length>80||!u.p.games.includes(data.game)||![2,3,4,5,6,8].includes(data.size)||![1,2,3,4,0].includes(data.hours))throw Error('Check lobby settings')
 if(data.start&&(!Number.isSafeInteger(data.start)||data.start<=Date.now()||data.start>Date.now()+366*86400000||!data.hours))throw Error('Choose a future start within one year.')
 const start=data.start||Date.now()
 db.rooms['r'+(++db.seq)]={private:data.type==='Private',clan:data.type==='Clan',logo:['⚡','🐺','🔥','🌙'].includes(data.logo)?data.logo:'⚡',kind:data.hours&&['Tournament','Event'].includes(data.kind)?data.kind:'',start,title:data.title,game:data.game,size:data.size,members:[id],end:data.hours?start+data.hours*3600000:9e15,live:!!data.hours};return
 }
 if(r&&r.members.every(x=>visible(db,id,x))&&r.end>Date.now()){
 if(a==='round'&&r.kind==='Tournament'&&r.members[0]===id&&r.start<=Date.now()&&r.members.length>=2&&!r.champion){
 const pool=r.rounds?.at(-1)||r.members
 if(!Array.isArray(data)||data.length!==Math.ceil(pool.length/2)||!data.every((x,i)=>pool.slice(2*i,2*i+2).includes(x)))throw Error('Check bracket winners.')
 ;(r.rounds??=[]).push(data)
 if(data.length===1)r.champion=data[0]
 return
 }
 if(a==='winner'&&!r.rounds&&r.kind==='Tournament'&&r.members[0]===id&&r.start<=Date.now()&&r.members.length>1&&!r.champion&&r.members.includes(data)){r.champion=data;return}
 if(a==='join'&&r.private&&!r.invited?.includes(id))throw Error('Only invited players can join.')
 if(a==='join'&&(r.champion||r.rounds))throw Error('Tournament finished.')
 if(a==='join'&&r.instant&&r.members.some(x=>db.users[x].p.platform!==u.p.platform||db.users[x].p.region!==u.p.region))throw Error('Only matching regions and platforms can join this instant squad.')
 if(a==='join'&&r.members.length<r.size&&!r.members.includes(id)){r.members.push(id);return}
 if(a==='leave'&&r.members.includes(id)){delete r.rounds;for(const key of ['roles','ready','picks'])if(r[key])delete r[key][id];r.invited=r.invited?.filter(x=>x!==id);r.members=r.members.filter(x=>x!==id);if(!r.members.length)delete db.rooms[j];return}
 }
 if(a==='msg'&&data?.trim?.()&&typeof data==='string'&&data.trim()&&data.length<=600&&((r&&view(db,id).rooms[j]&&r.members.includes(id))||(v&&visible(db,id,j)&&mutual(db,id,j)))){
 const log=db.logs[r?j:pair(id,j)]??=[];if(log.slice(-3).some(m=>m.id===id&&m.text===data&&Date.now()-m.time<10000))throw Error('Please avoid duplicate messages.');log.push({id,text:data,time:Date.now()});if(v?.bot)log.push({id:j,text:'[Demo] Sounds good! Want to queue up?'});return
 }
 if(!v||id===j||!visible(db,id,j))throw Error('Player or lobby unavailable')
 switch(a){
 case 'revisit':remove('passed');break
 case 'unmatch':remove('likes');remove('invites');add('passed');v.likes=v.likes.filter(x=>x!==id);v.invites=v.invites.filter(x=>x!==id);for(const [player,other] of [[v,id],[u,j]]){player.friends=(player.friends||[]).filter(x=>x!==other);(player.cooldown??={})[other]=Date.now()+604800000}break
 case 'like':case 'invite':add('likes');remove('passed');if(a==='invite')add('invites');break
 case 'pass':add('passed');break
 case 'friend':
 if(!mutual(db,id,j))throw Error('Only matches can be friends.')
 u.friends??=[];if(u.friends.includes(j)){remove('friends');v.friends=(v.friends||[]).filter(x=>x!==id)}else add('friends')
 break
 case 'save':u.saved.includes(j)?remove('saved'):add('saved');break
 case 'vote':if(mutual(db,id,j))add('votes');break
 case 'report':db.reports.push({id,j,data:String(data).slice(0,500),time:Date.now()})
 case 'block':add('blocked');break
 default:throw Error('Action unavailable')
 }
}

const goalsList=['Drop-in','Permanent teammate','Competitive','Achievement hunter','Casual','Ranked grind'],commsList=['Either','Text','Voice'],crossList=['Same platform','Crossplay welcome']
const moods=['Online','Looking for squad','In game','Away'],themes=['Aurora','Solar flare','Deep sea','Starlight'],vibes=['Laid-back','Focused','Talkative','Quiet','Patient','Goofy']
function decorate(p){
 const extra={goal:goalsList.includes(p.goal)?p.goal:goalsList[0],comms:commsList.includes(p.comms)?p.comms:'Either',cross:crossList.includes(p.cross)?p.cross:crossList[0],zone:Number.isInteger(p.zone)&&Math.abs(p.zone)<=840?p.zone:null,headline:String(p.headline||'').slice(0,75),achievement:String(p.achievement||'').slice(0,90),status:moods.includes(p.status)?p.status:'Online',theme:themes.includes(p.theme)?p.theme:themes[0],playing:p.games.includes(p.playing)?p.playing:'',vibe:vibes.includes(p.vibe)?p.vibe:vibes[0],frame:0}
 if(typeof p.banner==='string'&&p.banner.length<30000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p.banner))extra.banner=p.banner
 if([1,2,3].includes(p.frame))extra.frame=p.frame
 const handles={}
 for(const k of ['Steam','Xbox','Twitch','Discord','PlayStation'])if(typeof p.handles?.[k]==='string'&&/^[a-zA-Z0-9_ .#-]{2,32}$/.test(p.handles[k]))handles[k]=p.handles[k]
 return {...extra,handles}
}
function compatibility(a,b){
 const same=k=>a[k]===b[k],shared=k=>b[k].filter(x=>a[k].includes(x)).length/Math.max(a[k].length,b[k].length)
 return {'Games':Math.round(shared('games')*30),'Schedule':Math.round(shared('times')*20),'Play style':Math.round(shared('styles')*15),'Platform':same('platform')||a.cross===crossList[1]&&b.cross===crossList[1]?10:0,'Skill':same('skill')?8:0,'Region':same('region')?5:0,'Mic':same('mic')?5:0,'Personality':a.vibe&&same('vibe')?7:0}
}
function rating(a,b){return Object.values(compatibility(a,b)).reduce((a,b)=>a+b,0)}


function instant(db,id,data){
 const p=db.users[id].p,now=Date.now()
 if(!p.games.includes(data.game)||![2,3,4,5,6,8].includes(data.size)||![1,2,3,4].includes(data.hours))throw Error('Check lobby settings')
 const start=data.start||now
 if(!Number.isSafeInteger(start)||start<now-60000||start>now+86400000)throw Error('Check the start time.')
 let options=Object.entries(db.rooms).filter(([,r])=>r.instant&&r.game===data.game&&r.size===data.size&&r.end>now+60000&&Math.abs(r.start-start)<1800000&&r.members.every(j=>visible(db,id,j)&&p.platform===db.users[j].p.platform&&p.region===db.users[j].p.region))
 if(options.some(([,r])=>r.members.includes(id)))throw Error('Already in a matching lobby.')
 const fit=r=>r.members.reduce((sum,j)=>sum+rating(p,db.users[j].p),0)/r.members.length
 const found=options.filter(([,r])=>r.members.length<r.size).sort(([,x],[,y])=>fit(y)-fit(x))[0]
 if(found){found[1].members.push(id);return}
 if(Object.values(db.rooms).filter(r=>r.instant&&r.end>now&&r.members.includes(id)).length>=3)throw Error('Please leave an existing instant group first.')
 db.rooms['r'+(++db.seq)]={instant:true,live:true,title:'Instant squad · '+p.region+' · '+p.platform,game:data.game,start,end:start+data.hours*3600000,size:data.size,members:[id]}
}

const frameNames=['Classic','Lime circuit','Ice halo','Gold crest']
function progress(db,id){
 const u=db.users[id],stars=Object.values(db.users).filter(x=>x.votes.includes(id)).length
 const days=u.days||[],week=Math.floor((Date.now()/86400000+3)/7),weekly=days.filter(d=>Math.floor((d+3)/7)===week).length
 const xp=days.length*40+stars*20+(u.bonus||0)
 const badges=[u.founding&&'Founding member',stars>0&&'Good teammate',stars>=5&&'Squad favorite',days.length>0&&'First run',days.length>=7&&'Regular',u.bonus&&'Weekly champion'].filter(Boolean)
 let streak=0,day=Math.floor(Date.now()/86400000)
 if(!days.includes(day))day--
 while(days.includes(day--))streak++
 const season=days.filter(x=>Math.floor(x/90)===Math.floor(Date.now()/86400000/90)).length
 if(streak>=3)badges.push('On fire')
 if(u.award)badges.push(u.award)
 return {streak,season,xp,level:1+Math.floor(xp/100),stars,badges,weekly,days:days.length,today:days.includes(Math.floor(Date.now()/86400000)),frame:u.frame||0}
}
function checkin(db,id,j){
 const r=db.rooms[j],u=db.users[id],day=Math.floor(Date.now()/86400000)
 if(!r?.live||!r.members.includes(id)||r.start>Date.now()||r.end<=Date.now()||!r.members.every(k=>visible(db,id,k))||r.members.length<2)throw Error('Join an active session with another player first.')
 if((u.days??=[]).includes(day))throw Error('Already checked in today.')
 u.days.push(day)
 if(progress(db,id).weekly===3)u.bonus=(u.bonus||0)+50
}
const postKinds=['Update','Looking for group','Setup','Screenshot','Highlight','Meme','Poll','Recruitment']
function communityView(db,id,people){
 const posts=[],now=Date.now()
 for(const owner of [id,...Object.keys(people)]){
 const player=db.users[owner]
 for(const p of player.posts||[]){
 if(p.expires&&now>=p.expires)continue
 const votes=Object.values(p.votes)
 posts.push({id:p.id,owner,text:p.text,kind:p.kind,at:p.at,image:p.image,clip:p.clip,yes:votes.filter(x=>x==='yes').length,no:votes.filter(x=>x==='no').length,cheers:votes.filter(x=>x==='cheer').length,mine:p.votes[id]})
 }}
 return posts.sort((a,b)=>b.at-a.at).slice(0,100)
}
function socialize(db,id,a,j,d){
 const u=db.users[id],r=db.rooms[j],now=Date.now()
 if(a==='post'){
 if(!postKinds.includes(d?.kind)||typeof d.text!=='string'||!d.text.trim()||d.text.length>350)throw Error('Check post text.')
 const posts=u.posts??=[]
 if(posts[0]?.at>now-15000)throw Error('Please wait 15 seconds between posts.')
 const image=typeof d.image==='string'&&d.image.length<40000&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(d.image)?d.image:''
 const clip=typeof d.clip==='string'&&/^https:\/\/(youtu\.be|www\.youtube\.com|clips\.twitch\.tv)\/[\w?=&/-]{1,150}$/.test(d.clip)?d.clip:''
 if(d.clip&&!clip)throw Error('Check your YouTube or Twitch clip link.')
 posts.unshift({id:'p'+(++db.seq),text:d.text.trim(),kind:d.kind,at:now,image,clip,votes:{},expires:d.kind==='Looking for group'?now+7200000:0})
 u.posts=posts.slice(0,8);return
 }
 if(a==='removePost'){u.posts=(u.posts||[]).filter(p=>p.id!==j);return}
 if(a==='react'){
 const shown=view(db,id).posts.find(p=>p.id===j)
 if(!shown||!(shown.kind==='Poll'?['yes','no']:['cheer']).includes(d))throw Error('Check reaction.')
 const v=db.users[shown.owner].posts.find(p=>p.id===j).votes
 if(v[id]===d)delete v[id];else v[id]=d
 return
 }
 if(!r||!view(db,id).rooms[j]||!r.members.includes(id))throw Error('Join the party first.')
 const host=r.members[0]===id
 if(a==='ready'){const ready=r.ready??={};ready[id]=ready[id]>now?0:now+600000;return}
 if(a==='pickGame'&&u.p.games.includes(d)){(r.picks??={})[id]=d;return}
 if(a==='beacon'&&host&&r.live&&!r.private){r.beacon=now+900000;return}
 if(a==='officer'&&host&&r.clan&&r.members.includes(d)&&d!==id){const roles=r.roles??={};roles[d]=!roles[d];return}
 if(a==='inviteMember'&&typeof d==='string'&&Object.hasOwn(db.users,d)&&host&&r.private&&mutual(db,id,d)&&r.members.every(x=>visible(db,x,d))){if(!(r.invited??=[]).includes(d))r.invited.push(d);return}
 if(['again','keep','weekly'].includes(a)&&host&&r.members.length<=8&&Object.values(db.rooms).filter(x=>x.members[0]===id&&x.end>now).length<12){
 const start=a==='weekly'?Math.max(r.start,now)+604800000:now
 db.rooms['r'+(++db.seq)]={game:r.game,title:r.title,size:r.size,private:true,invited:r.members.slice(1),members:[id],start,end:a==='keep'?9e15:start+7200000,live:a!=='keep'};return
 }
 throw Error('Only eligible hosts can make this change.')
}
const signalRoles=['Support','Navigate','Teach','Learn','Lead','Follow'],signalMoods=['Easygoing','Focused','Quiet • text only','Goofy']
function signalView(db,id,people,rooms){
 const u=db.users[id],now=Date.now(),mine=u.signal?.end>now?u.signal:null,pairs=[],encores={}
 if(mine)for(const [j,p] of Object.entries(people)){
 const v=db.users[j],s=v.signal
 if(!s||s.end<=now||p.recent||((u.p.hidden||p.hidden)&&!p.matched))continue
 if(s.game!==mine.game||s.mode!==mine.mode||mine.offer!==s.need||mine.need!==s.offer)continue
 if(p.platform!==u.p.platform&&!(p.cross===crossList[1]&&u.p.cross===crossList[1]))continue
 if(!p.games.includes(s.game)||!u.p.games.includes(s.game))continue
 const minutes=Math.floor((Math.min(mine.end,s.end)-now)/60000)
 if(minutes>=10)pairs.push({id:j,minutes,asked:mine.pick===j&&mine.target===s.version})
 }
 for(const [k,r] of Object.entries(rooms)){
 if(!r.members.includes(id)||r.members.length<2||r.members.length>8)continue
 const own=u.encores?.[k]>now
 encores[k]={own,all:own&&r.members.every(j=>db.users[j].encores?.[k]>now)}
 }
 return {mine,pairs,encores}
}
function tune(db,id,a,j,d){
 const u=db.users[id],now=Date.now()
 if(a==='tune'){
 if(d===null){delete u.signal;return}
 if(!u.p.games.includes(d?.game)||!signalMoods.includes(d.mode)||!signalRoles.includes(d.offer)||!signalRoles.includes(d.need)||d.offer===d.need||![20,40,60,90,120].includes(d.minutes))throw Error('Check the game, time and two different roles.')
 u.signal={version:++db.seq,game:d.game,offer:d.offer,need:d.need,mode:d.mode,end:now+d.minutes*60000}
 return
 }
 const snapshot=view(db,id)
 if(a==='encore'){
 if(!Object.hasOwn(snapshot.signals.encores,j))throw Error('Join a group of 2–8 players first.')
 const votes=u.encores??={}
 for(const k in votes)if(votes[k]<=now)delete votes[k]
 if(votes[j])delete votes[j];else votes[j]=Math.min(now+1800000,db.rooms[j].end)
 return
 }
 if(!snapshot.signals.pairs.some(x=>x.id===j))throw Error('This signal is no longer available.')
 const v=db.users[j],s=u.signal
 if(s.pick===j&&s.target===v.signal.version){delete s.pick;return}
 s.pick=j;s.target=v.signal.version
 if(v.signal.pick!==id||v.signal.target!==s.version)return
 if([id,j].some(x=>Object.values(db.rooms).filter(r=>r.duo&&r.end>now&&r.members.includes(x)).length>=3))throw Error('Please leave a previous duo first.')
 db.rooms['r'+(++db.seq)]={duo:true,private:true,title:s.mode+' · '+s.offer+' + '+s.need,game:s.game,start:now,end:Math.min(s.end,v.signal.end),size:2,members:[id,j],live:true}
 delete u.signal;delete v.signal
}
const toonMarks=['✦','◈','☄','♜','⚡','☽','♞','▲']
function toonAction(db,u,a,d){
 const list=u.toons??=[]
 if(a==='collect'){
 const clean=(s,n)=>typeof s==='string'?s.trim().slice(0,n):''
 const game=clean(d?.game,48),name=clean(d?.name,48),role=clean(d?.role,48),hero=clean(d?.hero,55)
 if(!name||!game||!role||!toonMarks.includes(d?.mark))throw Error('Check your character details.')
 if(list.length>=100)throw Error('Please remove a character before adding another.')
 if(list.some(t=>t.name===name&&t.game===game&&t.hero===hero))throw Error('Already in your collection.')
 list.unshift({id:++db.seq,name,game,role,hero,mark:d.mark})
 return
 }
 if(a==='equip'&&d===null){delete u.activeToon;return}
 const t=list.find(t=>t.id===d)
 if(!t)throw Error('Check your collection.')
 if(a==='equip')u.activeToon=t.id
 else{u.toons=list.filter(t=>t.id!==d);if(u.activeToon===d)delete u.activeToon}
}

export {account,valid,update,view}
