const parse=require('./parser')
const version='2026-12-30.1'
function extract(raw){
 const files=parse(raw)
 let code=raw.trim().replace(/^\x60{3}html\s*|\x60{3}$/gi,'').trim()
 if(files.length===1&&files[0].path==='index.html')code=files[0].content
 else if(/<dyad-/i.test(raw))return ''
 return /^(<!doctype html>\s*)?<html\b/i.test(code)&&/<\/html>\s*$/i.test(code)&&code.length<250000?code:''
}
function wrap(code,preview=false){
 const policy="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; form-action 'none'; base-uri 'none'"
 return '<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+policy+'">'+(preview?'<script>onerror=m=>parent.postMessage({problem:String(m)},"*");onunhandledrejection=e=>onerror(e.reason)</script>':'')+code.replace(/^<!doctype html>/i,'')
}
const allowed=(s,k)=>s.agreed===version||['state','read','at','agree'].includes(k)
module.exports={extract,wrap,allowed,version}
