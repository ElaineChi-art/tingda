// 連續聽寫：停頓、分段、斷線都接得起來
(function(root){
root.Listener=function(onText,onErr){const SR=root.SpeechRecognition||root.webkitSpeechRecognition;if(!SR)return null;
 let r=null,on=false,done='',cur='',tEv=0,tm=null,live=false,ever=false,busy=false,gen=0;const log=[];const L=m=>{log.push((performance.now()/1000).toFixed(1)+' '+m);if(log.length>80)log.shift();root.onSR&&root.onSR(m)};
 const text=()=>done+cur;const commit=()=>{done+=cur;cur=''};
 // iPhone 不能「關掉馬上再開」：一定等舊的結束
 function again(){const g=++gen,old=r;let went=false;const go=()=>{if(went||g!==gen||!on)return;went=true;setTimeout(()=>{if(on&&g===gen)spawn()},250)};
  if(!old||!busy){go();return}old.onresult=old.onerror=old.onstart=null;old.onend=()=>{busy=false;go()};try{old.stop()}catch(_){}setTimeout(go,1500)}
 function again0(){if(busy)again();else spawn()}
 function spawn(){const g=++gen;
  r=new SR();r.lang='zh-TW';r.interimResults=true;r.continuous=true;r.maxAlternatives=1;live=false;busy=true;tEv=Date.now();
  r.onstart=()=>{if(g===gen){live=ever=true;tEv=Date.now();L('start')}};
  r.onresult=e=>{if(g!==gen)return;tEv=Date.now();let s='';for(let i=0;i<e.results.length;i++)s+=e.results[i][0].transcript;
   // 同一段裡被系統清空重來：先把舊的存起來
   if(cur.length>3&&s.length<cur.length*.6&&!cur.startsWith(s.slice(0,2)))commit();
   if(s)cur=s;L('result '+e.results.length+(e.results[e.results.length-1].isFinal?'F ':' ')+s.slice(-14));onText(text())};
  r.onerror=e=>{if(g!==gen)return;L('error '+e.error);if(e.error==='not-allowed'||e.error==='service-not-allowed'){if(!text()){on=false;clearInterval(tm)}onErr(e.error)}};
  r.onend=()=>{busy=false;if(g!==gen)return;L('end');live=false;commit();if(on)again()};
  try{r.start()}catch(x){L('throw '+x.name);busy=false;setTimeout(()=>{if(on&&g===gen)spawn()},600)}}
 return{log,start(){done=cur='';on=true;log.length=0;L('GO');again0();clearInterval(tm);tm=setInterval(()=>{if(!on)return;const q=Date.now()-tEv;
   // 太久沒動靜：可能卡住，換一個新的繼續聽
   if((live&&q>9000)||(!live&&ever&&q>4000)){L('revive');commit();tEv=Date.now();again()}},400)},
  stop(){on=false;clearInterval(tm);L('STOP');const t=text();try{r.stop()}catch(_){}return t},get text(){return text()}}};
})(window);
