const frame=document.querySelector('iframe'), say=t=>statusEl.textContent=t,statusEl=document.querySelector('#status')
let id='',code='',note='',dirty=false,busy=false,problem='',seq=0
const theme=v=>{localStorage.theme=v;document.documentElement.classList.toggle('dark',v==='dark')}
theme(localStorage.theme||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'))
function pop(t){heading.textContent=t;body.replaceChildren();panel.showModal()}
function add(tag,t,fn){let e=document.createElement(tag);e.textContent=t;if(fn)e.onclick=fn;body.append(e);return e}
const btn=(t,f)=>add('button',t,f),txt=t=>add('p',t)
closePanel.onclick=()=>panel.close()
async function info(){let s=await ask('state');providerInfo.textContent=s.provider+' · '+s.model+(['OpenAI','OpenRouter'].includes(s.provider)&&!s.connected?' · Add key in Settings':'');return s}
info()
function controls(){for(let e of [save,fix,source,share])e.disabled=busy||!code;versions.disabled=busy||!id;for(let e of [projects,fresh,settings,demo,titleField,promptBox])e.disabled=busy;build.textContent=busy?'Stop building':code?'Make changes　⌘ ↵':'Build with Zip　⌘ ↵'}
async function preview(c,n,d=true){
 let token=++seq;code=c;note=n;dirty=d;problem='';controls()
 empty.hidden=!!c;frame.hidden=!c
 let html=await ask('preview',c);if(token===seq)frame.srcdoc=html
 say(!c?'Start with one thing you want to make.':(d?'Draft · Try it, then save if you like it.':'Saved on this Mac.')+' '+n)
}
controls()
window.onmessage=e=>{if(e.source===frame.contentWindow&&typeof e.data?.problem==='string'){problem=e.data.problem.slice(0,250);say('Preview error. Click Fix a problem. '+problem)}}
function guard(fn){if(!dirty)return fn();pop('Leave this draft?');txt('Save first to keep your changes.');btn('Save and continue',async()=>{if(await store()){panel.close();fn()}}).className='blue';btn('Discard draft',()=>{panel.close();fn()})}
fresh.onclick=()=>guard(()=>{id=titleField.value=promptBox.value='';preview('','',false)})
demo.onclick=()=>{titleField.value='Water tracker';preview('<html><body style="text-align:center;background:#deefff;color:#17365c;font:20px system-ui;padding:12vh 0"><h2>Daily water</h2><h1><span id="count">0</span> / 8</h1><button style="background:#205adb;color:white;border:none;padding:16px;border-radius:20px;font-size:18px" onclick="count.textContent=Math.min(8,+count.textContent+1)">Add a glass</button></body></html>','Sample · Counts reset when you reopen.')}
ideas.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{promptBox.value=['Make a tip calculator with a bill amount, tip percentage and split between friends.','Design a sunny bakery website with a pastry menu, prices and hours.','Make a 25 minute focus timer with start, pause and reset.'][i];if(!code)titleField.value=b.textContent;promptBox.focus()})
titleField.oninput=()=>dirty=!!code
async function store(){if(!code||busy)return false;try{id=await ask('save',{id,name:titleField.value.trim()||'Untitled project',code,note});dirty=false;controls();say('Saved on this Mac. Find it in Projects.');return true}catch{say('Save failed. Keep this window open and try again.');return false}}
save.onclick=store
projects.onclick=()=>guard(async()=>{pop('Your projects');let list=await ask('list');if(!list.length)txt('Save your first project to see it here.');for(let item of list)btn(item.name+' · '+new Date(item.date).toLocaleDateString(),async()=>{let v=(await ask('load',item.id)).history.at(-1);panel.close();id=item.id;titleField.value=item.name;promptBox.value='';preview(v.code,v.note,false)})})
versions.onclick=()=>guard(async()=>{pop('Saved versions');for(let v of (await ask('load',id)).history.reverse())btn(new Date(v.date).toLocaleString()+' · '+v.note.slice(0,50),()=>{panel.close();preview(v.code,v.note)})})
desktop.onclick=phone.onclick=e=>{let small=e.target===phone;frame.style.maxWidth=small?'390px':'100%';phone.classList.toggle('active',small);desktop.classList.toggle('active',!small)}
source.onclick=()=>{pop('Page code');let e=add('textarea',code);btn('Preview changes',()=>{if(!e.value.trim())return;panel.close();preview(e.value,'Manual edit')})}
fix.onclick=()=>{promptBox.value=problem?'Fix this preview error: '+problem:'Check the page and repair broken behavior. ';promptBox.focus()}
build.onclick=async()=>{
 if(busy)return ask('stop')
 let request=promptBox.value.trim();if(!request){say('Tell Zip what you want first.');return promptBox.focus()}
 busy=true;controls();say('Zip is building your draft…')
 try{let r=await ask('build',{request,page:code});if(r.error)return say(r.error); if(dirty&&code){let old=code,oldNote=note;pop("Keep your earlier draft?");btn("Save it before previewing",async()=>{busy=false;if(await store()){panel.close();preview(r.code,request)}});btn("Replace unsaved draft",()=>{panel.close();preview(r.code,request)});return}
 if(!titleField.value)titleField.value=request.slice(0,38)
 promptBox.value='';await preview(r.code,request)
 }catch{say('Couldn’t build. Check Settings and try again.')}finally{busy=false;controls()}
}
settings.onclick=async()=>{
 let s=await info();pop('Settings')
 btn('Watch the intro again',()=>{panel.close();guard(()=>ask('intro'))})
 btn('Switch light / dark',()=>theme(localStorage.theme==='dark'?'light':'dark'))
 txt('Cloud AI may charge you. For free local use, start Ollama or LM Studio with a downloaded model.')
 let p=add('select','');for(let name of ['OpenRouter','OpenAI','Ollama','LM Studio'])p.add(new Option(name,name));p.value=s.provider
 let m=add('input',''),k=add('input','');m.placeholder='Model name from your AI provider';k.type='password';k.placeholder='API key · leave blank to keep saved key'
 p.onchange=()=>{m.value=p.value===s.provider?s.model:({OpenRouter:'openrouter/free',OpenAI:'gpt-4o-mini'})[p.value]||'';k.value='';k.hidden=!p.value.startsWith('Open')};p.onchange()
 let msg=txt('Build sends the current page and request to this provider.')
 btn('Save AI settings',async()=>{let error=await ask('setup',{provider:p.value,model:m.value,key:k.value.trim()});k.value='';if(error)return msg.textContent=error;panel.close();info();say('AI settings saved.')}).className='blue'
 btn('Get an OpenRouter key',()=>ask('open','https://openrouter.ai/keys'))
 btn('Forget keys',()=>{pop('Remove both saved keys?');btn('Remove from this Mac',async()=>{await ask('forget');panel.close();info()})})
 for(let n of ['terms','privacy','credits','LICENSE','NOTICE'])btn(n,()=>ask('read',n))
}
share.onclick=()=>{pop('Export your page');txt('Export a standalone HTML file. Review its code before opening it outside Zip. Your preview data resets.');let result=txt('')
 btn('Save HTML…',async()=>result.textContent=await ask('export',code)).className='blue'
 txt('Ready to go public? Save as index.html in an empty folder. Dropping that folder on Netlify can immediately publish everything inside. Hosting terms and fees may apply.')
 btn('Open Netlify Drop · no upload',()=>ask('open','https://app.netlify.com/drop'))}
window.onkeydown=e=>{if(e.metaKey&&!panel.open){if(e.key==='Enter')build.click();if(e.key==='s'){e.preventDefault();save.click()}}}
window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=false;guard(()=>{dirty=false;window.close()})}}
