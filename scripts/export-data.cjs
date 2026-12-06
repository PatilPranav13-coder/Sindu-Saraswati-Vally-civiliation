'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {normalizeArchive}=require('../src/data-model.js');
const root=path.resolve(__dirname,'..'),context=vm.createContext({window:{}});
for(const f of ['data.js','encyclopedia-data.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),context,{filename:f});
fs.writeFileSync(path.join(root,'data/archive.json'),JSON.stringify(normalizeArchive(context.window.IVC,context.window.IVC_ENC),null,2)+'\n');
console.log('Regenerated normalized archaeological archive.');
