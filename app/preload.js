const {contextBridge,ipcRenderer}=require('electron')
if(process.isMainFrame) contextBridge.exposeInMainWorld('ask',(k,v)=>ipcRenderer.invoke('zip',k,v))
