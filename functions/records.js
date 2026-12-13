export function delta(before,db){
 const changes=[]
 for(const bucket of ['users','rooms','logs']){
 for(const k of new Set([...Object.keys(before[bucket]),...Object.keys(db[bucket])])){
 if(JSON.stringify(before[bucket][k])!==JSON.stringify(db[bucket][k]))changes.push([bucket,k,db[bucket][k]??null])
 }}
 for(const k of ['reports','seq'])if(JSON.stringify(db[k])!==JSON.stringify(before[k]))changes.push(['meta',k,db[k]])
 return changes
}
export function purge(db,id){
 delete db.users[id]
 for(const u of Object.values(db.users))for(const p of u.posts||[])delete p.votes[id]
 for(const u of Object.values(db.users))for(const k of ['saved','blocked','likes','invites','passed','votes','friends'])if(u[k])u[k]=u[k].filter(x=>x!==id)
 for(const [k,r] of Object.entries(db.rooms)){
 for(const key of ['roles','ready','picks'])if(r[key])delete r[key][id]
 if(r.invited)r.invited=r.invited.filter(x=>x!==id)
 if(r.members.includes(id))delete r.rounds
 if(r.champion===id)delete r.champion
 r.members=r.members.filter(x=>x!==id)
 if(!r.members.length)delete db.rooms[k]
 }
 for(const [k,log] of Object.entries(db.logs)){
 if(k.split('-').includes(id))delete db.logs[k]
 else db.logs[k]=log.map(m=>m.id===id?{id:'removed',time:m.time,text:'[Removed]'}:m)
 }
}
export function moderate(db,id,j,data){
 if(!db.users[j]||j===id)throw Error('Invalid target')
 if(data==='resolve'){db.reports.filter(r=>r.j===j).forEach(r=>r.closed=Date.now());return}
 if(!['restore','suspend','ban'].includes(data))throw Error('Invalid decision')
 db.users[j].until=data==='restore'?0:data==='ban'?9e15:Date.now()+86400000
}
