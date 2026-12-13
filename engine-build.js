import fs from 'node:fs'
const core=fs.readFileSync('src/core.js','utf8')
fs.writeFileSync('src/engine.js',core+'\nexport {account,valid,update,view}\n')
