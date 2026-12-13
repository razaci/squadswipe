import test from 'node:test'
import assert from 'node:assert/strict'
import {onRequestPost} from './functions/api.js'
const origin='https://beta.example',env={SUPABASE_URL:'https://mock.example',SUPABASE_PUBLISHABLE_KEY:'pub',SUPABASE_SECRET_KEY:'server-only'}
let row={rev:0,payload:{users:{},rooms:{},logs:{},seq:0,reports:[]}}
global.fetch=async(url,opt)=>{
 if(url.includes('/auth/v1/user'))return Response.json({id:opt.headers.Authorization.slice(-1).repeat(36)})
 if(url.includes('/auth/v1/'))return Response.json({access_token:'a',expires_in:3600})
 assert.equal(opt.headers.apikey,'server-only')
 if(opt.method==='PATCH'){row=JSON.parse(opt.body);return Response.json([{rev:row.rev}])}
 return Response.json([row])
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
