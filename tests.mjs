import test from 'node:test'
import assert from 'node:assert/strict'
import {onRequestPost} from './functions/api.js'
const origin='https://beta.example',env={SUPABASE_URL:'https://mock.example',SUPABASE_PUBLISHABLE_KEY:'pub',SUPABASE_SECRET_KEY:'server-only'}
let row={rev:0,payload:{users:{},rooms:{},logs:{},seq:0,reports:[]}}
global.fetch=async(url,opt)=>{
 if(url.includes('/auth/v1/user'))return Response.json({id:opt.headers.Authorization.slice(-1).repeat(36),app_metadata:{squad_admin:opt.headers.Authorization.endsWith('c')}})
 if(url.includes('/auth/v1/'))return Response.json({access_token:'a',expires_in:3600})
 assert.equal(opt.headers.apikey,'server-only')
 const body=JSON.parse(opt.body)
 if(url.endsWith('squad_read'))return Response.json(row)
 if(body.expected!==row.rev)return Response.json(false)
 for(let [k,j,v] of body.changes)if(k==='meta')row.payload[j]=v;else if(v===null)delete row.payload[k][j];else row.payload[k][j]=v
 row.rev++
 return Response.json(true)
}
const p={games:['Raft'],times:['Weekends'],styles:['Casual'],region:'NA West',skill:'Beginner',platform:'PC',mic:'No mic',pic:0,bio:'',name:'Fox'}
async function call(token,a,j,data){
 let request=new Request(origin+'/api',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',Cookie:token?'__Host-squad='+token:''},body:JSON.stringify({a,j,data,password:'dummy-test',login:'mock@example.com'})})
 return (await onRequestPost({request,env})).json()
}
test('signed-out, registration, chat privacy and blocking',async()=>{
 assert.equal(await call(),null)
 const x=(await call(null,'register',undefined,p)).me.id
 assert.ok((await call('b')).onboard)
 const y=(await call('b','profile',undefined,{...p,name:'Hawk'})).me.id
 assert.ok((await call('a','msg',y,'hi')).error)
 await call('a','like',y)
 await call('b','like',x)
 await call('a','msg',y,'hi')
 assert.equal((await call('b')).logs[x][0].text,'hi')
 assert.deepEqual((await call('c','profile',undefined,p)).logs,{})
 await call('b','block',x)
 assert.equal((await call('a')).people[y],undefined)
})
test('moderation is not available to ordinary players',async()=>{
 assert.ok((await call('a','moderate','u'+'b'.repeat(36),'ban')).error)
 assert.equal((await call('a')).admin,undefined)
})

import {account,update,view,valid} from './src/engine.js'
function testDB(){
 const users={}
 for(const id of ['u1','u2','u3'])users[id]=account(valid({...p,name:id}))
 return {users,seq:0,rooms:{},logs:{},reports:[]}
}
test('instant groups honor player consent, capacity and blocked members',()=>{
 const db=testDB(),data={game:'Raft',size:2,hours:2}
 update(db,'u1',{a:'instant',data})
 update(db,'u2',{a:'instant',data})
 assert.deepEqual(db.rooms.r1.members,['u1','u2'])
 update(db,'u3',{a:'instant',data})
 assert.deepEqual(db.rooms.r2.members,['u3'])
 update(db,'u2',{a:'block',j:'u1'})
 assert.deepEqual(view(db,'u2').rooms.r1,undefined)
})
test('only mutual matches can become friends',()=>{
 const db=testDB()
 assert.throws(()=>update(db,'u1',{a:'friend',j:'u2'}))
 for(const a of ['like','friend'])for(const [id,j] of [['u1','u2'],['u2','u1']])update(db,id,{a,j})
 assert(view(db,'u2').people.u1.friend)
 update(db,'u2',{a:'friend',j:'u1'})
 assert(!view(db,'u1').people.u2.friend)
})

test('check-in requires another player and prevents repeat XP',()=>{
 const db=testDB(),data={game:'Raft',size:2,hours:2}
 update(db,'u1',{a:'instant',data})
 const check=()=>update(db,'u1',{a:'checkin',j:'r1'})
 assert.throws(check)
 update(db,'u2',{a:'instant',data})
 check();assert.throws(check)
 assert.equal(view(db,'u1').me.xp,40)
 assert.throws(()=>update(db,'u1',{a:'frame',data:3}))
})
test('community membership and host-only tournament result',()=>{
 const db=testDB()
 for(const id of ['u1','u2'])update(db,id,{a:'club',data:'Raft'})
 assert.equal(db.rooms.r1.members.length,2)
 update(db,'u1',{a:'create',data:{game:'Raft',title:'Race',kind:'Tournament',hours:2,size:4}})
 update(db,'u2',{a:'join',j:'r2'})
 const result={a:'winner',j:'r2',data:'u2'}
 assert.throws(()=>update(db,'u2',result))
 update(db,'u1',result)
 assert.equal(db.rooms.r2.champion,'u2')
 assert.throws(()=>update(db,'u1',result))
})
test('feed privacy, votes and blocks',()=>{
 const db=testDB()
 update(db,'u1',{a:'post',data:{text:'Play?',kind:'Poll'}})
 update(db,'u2',{a:'react',j:'p1',data:'yes'})
 update(db,'u2',{a:'react',j:'p1',data:'no'})
 assert.equal(view(db,'u1').posts[0].yes,0)
 assert.equal(view(db,'u1').posts[0].no,1)
 update(db,'u1',{a:'block',j:'u2'})
 assert.equal(view(db,'u2').posts.length,0)
 assert.throws(()=>update(db,'u2',{a:'react',j:'p1',data:'yes'}))
})
test('private rooms require an invitation',()=>{
 const db=testDB()
 update(db,'u1',{a:'create',data:{game:'Raft',title:'Crew',hours:0,size:4,type:'Private'}})
 assert(!view(db,'u2').rooms.r1)
 assert.throws(()=>update(db,'u2',{a:'join',j:'r1'}))
 for(const [id,j] of [['u1','u2'],['u2','u1']])update(db,id,{a:'like',j})
 update(db,'u1',{a:'inviteMember',j:'r1',data:'u2'})
 update(db,'u2',{a:'join',j:'r1'})
 update(db,'u2',{a:'ready',j:'r1'})
 assert(view(db,'u1').rooms.r1.ready.u2>Date.now())
})
test('production endpoint accepts posts, reactions and authorized owner controls',async()=>{
 const c=await call('c','profile',undefined,p)
 assert(c.admin)
 const post=await call('c','post',null,{kind:'Update',text:'Hello'})
 assert.equal(post.posts[0].text,'Hello')
 const reaction=await call('c','react',post.posts[0].id,'cheer')
 assert.equal(reaction.posts[0].cheers,1)
 assert((await call('a','command','settings',{news:'bad'})).error)
 assert.equal((await call('c','command','settings',{news:'Welcome'})).news,'Welcome')
 assert.equal((await call('a')).news,'Welcome')
})
test('odd tournament bracket preserves byes and checks each matchup',()=>{
 const db=testDB()
 update(db,'u1',{a:'create',data:{game:'Raft',title:'Bracket',kind:'Tournament',hours:2,size:4}})
 for(const id of ['u2','u3'])update(db,id,{a:'join',j:'r1'})
 const round=data=>update(db,'u1',{a:'round',j:'r1',data})
 assert.throws(()=>round(['u1','u2']))
 round(['u2','u3'])
 round(['u3'])
 assert.equal(db.rooms.r1.champion,'u3')
})
test('signals hide unilateral picks, respect blocks and require both players',()=>{
 const db=testDB(),signal=(id,offer,need)=>update(db,id,{a:'tune',data:{game:'Raft',offer,need,mode:'Quiet • text only',minutes:60}})
 signal('u1','Teach','Learn');signal('u2','Learn','Teach')
 const pick=(id,j)=>update(db,id,{a:'exchange',j})
 const before=view(db,'u2').signals
 pick('u1','u2')
 assert.deepEqual(view(db,'u2').signals,before)
 assert.equal(Object.keys(db.rooms).length,0)
 signal('u2','Learn','Teach')
 pick('u2','u1')
 assert.equal(Object.keys(db.rooms).length,0)
 pick('u1','u2')
 const j=Object.keys(db.rooms)[0]
 assert(db.rooms[j].duo)
 assert(!view(db,'u3').rooms[j])
 update(db,'u1',{a:'encore',j})
 assert.deepEqual(view(db,'u2').signals.encores[j],{own:false,all:false})
 update(db,'u2',{a:'encore',j})
 assert(view(db,'u1').signals.encores[j].all)
 update(db,'u1',{a:'block',j:'u2'})
 signal('u1','Teach','Learn');signal('u2','Learn','Teach')
 assert.equal(view(db,'u1').signals.pairs.length,0)
 assert.throws(()=>pick('u1','u2'))
})
test('only admin can broadcast and ship fields exclude private contacts',async()=>{
 const data={name:'Sample',model:'Ship',at:Date.now(),players:['Hidden'],callsign:'Hidden',location:'Hidden'}
 assert((await call('a','flagship',undefined,data)).error)
 assert((await call('c','flagship',undefined,data)).ok)
 const ship=Object.values(row.payload.users).find(u=>u.flagship).flagship
 assert.equal(ship.name,'Sample')
 assert(!JSON.stringify(ship).includes('Hidden'))
})
test('toon collection is private until equipped and removal resets the avatar',()=>{
 const db=testDB()
 update(db,'u1',{a:'collect',data:{game:'Apex Legends',hero:'Loba',name:'My main',role:'Support',mark:'✦'}})
 assert(!view(db,'u2').people.u1.toon)
 assert.equal(view(db,'u2').toons.length,0)
 const id=view(db,'u1').toons[0].id
 assert.throws(()=>update(db,'u2',{a:'equip',data:id}))
 update(db,'u1',{a:'equip',data:id})
 assert.equal(view(db,'u2').people.u1.toon.hero,'Loba')
 update(db,'u1',{a:'retire',data:id})
 assert(!view(db,'u2').people.u1.toon)
})
test('Launchpad pins stay private and do not change matchmaking games',()=>{
 const db=testDB()
 const pin=()=>update(db,'u1',{a:'pinGame',data:'Apex Legends'})
 pin()
 assert.deepEqual(view(db,'u1').pins,['Apex Legends'])
 assert.deepEqual(view(db,'u2').pins,[])
 assert.deepEqual(view(db,'u1').me.games,['Raft'])
 pin();assert.deepEqual(view(db,'u1').pins,[])
})
