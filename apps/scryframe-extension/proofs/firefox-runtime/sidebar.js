const result=document.querySelector('#result');
const show=value=>{result.textContent=JSON.stringify(value,null,2);};
document.querySelector('#stop').addEventListener('click',()=>void chrome.runtime.sendMessage({type:'stop'}).then(show));
const timer=setInterval(()=>void chrome.runtime.sendMessage({type:'status'}).then(show),250);
addEventListener('pagehide',()=>{clearInterval(timer);void chrome.runtime.sendMessage({type:'stop'}).catch(()=>{});},{once:true});
