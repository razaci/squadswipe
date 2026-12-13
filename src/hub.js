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
function rules(){modal('Privacy & community rules',`<p>For players aged 18 and over. Use a nickname, respect boundaries and share only pictures and links you have permission to share. No harassment, impersonation, spam or cheating.</p><p>SquadSwipe uses Cloudflare and Supabase to provide accounts, profiles, groups and chat. Email is used for sign-in. It is not shown on your profile. Other players can see profile details, activity and shared rooms based on your settings. Group members can read earlier messages.</p><p>Messages are stored on the server. Operators with database access may access them. Report abuse from a player’s menu. Moderators can review reports, suspend players and ban accounts.</p><p>Delete your account in Profile → Privacy & account. Reports, backups and data already shared with other people may remain. Local demos store data in this browser.</p>`)}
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
