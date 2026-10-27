const report=new URL(location.href).searchParams.get('report');
const output=document.querySelector('pre')!;
try{output.textContent=JSON.stringify(JSON.parse(report??'null'),null,2);}catch{output.textContent='Invalid proof result';}
