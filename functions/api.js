import {delta,purge,moderate} from './records.js'
import {account,valid,update,view} from '../src/engine.js'
const json={'Content-Type':'application/json'}
export async function onRequestPost({request,env}){
 const headers=new Headers({...json,'Cache-Control':'private, no-store'})
 const reply=x=>new Response(JSON.stringify(x),{headers})
 const fail=error=>reply({error})
 if(request.headers.get('Origin')!==new URL(request.url).origin||request.headers.get('Content-Type')!=='application/json')return fail('Wrong origin or request type.')
 const {SUPABASE_URL:url,SUPABASE_PUBLISHABLE_KEY:pub,SUPABASE_SECRET_KEY:key}=env
 if(!url||!pub||!key)return fail('Account services are temporarily unavailable. Try sample players.')
 const auth=async(path,body,token)=>fetch(url+'/auth/v1/'+path,{method:body?'POST':'GET',headers:{...json,apikey:pub,...(token?{Authorization:'Bearer '+token}:{})},body:body?JSON.stringify(body):undefined})
 const cookie=(token='',seconds=0)=>headers.set('Set-Cookie','__Host-squad='+token+'; Max-Age='+seconds+'; Path=/; Secure; HttpOnly; SameSite=Strict')
 try{
 const raw=await request.text()
 if(raw.length>90000)return fail('Request too large.')
 const body=JSON.parse(raw),{a,data,j,login,password}=body
 if(j!=null&&!(a==='command'&&j==='settings')&&(typeof j!=='string'||!/^([urp])[a-f0-9]+$/.test(j)))return fail('Invalid player or room.')
 let token=request.headers.get('Cookie')?.match(/(?:^|; )__Host-squad=([^;]+)/)?.[1]
 if(a==='logout'){cookie();if(token)await auth('logout?scope=local',{},token).catch(()=>{});return reply(null)}
 if(a==='login'||a==='register'){
 if(typeof login!=='string'||typeof password!=='string'||password.length<8)return fail('Enter an email and password of at least 8 characters.')
 if(a==='register')valid(data)
 const result=await auth(a==='login'?'token?grant_type=password':'signup',{email:login,password})
 if(!result.ok)return fail(a==='login'?'Check your email, password and email confirmation.':'Could not sign up. Check your email address and try again.')
 const session=await result.json()
 if(!session.access_token)return fail('Check your email to confirm, then sign in and finish your profile.')
 token=session.access_token;cookie(token,session.expires_in||3600)
 }
 if(a==='spotlight'){
 const response=await fetch(url+'/rest/v1/squad_records?bucket=eq.users&doc->flagship=not.is.null&select=ship:doc->flagship&limit=1',{headers:{apikey:key}})
 if(!response.ok)return fail('Spotlight temporarily unavailable.')
 const ship=(await response.json())[0]?.ship
 return reply({ship:ship?publicShip(ship):null})
 }
 if(!token)return reply(null)
 const who=await auth('user',null,token)
 if(!who.ok){if(who.status>=500)return fail('Sign-in service unavailable.');cookie();return reply(null)}
 const user=await who.json()
 if(!/^[a-f0-9-]{36}$/.test(user.id))return fail('Sign-in failed.')
 const id='u'+user.id.replaceAll('-','')
 const rpc=async(name,input)=>{
 const res=await fetch(url+'/rest/v1/rpc/squad_'+name,{headers:{...json,apikey:key},method:'POST',body:JSON.stringify(input)})
 if(!res.ok)throw Error('DB')
 return res.json()
 }
 const admin=user.app_metadata?.squad_admin===true
 if(a==='syncAccess')return reply({owner:admin,name:user.id?'Signed in':''})
 if(a==='deleteAccount'){
 if(!password||typeof password!=='string')return fail('Enter your password.')
 const check=await auth('token?grant_type=password',{email:user.email,password})
 if(!check.ok||(await check.json()).user?.id!==user.id)return fail('Incorrect password.')
 }
 for(let attempt=0;attempt<4;attempt++){
 const row=await rpc('read',{player:a==='deleteAccount'?'*':id})
 if(!row?.payload)return fail('Database setup incomplete.')
 const db=row.payload,u=db.users[id],touch=u&&Date.now()-u.seen>20000
 if(u?.until>Date.now()&&a!=='deleteAccount'){cookie();return fail('Account restricted.')}
 const config=Object.values(db.users).find(x=>x.control)?.control||{}
 if(!admin&&config.pause&&a&&!['login','deleteAccount','report','block','leave','read','removePost'].includes(a))return fail('Maintenance in progress. Changes paused.')
 if(config.feedOff&&['post','react'].includes(a))return fail('Posting is paused.')
 const before=structuredClone(db)
 if(u&&u.founding===undefined)u.founding=true
 if(a==='deleteAccount'){
 purge(db,id)
 }else if(!u){
 if(!['register','profile'].includes(a))return reply({onboard:true})
 db.users[id]=account(valid(data));db.users[id].founding=Object.keys(db.users).length<=100
 }else if(a==='flagship'){
 if(!admin)return fail('Moderator access required.')
 if(data===null)delete u.flagship
 else{
 const ship=publicShip(data)
 if(!ship.model||!ship.at||ship.at>Date.now()+300000)return fail('Check ship snapshot.')
 u.flagship=ship
 }
 }else if(a==='command'){
 if(!admin)return fail('Moderator access required.')
 if(j==='settings'){
 u.control={news:String(data.news||'').slice(0,200),featured:String(data.featured||'').slice(0,40),feedOff:!!data.feedOff,pause:!!data.pause}
 }else if(Object.hasOwn(db.users,j))db.users[j].award=String(data||'').slice(0,35)
 else return fail('Unknown player.')
 }else if(a==='moderate'){
 if(!admin)return fail('Moderator access required.')
 moderate(db,id,j,data)
 }else if(a&&!['login','register'].includes(a)){
 if(!['read','signal'].includes(a)){
 const stamps=(u.activity||[]).filter(t=>Date.now()-t<60000)
 if(stamps.length>=55)return fail('Please slow down and try again in a minute.')
 u.activity=[...stamps,Date.now()]
 }
 if(a==='create'&&Object.values(db.rooms).filter(r=>r.members[0]===id&&r.end>Date.now()).length>=12)return fail('Close a lobby before creating another.')
 update(db,id,body)
 }else if(touch)u.seen=Date.now()
 const changes=delta(before,db)
 if(changes.length&&!await rpc('apply',{expected:row.rev,changes,notify_clients:!!a&&!['read','login','save','pass','undo','reset'].includes(a)}))continue
 if(a==='flagship')return reply({ok:true})
 if(a==='deleteAccount'){
 const deleted=await fetch(url+'/auth/v1/admin/users/'+user.id,{method:'DELETE',headers:{apikey:key}})
 cookie()
 return deleted.ok?reply(null):fail('Profile removed. Sign-in removal failed. Contact the operator.')
 }
 const result=view(db,id)
 const settings=u?.control||config
 result.news=[settings.pause?'Maintenance · read only':'',settings.feedOff?'Posting paused':'',settings.featured?'Featured game · '+settings.featured:'',settings.news].filter(Boolean).join(' · ')
 if(admin)result.admin={settings,revision:row.rev,rooms:Object.values(db.rooms).filter(r=>r.end>Date.now()).length,reports:db.reports.filter(r=>!r.closed),roster:Object.entries(db.users).map(([j,v])=>({j,name:v.p.name,until:v.until||0,seen:v.seen,games:v.p.games,days:v.days||[],matches:v.likes.filter(x=>db.users[x]?.likes.includes(j)).length}))}
 result.realtime={url,pub}
 return reply(result)
 }
 return fail('Busy, try again.')
 }catch(e){return fail(/^(Check |Invalid image|Select up|Choose a future|Player or lobby|Already |Join |No open|This |Please |Only |Cannot )/.test(e.message)?e.message:'Request failed. Try again.')}
}


function publicShip(d){
 const str=v=>typeof v==='string'?v.slice(0,55):''
 const num=v=>Number.isFinite(v)&&v>=0&&v<1e14?v:null
 return {model:str(d.model),name:str(d.name),ident:str(d.ident),jump:num(d.jump),cargo:num(d.cargo),hull:num(d.hull),at:num(d.at)}
}
