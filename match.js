function NZ(t){t=String(t).toUpperCase().replace(/[\s　]+(?=[0-9一二三ERI])/g,'');
t=t.replace(/(?:依|衣|伊|醫|億|意|一|亦|易)(?=[一二1-2]\s*(?:R|而|兒|二)?)/g,'E').replace(/(?:愛|艾|哀|唉)(?=[三3])/g,'I');
t=t.replace(/E一/g,'E1').replace(/E二/g,'E2').replace(/I三/g,'I3').replace(/(E[12]|I3)(?:而|兒)/g,'$1R').replace(/R一/g,'R1').replace(/R二/g,'R2');return t}
(function(root){
const DG={'0':'零','1':'一','2':'二','3':'三','4':'四','5':'五','6':'六','7':'七','8':'八','9':'九'};
const STOP=/(謝謝|感謝)(同學|您|你|老師)?的?(報告|分享|說明)?|各位|老師好|同學好|我想(要)?(請)?(問|教)(一下|說)?|想請問(一下)?|請問(一下)?|請教(一下)?|不好意思|那個|就是說|然後|我的問題是|這樣子?|的話|嗯|呃|欸|你好|您好/g;
function syl(t,PY){t=NZ(t);t=String(t).toUpperCase().replace(/兩/g,'二').replace(/您/g,'你').replace(/台/g,'臺');
 const o=[];for(const c of t){if(DG[c])o.push(PY[DG[c]]);else if(/[A-Z]/.test(c))o.push(c.toLowerCase());else if(PY[c])o.push(fuzz(PY[c]));else if(o.length&&o[o.length-1]!=='|')o.push('|')}return o}
// 台灣口音常混的音
function fuzz(p){return p.replace(/^zh/,'z').replace(/^ch/,'c').replace(/^sh/,'s').replace(/ng$/,'n')}
function grams(s){const g=new Set();for(let i=0;i<s.length-1;i++){if(s[i]==='|'||s[i+1]==='|')continue;g.add(s[i]+' '+s[i+1]);if(i<s.length-2&&s[i+2]!=='|')g.add(s[i]+' '+s[i+1]+' '+s[i+2])}return g}
function build(B,PY){const P={PY,B,df:new Map(),ki:new Map()};
 P.v=B.map(x=>[x.t,...x.q].map(q=>grams(syl(q.replace(STOP,' '),PY))));
 P.d=B.map((x,i)=>{const s=new Set();P.v[i].forEach(v=>v.forEach(g=>s.add(g)));x.k.forEach(k=>grams(syl(k,PY)).forEach(g=>s.add(g)));return s});
 P.a=B.map(x=>grams(syl(x.a.join(' ')+x.h,PY)));
 P.d.forEach(s=>s.forEach(g=>P.df.set(g,(P.df.get(g)||0)+1)));
 P.k=B.map(x=>x.k.map(k=>syl(k,PY).join(' ')));
 P.k.forEach(l=>new Set(l).forEach(k=>P.ki.set(k,(P.ki.get(k)||0)+1)));return P}
const CUE={E1:['E1','履歷','訓練資料','個資','爬','來源證明','授權','同意書','丟進去','網路上','抓來','閘門','人力網站','第一則','第一個風險','資料來源'],
 E2:['E2','公平','歧視','偏誤','偏見','中高齡','刷掉','淘汰','年輕','年紀','幾歲','不公平','錄取','應徵','性別','就業服務法','申訴','求職者','畢業年份','篩選條件','推薦率','第二則','第二個風險'],
 I3:['I3','人才','離職','核心人員','對手','辭職','走人','機密','隨身碟','帶走','跳槽','營業秘密','文件化','代理人','競業','員工','第三則','第三個風險','挖角']};
function risk(qs,P){const t=' '+qs.join(' ')+' ';const o={E1:0,E2:0,I3:0};for(const r in CUE)for(const c of CUE[r]){if(t.includes(' '+syl(c,P.PY).join(' ')+' '))o[r]+=/1|2|3|則|風險/.test(c)?2:1}return o}
function match(q,P,n){n=n||3;const raw=String(q||'').replace(STOP,' ');const s=syl(raw,P.PY);if(s.filter(x=>x!=='|').length<3)return[];
 const tail=grams(s.slice(-45)),G=grams(s),N=P.B.length;const idf=g=>{const d=P.df.get(g);return d?Math.log(1+N/d):0};
 const w=new Map();let tot=0;G.forEach(g=>{const x=idf(g)*(tail.has(g)?1.4:1);if(x){w.set(g,x);tot+=x}});
 const rk=risk(s,P),sum=rk.E1+rk.E2+rk.I3||1;const t=' '+s.join(' ')+' ';
 return P.B.map((x,i)=>{let c=0,an=0;w.forEach((v,g)=>{if(P.d[i].has(g))c+=v;else if(P.a[i].has(g))an+=v});
  let best=0;for(const v of P.v[i]){let h=0,m=0;v.forEach(g=>{const z=idf(g);m+=z;if(G.has(g))h+=z});const z=h/(Math.sqrt(m)*Math.sqrt(m+6));if(z>best)best=z}
  let k=0;const hit=P.k[i].filter(z=>z&&t.includes(' '+z+' '));hit.filter((z,j)=>!hit.some((y,l)=>l!==j&&y!==z&&y.includes(z))&&hit.indexOf(z)===j).forEach(z=>{k+=Math.log(1+N/P.ki.get(z))*Math.min(2,z.split(' ').length/2)});
  let sc=2.2*c/(tot||1)+.35*an/(tot||1)+1.6*best+.14*Math.min(k,12);
  if(x.r!=='all')sc*=.75+.5*(rk[x.r]/sum); 
  return{i,id:x.id,s:sc}}).sort((a,b)=>b.s-a.s).slice(0,n)}
// 沒把握時：這題屬於哪一則
function topic(q,P){const o=risk(syl(String(q).replace(STOP,' '),P.PY),P);const a=Object.entries(o).sort((x,y)=>y[1]-x[1]);return a[0][1]>a[1][1]?a[0][0]:'all'}
const api={build,match,syl,topic};if(typeof module!=='undefined')module.exports=api;else root.M=api})(typeof window!=='undefined'?window:globalThis);
