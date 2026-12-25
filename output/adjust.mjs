import fs from 'node:fs';function edit(file,fn){const s=fs.readFileSync(file,'utf8').replaceAll('\r\n','\n');const t=fn(s);if(t===s)throw Error(file);fs.writeFileSync(file,t)}
edit('app/assets/css/main.css',s=>s.replace('translateY(10px);opacity:.45','translateY(10px);opacity:.85').replace('animation:rx-heading .34s .1s','animation:page-enter .34s .1s'))
