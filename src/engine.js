function account(p){return {p,likes:[],passed:[],saved:[],blocked:[],invites:[],seen:Date.now(),votes:[]}}
function pair(a,b){return [a,b].sort().join('-')}
function visible(db,id,j){return db.users[j]&&!(db.users[j].until>Date.now())&&!db.users[id].blocked.includes(j)&&!db.users[j].blocked.includes(id)}
function mutual(db,id,j){return db.users[id].likes.includes(j)&&db.users[j].likes.includes(id)}
function view(db,id){
 const u=db.users[id],people={},logs={},rooms={}
 for(const [j,v] of Object.entries(db.users))if(j!==id&&visible(db,id,j)&&(!v.p.hidden||mutual(db,id,j)||Object.values(db.rooms).some(r=>r.end>Date.now()&&r.members.includes(j)&&r.members.includes(id)))){
 const asked=!!v.friends?.includes(id),sent=!!u.friends?.includes(j);people[j]={asked,sent,friend:asked&&sent,...v.p,...progress(db,j),id:j,online:!v.p.invisible&&Date.now()-v.seen<65000||!!v.bot,matched:mutual(db,id,j),request:v.likes.includes(id)&&!u.likes.includes(j)&&!u.passed.includes(j),invite:v.invites.includes(id)&&!u.passed.includes(j),stars:Object.values(db.users).filter(x=>x.votes.includes(j)).length}
 if(people[j].matched)logs[j]=db.logs[pair(id,j)]||[]
 }
 for(const [k,r] of Object.entries(db.rooms))if(r.members.every(j=>visible(db,id,j))&&r.end>Date.now()){
 if(!r.members.includes(id)&&r.members.some(j=>!people[j]))continue;rooms[k]=r;if(r.members.includes(id))logs[k]=db.logs[k]||[]
 }
 return {read:u.read||{},me:{...u.p,...progress(db,id),id},people,logs,rooms,likes:u.likes,passed:u.passed,saved:u.saved,votes:u.votes}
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
 db.rooms['r'+(++db.seq)]={kind:data.hours&&['Tournament','Event'].includes(data.kind)?data.kind:'',start,title:data.title,game:data.game,size:data.size,members:[id],end:data.hours?start+data.hours*3600000:9e15,live:!!data.hours};return
 }
 if(r&&r.members.every(x=>visible(db,id,x))&&r.end>Date.now()){
 if(a==='winner'&&r.kind==='Tournament'&&r.members[0]===id&&r.start<=Date.now()&&r.members.length>1&&!r.champion&&r.members.includes(data)){r.champion=data;return}
 if(a==='join'&&r.champion)throw Error('Tournament finished.')
 if(a==='join'&&r.instant&&r.members.some(x=>db.users[x].p.platform!==u.p.platform||db.users[x].p.region!==u.p.region))throw Error('Only matching regions and platforms can join this instant squad.')
 if(a==='join'&&r.members.length<r.size&&!r.members.includes(id)){r.members.push(id);return}
 if(a==='leave'&&r.members.includes(id)){r.members=r.members.filter(x=>x!==id);if(!r.members.length)delete db.rooms[j];return}
 }
 if(a==='msg'&&data?.trim?.()&&typeof data==='string'&&data.trim()&&data.length<=600&&((r&&view(db,id).rooms[j]&&r.members.includes(id))||(v&&visible(db,id,j)&&mutual(db,id,j)))){
 const log=db.logs[r?j:pair(id,j)]??=[];if(log.slice(-3).some(m=>m.id===id&&m.text===data&&Date.now()-m.time<10000))throw Error('Please avoid duplicate messages.');log.push({id,text:data,time:Date.now()});if(v?.bot)log.push({id:j,text:'[Demo] Sounds good! Want to queue up?'});return
 }
 if(!v||id===j||!visible(db,id,j))throw Error('Player or lobby unavailable')
 switch(a){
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

const moods=['Online','Looking for squad','In game','Away'],themes=['Aurora','Solar flare','Deep sea','Starlight'],vibes=['Laid-back','Focused','Talkative','Quiet','Patient','Goofy']
function decorate(p){
 const extra={status:moods.includes(p.status)?p.status:'Online',theme:themes.includes(p.theme)?p.theme:themes[0],playing:p.games.includes(p.playing)?p.playing:'',vibe:vibes.includes(p.vibe)?p.vibe:vibes[0],frame:0}
 if(typeof p.banner==='string'&&p.banner.length<30000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p.banner))extra.banner=p.banner
 if([1,2,3].includes(p.frame))extra.frame=p.frame
 const handles={}
 for(const k of ['Steam','Xbox','Twitch','Discord'])if(typeof p.handles?.[k]==='string'&&/^[a-zA-Z0-9_ .#-]{2,32}$/.test(p.handles[k]))handles[k]=p.handles[k]
 return {...extra,handles}
}
function compatibility(a,b){
 const same=k=>a[k]===b[k],shared=k=>b[k].filter(x=>a[k].includes(x)).length/Math.max(a[k].length,b[k].length)
 return {'Games':Math.round(shared('games')*30),'Schedule':Math.round(shared('times')*20),'Play style':Math.round(shared('styles')*15),'Platform':same('platform')?10:0,'Skill':same('skill')?8:0,'Region':same('region')?5:0,'Mic':same('mic')?5:0,'Personality':a.vibe&&same('vibe')?7:0}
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
 return {xp,level:1+Math.floor(xp/100),stars,badges,weekly,days:days.length,today:days.includes(Math.floor(Date.now()/86400000)),frame:u.frame||0}
}
function checkin(db,id,j){
 const r=db.rooms[j],u=db.users[id],day=Math.floor(Date.now()/86400000)
 if(!r?.live||!r.members.includes(id)||r.start>Date.now()||r.end<=Date.now()||!r.members.every(k=>visible(db,id,k))||r.members.length<2)throw Error('Join an active session with another player first.')
 if((u.days??=[]).includes(day))throw Error('Already checked in today.')
 u.days.push(day)
 if(progress(db,id).weekly===3)u.bonus=(u.bonus||0)+50
}

export {account,valid,update,view}
