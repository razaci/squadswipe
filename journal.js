function parseElite(text,db){
 const ships={federation_corvette:'Federal Corvette',cobramkiii:'Cobra Mk III',asp:'Asp Explorer',krait_mkii:'Krait Mk II',empire_trader:'Imperial Clipper',empire_courier:'Imperial Courier',federation_dropship:'Federal Dropship',type9:'Type-9 Heavy',type6:'Type-6 Transporter'}
 let callsign=''
 for(const line of text.split(/\r?\n/)){
 if(!line.includes('"event"'))continue
 let e
 try{e=JSON.parse(line)}catch{continue}
 if(!e||typeof e!=='object')continue
 const at=Date.parse(e.timestamp)
 if(!Number.isFinite(at))continue
 if(e.event==='Commander')callsign=e.Name
 if(e.event==='LoadGame')callsign=e.Commander||callsign
 if(e.event==='Loadout'&&typeof e.Ship==='string'&&e.ShipID!=null&&!/buggy|fighter|suit|srv|testbuggy/i.test(e.Ship)){
 const id=JSON.stringify([callsign,e.ShipID])
 if(!db.ships[id]||db.ships[id].at<=at)db.ships[id]={at,callsign,model:ships[e.Ship.toLowerCase()]||e.Ship.replaceAll('_',' '),name:e.ShipName||'',ident:e.ShipIdent||'',jump:e.MaxJumpRange,cargo:e.CargoCapacity,hull:e.HullHealth,fuel:e.FuelCapacity?.Main}
 }
 function add(name,kind){
 if(typeof name!=='string'||!name.trim()||name===callsign||name.startsWith('$'))return
 remember(db,'Elite Dangerous',name,kind,at)
 }
 if(e.event==='Friends'&&['Online','Offline','Added'].includes(e.Status))add(e.Name,'Friend')
 if(e.event==='WingJoin'&&Array.isArray(e.Others))for(const n of e.Others)add(n,'Wingmate')
 if(e.event==='WingAdd')add(e.Name,'Wingmate')
 if(e.event==='CrewMemberJoins')add(e.Crew,'Crewmate')
 if(e.event==='JoinACrew')add(e.Captain,'Captain')
 }
 return db
}
function remember(db,game,name,source,at=Date.now()){
 name=name.trim().slice(0,64)
 if(!name)return
 const key=JSON.stringify([game,name.toLowerCase()])
 const prev=db.players[key]
 if(prev&&prev.at>=at)return
 db.players[key]={...prev,game,name,source,at}
}
