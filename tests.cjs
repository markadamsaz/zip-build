const {test}=require('node:test'),assert=require('node:assert/strict'),{allowed,version,extract,wrap}=require('./app/core')
const page='<html><body>OK</body></html>',tag=p=>'<dyad-write path="'+p+'">'+page+'</dyad-write>'
test('terms gate',()=>{for(const k of ['finish','setup','build','load','save','export','open','preview']){assert(!allowed({},k));assert(!allowed({agreed:'old'},k));assert(allowed({agreed:version},k))}})
test('single target',()=>{assert.equal(extract(tag('index.html')),page);for(const bad of [tag('../index.html'),tag('x'),tag('index.html').repeat(2),'rm','<html>'])assert.equal(extract(bad),'')})
test('preview policy',()=>{assert(wrap(page).includes("default-src 'none'"));assert(!wrap(page).includes('postMessage'))})
test('desktop request, cancellation, offline, export and reopening with simulated services',async()=>{
 const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),os=require('node:os')
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'zipbuild-test-'))
 fs.writeFileSync(path.join(root,'settings.json'),JSON.stringify({agreed:version,provider:'Ollama',model:'test',done:true}))
 const frame={},event={senderFrame:frame}
 let invoke,request,init
 const app={setName(){},getPath:()=>root,on(){},whenReady:()=>({then:f=>init=f})}
 const fake={app,ipcMain:{handle:(n,f)=>invoke=f},Menu:{buildFromTemplate(){},setApplicationMenu(){}},dialog:{showSaveDialog:()=>({filePath:path.join(root,'index.html')})},shell:{showItemInFolder(){}},BrowserWindow:class{webContents={mainFrame:frame,on(){},setWindowOpenHandler(){},session:{setPermissionRequestHandler(){},setPermissionCheckHandler(){},on(){},webRequest:{onBeforeRequest(){}}}};loadURL(url){frame.url=url}}}
 const ctx={__dirname:path.resolve('app'),crypto,AbortController,AbortSignal,require:n=>n==='electron'?fake:n==='./core'?require('./app/core'):require(n),fetch:(...args)=>request(...args)}
 vm.runInNewContext(fs.readFileSync('app/main.js','utf8'),ctx);init()
 const call=(k,v)=>invoke(event,k,v)
 request=async()=>{throw Error()}
 assert.match((await call('build',{})).error,/reach/)
 request=(url,{signal})=>new Promise((_,reject)=>signal.addEventListener('abort',reject))
 let pending=call('build',{});await call('stop');assert.match((await pending).error,/Cancelled/)
 request=async()=>({ok:true,json:()=>({choices:[{message:{content:tag('index.html')}}]})})
 const {code}=await call('build',{request:'hello'});assert.equal(code,page)
 let id=await call('save',{name:'one',code});await call('save',{id,name:'one',code:page+' '})
 assert.equal((await call('load',id)).history.length,2)
 await assert.rejects(call('load','../settings.json'))
 assert.match(await call('export',code),/Exported/)
 assert.match(await call('export',code),/new file/)
 assert.equal(fs.readFileSync(path.join(root,'index.html'),'utf8'),wrap(page))
})
