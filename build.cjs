const fs=require('node:fs')
fs.mkdirSync('dist',{recursive:true})
for(const name of ['index.html','icon192.png','assets'])fs.cpSync(name,'dist/'+name,{recursive:true})
