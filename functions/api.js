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
 if(raw.length>62000)return fail('Request too large.')
 const body=JSON.parse(raw),{a,data,j,login,password}=body
 if(j!==undefined&&(typeof j!=='string'||!/^([ur])[a-f0-9]+$/.test(j)))return fail('Invalid player or room.')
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
 if(!token)return reply(null)
 const who=await auth('user',null,token)
 if(!who.ok){if(who.status>=500)return fail('Sign-in service unavailable.');cookie();return reply(null)}
 const user=await who.json()
 if(!/^[a-f0-9-]{36}$/.test(user.id))return fail('Sign-in failed.')
 const id='u'+user.id.replaceAll('-','')
 const endpoint=url+'/rest/v1/squad_beta?id=eq.1'
 for(let attempt=0;attempt<4;attempt++){
 const response=await fetch(endpoint,{headers:{apikey:key,'Cache-Control':'no-cache'}})
 if(!response.ok)return fail('Database unavailable.')
 const [row]=await response.json()
 if(!row)return fail('Database setup incomplete.')
 const db=row.payload,u=db.users[id],touch=u&&Date.now()-u.seen>15000
 if(!u){
 if(!['register','profile'].includes(a))return reply({onboard:true})
 db.users[id]=account(valid(data))
 }else if(!['login','register'].includes(a))update(db,id,body)
 if(!u||touch||(a&&a!=='login')){
 const payload=JSON.stringify({rev:row.rev+1,payload:db})
 if(new TextEncoder().encode(payload).length>1800000)return fail('Storage is full. Please try again later.')
 const saved=await fetch(endpoint+'&rev=eq.'+row.rev+'&select=rev',{method:'PATCH',headers:{...json,apikey:key,Prefer:'return=representation'},body:payload})
 if(!saved.ok)return fail('Unable to save.')
 if(!(await saved.json()).length)continue
 }
 return reply(view(db,id))
 }
 return fail('Busy, try again.')
 }catch(e){return fail(/^(Check |Invalid image|Select up|Choose a future|Player or lobby)/.test(e.message)?e.message:'Request failed. Try again.')}
}
