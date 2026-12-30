(function(){const n=document.createElement("link").relList;if(n&&n.supports&&n.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))a(i);new MutationObserver(i=>{for(const s of i)if(s.type==="childList")for(const l of s.addedNodes)l.tagName==="LINK"&&l.rel==="modulepreload"&&a(l)}).observe(document,{childList:!0,subtree:!0});function t(i){const s={};return i.integrity&&(s.integrity=i.integrity),i.referrerPolicy&&(s.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?s.credentials="include":i.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function a(i){if(i.ep)return;i.ep=!0;const s=t(i);fetch(i.href,s)}})();const Ht="gostop_score_v2_state",mt="명절 가족 친선 게임용 점수 계산기입니다. 실제 금전 거래나 사행성 기능은 없습니다.",Mt={go3Mult:!0,gwangbak:!0,pibak:!0,meongbak:!0,shakeMult:!0,gobakDokbak:!0,nagariMult:!0,gwangSell:!0,gwangSellPoints:1},ut={family:{label:"명절 가족",names:["아빠","엄마","나","동생"]},relatives:{label:"친척 모임",names:["큰아빠","고모","삼촌","사촌"]},friends:{label:"친구 모임",names:["민수","지영","현우","수진"]}},Bt=["P1","P2","P3","P4"];function _t(e,n="family"){const t=e===2||e===3||e===4?e:3,a=ut[n]??ut.family,i=[];for(let s=0;s<t;s+=1)i.push({id:Bt[s],name:a.names[s]||`참가자${s+1}`,score:0});return i}function ht(e){const n=e?.mode===2||e?.mode===3||e?.mode===4?e.mode:3,t=e?.preset??"family",a=Number(e?.pointValue),i=Number.isFinite(a)&&a>=1?Math.floor(a):100;return{version:2,mode:n,pointValue:i,nagariMult:1,rules:{...Mt,...e?.rules??{}},players:_t(n,t),rounds:[]}}function f(e,n=!1){const t=Math.round(Number(e)||0),a=Math.abs(t).toLocaleString("ko-KR");return t<0?`-${a}P`:n&&t>0?`+${a}P`:`${a}P`}function Vt(e,n){const t=Math.max(0,Math.min(5,Math.floor(Number(e)||0)));return(n?.go3Mult??!0)&&t>=3?Math.pow(2,t-2):1}function Ot(e,n){const t=Math.max(0,Math.min(2,Math.floor(Number(e)||0)));return n?.shakeMult??!0?Math.pow(2,t):1}function It(e,n){const t={...Mt,...e.rules??{}},a=e.players,i=Number(e.pointValue),s=Number.isFinite(i)&&i>=0?Math.floor(i):100,l=Number(n.baseScore),c=Number.isFinite(l)?Math.max(0,Math.min(999,Math.floor(l))):0,o=Math.max(0,Math.min(5,Math.floor(Number(n.goCount)||0))),p=Math.max(0,Math.min(2,Math.floor(Number(n.shakeCount)||0))),r=a.find(y=>y.id===n.winnerId)??a[0];let m=null;e.mode===4&&a.length===4&&(m=a.find(y=>y.id===n.restPlayerId&&y.id!==r.id)??a.find(y=>y.id!==r.id)??null);const $=a.filter(y=>!(y.id===r.id||m&&y.id===m.id)),h=c===0&&o===0?0:c+o,S=Vt(o,t),q=Ot(p,t),C=t.nagariMult?Math.max(1,Math.floor(Number(e.nagariMult)||1)):1,X=S*q*C,ft=n.losers??{},x={};let W=null;for(const y of $){const b=ft[y.id]??{},E={gwangbak:!!b.baks?.gwangbak,pibak:!!b.baks?.pibak,meongbak:!!b.baks?.meongbak,gobak:!!b.baks?.gobak},B=Math.max(1,Math.min(16,Math.floor(Number(b.extraMult)||1)));let A=1;const Q=[],L=[],Ut=o>0?`기본 ${c}점 + ${o}고(+${o})`:`기본 ${c}점`;L.push(Ut),S>1&&L.push(`${o}고(${S}배)`),q>1&&L.push(`${p===1?"흔들기":"흔들기·폭탄 2회"}(${q}배)`),C>1&&L.push(`나가리(${C}배)`),E.gwangbak&&t.gwangbak&&(A*=2,Q.push("광박"),L.push("광박(2배)")),E.pibak&&t.pibak&&(A*=2,Q.push("피박"),L.push("피박(2배)")),E.meongbak&&t.meongbak&&(A*=2,Q.push("멍박"),L.push("멍박(2배)"));let Nt=!1;E.gobak&&(Q.push("고박"),$.length>=2&&t.gobakDokbak?Nt=!0:(A*=2,L.push("고박(2배)"))),B>1&&(A*=B,Q.push(`추가×${B}`),L.push(`추가(${B}배)`));const At=X*A,st=h*At,ot=st*s;(b.dokbak||Nt)&&$.length>=2&&!W&&(W=y.id);const Lt=L[0],Ft=L.slice(1),qt=Ft.length?`${Lt} × ${Ft.join(" × ")} = ${st}점 → ${f(ot)}`:`${Lt} = ${st}점 → ${f(ot)}`;x[y.id]={id:y.id,name:y.name,baks:E,tags:Q,bakMult:A,totalMult:At,points:st,rawAmount:ot,finalAmount:ot,isDokbak:!1,isExempt:!1,formulaText:qt}}if(W&&$.length>=2){let y=0;for(const b of $)y+=x[b.id].rawAmount;for(const b of $)b.id===W?(x[b.id].finalAmount=y,x[b.id].isDokbak=!0,x[b.id].tags.includes("독박")||x[b.id].tags.push("독박"),x[b.id].formulaText+=` (독박 합산 → ${f(y)})`):(x[b.id].finalAmount=0,x[b.id].isExempt=!0,x[b.id].formulaText=`독박 면제 → ${f(0)}`)}const R={P1:0,P2:0,P3:0,P4:0};let _=0;const gt=$.map(y=>{const b=x[y.id];return R[y.id]=b.finalAmount===0?0:-b.finalAmount,_+=b.finalAmount,b});R[r.id]=_;const G=e.mode===4&&m&&t.gwangSell?Math.max(0,Math.min(8,Math.floor(Number(n.gwangSellCount)||0))):0,N=Math.max(1,Math.min(10,Math.floor(Number(t.gwangSellPoints)||1))),H=G*N*s;let K=null;m&&H>0&&(R[r.id]-=H,R[m.id]+=H,K={playerId:m.id,playerName:m.name,cards:G,pointsPerCard:N,amount:H,summaryText:`${m.name} 광팔기 ${G}장(×${N}점) → +${f(H)}`});const J={};for(const y of a)J[y.id]=R[y.id]??0;return{winnerId:r.id,winnerName:r.name,restPlayerId:m?m.id:null,restPlayerName:m?m.name:null,baseScore:c,goCount:o,shakeCount:p,goMult:S,shakeMult:q,nagariMult:C,commonMult:X,effectiveBasePoints:h,dokbakId:W,loserDetails:gt,gwangSellInfo:K,grossWinnerGain:_,winnerGain:J[r.id],deltas:J}}function Kt(e,n){const t=e.players,a=Math.max(0,Math.floor(Number(e.pointValue)||100)),i=t.find(h=>h.id===n.winnerId)??t[0],s=e.mode===4?n.restPlayerId??null:null,l=t.filter(h=>h.id!==i.id&&h.id!==s),c=Number(n.pointsPerOpponent),o=Number.isFinite(c)?Math.max(0,Math.floor(c)):3,p=o*a,r=p*l.length,m={};for(const h of t)m[h.id]=0;m[i.id]=r;for(const h of l)m[h.id]=-p;const $=String(n.reason||"보너스").trim()||"보너스";return{winnerId:i.id,winnerName:i.name,reason:$,pointsPerOpponent:o,amountPerOpponent:p,winnerGain:r,loserDetails:l.map(h=>({id:h.id,name:h.name,tags:[$],totalMult:1,points:o,finalAmount:p})),deltas:m}}function U(e){const n={};for(const a of e.players)n[a.id]=0;const t=[...e.rounds].reverse();for(const a of t){for(const i of e.players)n[i.id]+=Number(a.deltas?.[i.id]??0);a.scoresAfter={...n}}for(const a of e.players)a.score=n[a.id];return e}function Yt(e,n,t){const a=It(e,n),i={id:t?.id??Date.now()+Math.floor(Math.random()*1e3),type:"round",time:t?.time??new Date().toLocaleTimeString("ko-KR",{hour:"2-digit",minute:"2-digit"}),winnerId:a.winnerId,winnerName:a.winnerName,baseScore:a.baseScore,goCount:a.goCount,shakeCount:a.shakeCount,nagariMult:a.nagariMult,pointValue:e.pointValue,memo:(t?.memo??"").trim(),winnerGain:a.winnerGain,gwangSellInfo:a.gwangSellInfo,loserDetails:a.loserDetails.map(s=>({id:s.id,name:s.name,tags:[...s.tags],totalMult:s.totalMult,points:s.points,finalAmount:s.finalAmount,isDokbak:s.isDokbak,isExempt:s.isExempt})),deltas:{...a.deltas}};return e.rounds.unshift(i),e.nagariMult=1,U(e),i}function zt(e){if(!e.rounds.length)return U(e),null;const n=e.rounds.shift()??null;return U(e),n}function Zt(e,n){const t=e.rounds.findIndex(a=>a.id===n);return t===-1?!1:(e.rounds.splice(t,1),U(e),!0)}function Et(e){const n=[],t=[];for(const l of e){const c=Math.round(Number(l.score)||0);c<0?n.push({id:l.id,name:l.name,owe:-c}):c>0&&t.push({id:l.id,name:l.name,get:c})}n.sort((l,c)=>c.owe-l.owe||l.id.localeCompare(c.id)),t.sort((l,c)=>c.get-l.get||l.id.localeCompare(c.id));const a=[];let i=0,s=0;for(;i<n.length&&s<t.length;){const l=Math.min(n[i].owe,t[s].get);l>0&&a.push({fromId:n[i].id,fromName:n[i].name,toId:t[s].id,toName:t[s].name,amount:l}),n[i].owe-=l,t[s].get-=l,n[i].owe===0&&(i+=1),t[s].get===0&&(s+=1)}return a}function bt(e){const n=e.players,t={},a={};let i=null;for(const o of n)t[o.id]=0,a[o.id]=0;for(const o of e.rounds){if((o.type==="round"||o.type==="bonus")&&(t[o.winnerId]!==void 0&&(t[o.winnerId]+=1),!i||(Number(o.winnerGain)||0)>i.amount)){const p=n.find(r=>r.id===o.winnerId);i={playerId:o.winnerId,playerName:p?p.name:o.winnerName,amount:Number(o.winnerGain)||0,points:o.baseScore??o.pointsPerOpponent??0,type:o.type}}if(o.type==="round"&&Array.isArray(o.loserDetails))for(const p of o.loserDetails){if(a[p.id]===void 0)continue;const r=(p.tags??[]).filter(m=>m==="광박"||m==="피박"||m==="멍박"||m==="고박").length;a[p.id]+=r}}const s=n.map(o=>({id:o.id,name:o.name,score:Math.round(Number(o.score)||0),wins:t[o.id]??0,baks:a[o.id]??0,rank:1})).sort((o,p)=>p.score-o.score||p.wins-o.wins||o.id.localeCompare(p.id));s.forEach((o,p)=>{p>0&&o.score===s[p-1].score?o.rank=s[p-1].rank:o.rank=p+1});let l=null,c=null;for(const o of s)o.wins>0&&(!l||o.wins>l.wins)&&(l={playerId:o.id,name:o.name,wins:o.wins}),o.baks>0&&(!c||o.baks>c.baks)&&(c={playerId:o.id,name:o.name,baks:o.baks});return{ranked:s,leader:s[0]??null,lastPlace:s.length>1?s[s.length-1]:null,mostWins:l,mostBaks:c,bestRound:i}}function Xt(e){if(!e||typeof e!="object")return null;const n=e,t=Number(n.mode);if(t!==2&&t!==3&&t!==4||!Array.isArray(n.players)||n.players.length!==t)return null;const a=n.players.map((l,c)=>{const p=String((l&&typeof l=="object"?l:{}).name??`참가자${c+1}`).trim().slice(0,12);return{id:Bt[c],name:p||`참가자${c+1}`,score:0}}),i=n.rules&&typeof n.rules=="object"?n.rules:{},s={version:2,mode:t,pointValue:Math.max(1,Math.min(1e5,Math.floor(Number(n.pointValue)||100))),nagariMult:Math.max(1,Math.min(32,Math.floor(Number(n.nagariMult)||1))),rules:{...Mt,...i},players:a,rounds:Array.isArray(n.rounds)?n.rounds.slice(0,500):[]};return U(s),s}function w(e,n=18){return`<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${e}</svg>`}const g={undo:w('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',18),reset:w('<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',17),sliders:w('<line x1="4" x2="20" y1="7" y2="7"/><circle cx="9" cy="7" r="2.2" fill="currentColor" stroke="none"/><line x1="4" x2="20" y1="17" y2="17"/><circle cx="15" cy="17" r="2.2" fill="currentColor" stroke="none"/>',17),edit:w('<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/>',15),plus:w('<path d="M12 5v14"/><path d="M5 12h14"/>',20),minus:w('<path d="M5 12h14"/>',20),check:w('<path d="M20 6 9 17l-5-5"/>',16),chevronDown:w('<path d="m6 9 6 6 6-6"/>',18),close:w('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',18),trophy:w('<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',17),calculator:w('<rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="8" x2="8.01" y1="10" y2="10"/><line x1="12" x2="12.01" y1="10" y2="10"/><line x1="16" x2="16.01" y1="10" y2="10"/><line x1="8" x2="8.01" y1="14" y2="14"/><line x1="12" x2="12.01" y1="14" y2="14"/><line x1="16" x2="16.01" y1="14" y2="14"/><line x1="8" x2="16" y1="18" y2="18"/>',17),receipt:w('<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M8 7h8"/><path d="M8 11h8"/><path d="M8 15h5"/>',17),history:w('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>',17),flame:w('<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5Z"/>',16),spark:w('<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z"/>',16),download:w('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',17),copy:w('<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',17),share:w('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>',17),trash:w('<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',16),layers:w('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',16),shield:w('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',15)},it=1080,lt=1350,k='"Pretendard", "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif';function V(e,n,t,a,i,s){const l=Math.min(s,a/2,i/2);e.beginPath(),e.moveTo(n+l,t),e.lineTo(n+a-l,t),e.quadraticCurveTo(n+a,t,n+a,t+l),e.lineTo(n+a,t+i-l),e.quadraticCurveTo(n+a,t+i,n+a-l,t+i),e.lineTo(n+l,t+i),e.quadraticCurveTo(n,t+i,n,t+i-l),e.lineTo(n,t+l),e.quadraticCurveTo(n,t,n+l,t),e.closePath()}function Jt(e,n,t,a,i){const c=Math.floor(a/24),o=a/c;e.save(),e.shadowColor="rgba(25, 31, 40, 0.14)",e.shadowBlur=32,e.shadowOffsetX=0,e.shadowOffsetY=14,e.beginPath(),e.moveTo(n,t+11);for(let p=0;p<c;p+=1){const r=n+p*o;e.lineTo(r+o/2,t),e.lineTo(r+o,t+11)}e.lineTo(n+a,t+i-11);for(let p=c-1;p>=0;p-=1){const r=n+p*o;e.lineTo(r+o/2,t+i),e.lineTo(r,t+i-11)}e.closePath(),e.fillStyle="#FFFFFF",e.fill(),e.restore(),e.save(),e.strokeStyle="#E5E8EB",e.lineWidth=2,e.stroke(),e.restore()}function yt(e,n,t,a){e.save(),e.setLineDash([8,7]),e.strokeStyle="#D1D6DB",e.lineWidth=2,e.beginPath(),e.moveTo(n,t),e.lineTo(a,t),e.stroke(),e.restore()}function Qt(e,n,t,a){e.save(),e.fillStyle=a,e.beginPath(),e.moveTo(n-12,t+8),e.lineTo(n-14,t-6),e.lineTo(n-5,t+1),e.lineTo(n,t-9),e.lineTo(n+5,t+1),e.lineTo(n+14,t-6),e.lineTo(n+12,t+8),e.closePath(),e.fill(),e.restore()}function te(e,n,t,a,i,s){let l=2166136261;for(let r=0;r<s.length;r+=1)l^=s.charCodeAt(r),l=Math.imul(l,16777619);const c=54;let o=n;const p=a/118;e.save(),e.fillStyle="#191F28";for(let r=0;r<c;r+=1){l=Math.imul(l^r*37,16777619);const m=Math.abs(l)%3===0?2.4:1.2,$=Math.abs(l>>4)%2===0?1.1:1.8;if(o+m*p>n+a)break;e.fillRect(o,t,Math.max(2,m*p),i),o+=(m+$)*p}e.restore()}function ee(e){const n=e??new Date,t=n.getFullYear(),a=String(n.getMonth()+1).padStart(2,"0"),i=String(n.getDate()).padStart(2,"0");return`${t}.${a}.${i} (${["일","월","화","수","목","금","토"][n.getDay()]})`}function ne(e){return e===2?"2인 맞고":e===4?"4인 광팔기":"3인 고스톱"}function Y(e,n,t){let a=String(n||"");if(e.measureText(a).width<=t)return a;for(;a.length>1&&e.measureText(`${a}…`).width>t;)a=a.slice(0,-1);return`${a}…`}function Tt(e,n){e.width=it,e.height=lt;const t=e.getContext("2d");if(!t)return e;const a=t.createLinearGradient(0,0,it,lt);a.addColorStop(0,"#191F28"),a.addColorStop(.55,"#1F2D42"),a.addColorStop(1,"#141B26"),t.fillStyle=a,t.fillRect(0,0,it,lt),t.save(),t.fillStyle="rgba(49, 130, 246, 0.12)",t.beginPath(),t.arc(960,120,210,0,Math.PI*2),t.fill(),t.fillStyle="rgba(200, 30, 43, 0.10)",t.beginPath(),t.arc(110,1230,210,0,Math.PI*2),t.fill(),t.restore();const i=64,s=42,l=it-128,c=lt-84;Jt(t,i,s,l,c);const o=i+54,p=l-108;let r=s+52;V(t,o,r,274,42,21),t.fillStyle="#EBF3FE",t.fill(),t.fillStyle="#1B64DA",t.font=`800 20px ${k}`,t.textAlign="center",t.textBaseline="middle",t.fillText("명절 고스톱 점수판",o+137,r+21);const m=ne(n.mode);V(t,o+p-186,r,186,42,21),t.fillStyle="#FFF1F2",t.fill(),t.strokeStyle="#FECDD3",t.lineWidth=2,t.stroke(),t.fillStyle="#C81E2B",t.font=`800 20px ${k}`,t.fillText(m,o+p-93,r+21),r+=68,t.textAlign="left",t.textBaseline="alphabetic",t.fillStyle="#191F28",t.font=`900 46px ${k}`,t.fillText("명절 가족 결산 영수증",o,r+34),r+=58,t.fillStyle="#4E5968",t.font=`600 22px ${k}`;const $=`점당 ${f(n.pointValue)}`,h=`총 ${n.rounds.length}판 진행`;t.fillText(`${ee(new Date)}   ·   ${h}   ·   ${$}`,o,r+18),r+=40,yt(t,o,r,o+p),r+=28;const S=bt(n),q=Et(n.players),C=S.leader;V(t,o,r,p,146,22);const X=t.createLinearGradient(o,r,o+p,r+146);X.addColorStop(0,"#F0F6FF"),X.addColorStop(1,"#E3EEFF"),t.fillStyle=X,t.fill(),t.strokeStyle="#BFD7FF",t.lineWidth=2,t.stroke(),Qt(t,o+44,r+39,"#1B64DA"),t.fillStyle="#1B64DA",t.font=`800 22px ${k}`,t.textAlign="left",t.fillText("오늘의 1위 (최고 득점)",o+66,r+46);const ft=C?Y(t,C.name,360):"-",x=C?f(C.score,!0):f(0);t.fillStyle="#191F28",t.font=`900 46px ${k}`,t.fillText(ft,o+30,r+110),t.textAlign="right",t.fillStyle=C&&C.score>0?"#047857":"#191F28",t.font=`900 46px ${k}`,t.fillText(x,o+p-30,r+98),t.fillStyle="#4E5968",t.font=`700 20px ${k}`,t.fillText(C?`승리 ${C.wins}회`:"기록 대기",o+p-30,r+130),r+=168;const W=20,R=(p-W)/2,_=110;V(t,o,r,R,_,18),t.fillStyle="#F7F9FC",t.fill(),t.strokeStyle="#E5E8EB",t.lineWidth=2,t.stroke(),t.textAlign="left",t.fillStyle="#4E5968",t.font=`800 20px ${k}`,t.fillText("최다 승리왕",o+24,r+38),t.fillStyle="#191F28",t.font=`900 30px ${k}`;const gt=S.mostWins?`${Y(t,S.mostWins.name,190)} · ${S.mostWins.wins}승`:"기록 대기";t.fillText(gt,o+24,r+84);const G=o+R+W;if(V(t,G,r,R,_,18),t.fillStyle="#FFF5F5",t.fill(),t.strokeStyle="#FECDD3",t.lineWidth=2,t.stroke(),t.fillStyle="#C81E2B",t.font=`800 20px ${k}`,S.mostBaks)t.fillText("최다 박 기록",G+24,r+38),t.fillStyle="#191F28",t.font=`900 30px ${k}`,t.fillText(`${Y(t,S.mostBaks.name,190)} · ${S.mostBaks.baks}박`,G+24,r+84);else{t.fillText("최고 단일 득점",G+24,r+38),t.fillStyle="#191F28",t.font=`900 28px ${k}`;const b=S.bestRound?`${Y(t,S.bestRound.playerName,140)} ${f(S.bestRound.amount,!0)}`:"기록 대기";t.fillText(b,G+24,r+84)}r+=_+32,t.textAlign="left",t.fillStyle="#191F28",t.font=`900 26px ${k}`,t.fillText("가족 최종 순위",o,r),r+=18;const N=S.ranked.length>=4?62:72;S.ranked.forEach((b,E)=>{const B=r+E*(N+10);V(t,o,B,p,N,14),t.fillStyle=E===0?"#F0F6FF":"#F7F9FC",t.fill(),t.strokeStyle=E===0?"#BFD7FF":"#E5E8EB",t.lineWidth=1.5,t.stroke(),V(t,o+18,B+(N-36)/2,64,36,10),t.fillStyle=b.rank===1?"#1B64DA":"#191F28",t.fill(),t.fillStyle="#FFFFFF",t.font=`800 19px ${k}`,t.textAlign="center",t.textBaseline="middle",t.fillText(`${b.rank}위`,o+50,B+N/2),t.textAlign="left",t.fillStyle="#191F28",t.font=`800 26px ${k}`,t.fillText(Y(t,b.name,260),o+102,B+N/2),t.fillStyle="#4E5968",t.font=`600 20px ${k}`,t.fillText(`${b.wins}승 · ${b.baks}박`,o+390,B+N/2),t.textAlign="right",t.fillStyle=b.score>0?"#047857":b.score<0?"#C81E2B":"#4E5968",t.font=`900 30px ${k}`,t.fillText(f(b.score,!0),o+p-24,B+N/2),t.textBaseline="alphabetic"}),r+=S.ranked.length*(N+10)+18,yt(t,o,r,o+p),r+=36,t.textAlign="left",t.fillStyle="#191F28",t.font=`900 25px ${k}`,t.fillText("점수 차액 최소 정리",o,r),t.textAlign="right",t.fillStyle="#4E5968",t.font=`600 18px ${k}`,t.fillText("단위: P (포인트)",o+p,r),r+=18;const H=Math.min(3,q.length);if(H===0)V(t,o,r,p,60,14),t.fillStyle="#F7F9FC",t.fill(),t.textAlign="center",t.textBaseline="middle",t.fillStyle="#4E5968",t.font=`700 21px ${k}`,t.fillText("모든 참가자의 점수가 0P로 균형을 이루고 있습니다.",o+p/2,r+30),t.textBaseline="alphabetic";else{const b=H===3?54:62;for(let E=0;E<H;E+=1){const B=q[E],A=r+E*(b+8);V(t,o,A,p,b,14),t.fillStyle="#ECFDF5",t.fill(),t.strokeStyle="#A7F3D0",t.lineWidth=1.5,t.stroke(),t.textAlign="left",t.textBaseline="middle",t.fillStyle="#191F28",t.font=`800 23px ${k}`,t.fillText(`${Y(t,B.fromName,200)}  →  ${Y(t,B.toName,200)}`,o+24,A+b/2),t.textAlign="right",t.fillStyle="#047857",t.font=`900 26px ${k}`,t.fillText(f(B.amount),o+p-24,A+b/2),t.textBaseline="alphabetic"}}const K=s+c-160;yt(t,o,K,o+p);const J=440,y=i+(l-J)/2;return te(t,y,K+20,J,50,`GOSTOP-V2-${n.mode}-${n.rounds.length}-${n.pointValue}`),t.textAlign="center",t.fillStyle="#191F28",t.font=`800 21px ${k}`,t.fillText("불편해서만듦 · 명절 고스톱 점수판",i+l/2,K+98),t.fillStyle="#4E5968",t.font=`600 17px ${k}`,t.fillText(mt,i+l/2,K+128),e}const ae=[{key:"go3Mult",title:"3고 이상 배수",desc:"3고 ×2 · 4고 ×4 · 5고 ×8 자동 계산"},{key:"gwangbak",title:"광박 2배",desc:"승자 3광 이상·패자 무광 시 ×2"},{key:"pibak",title:"피박 2배",desc:"패자 피 기준 미달 시 ×2"},{key:"meongbak",title:"멍박 2배",desc:"승자 열끗 7장 이상 시 ×2"},{key:"shakeMult",title:"흔들기 · 폭탄 2배",desc:"1회 ×2 · 2회 ×4 배수 적용"},{key:"gobakDokbak",title:"고박 시 독박 적용",desc:"3·4인에서 고박 선택 시 단독 부담 (해제 시 ×2)"},{key:"nagariMult",title:"나가리 다음 판 2배",desc:"나가리 기록 시 다음 판 배수 자동 ×2"},{key:"gwangSell",title:"4인 광팔기 반영",desc:"4인 모드에서 쉬는 사람 광팔기 점수 반영"}],se=[3,5,7,10];let d=oe(),z="input",nt="summary",Z=!1,vt=null,rt=null;const u={winnerId:d.players[0].id,restPlayerId:d.mode===4?d.players[3].id:null,gwangSellCount:0,baseScore:3,goCount:0,shakeCount:0,memo:"",losers:{}},F={winnerId:d.players[0].id,reason:"총통",pointsPerOpponent:10},I={pointValue:d.pointValue,names:d.players.map(e=>e.name),rules:{...d.rules}};let kt=null;function oe(){try{const e=window.localStorage.getItem(Ht);return e?Xt(JSON.parse(e))??ht({mode:3,pointValue:100}):ht({mode:3,pointValue:100})}catch{return ht({mode:3,pointValue:100})}}function j(){try{window.localStorage.setItem(Ht,JSON.stringify(d))}catch{}}function v(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function ie(){return window.matchMedia("(min-width: 960px)").matches}function M(e){const n=document.getElementById("appToast");n&&(n.textContent=e,n.classList.add("is-visible"),vt!==null&&window.clearTimeout(vt),vt=window.setTimeout(()=>{n.classList.remove("is-visible")},2200))}function pt(){const e=d.players.map(a=>a.id);if(e.includes(u.winnerId)||(u.winnerId=d.players[0].id),d.mode===4&&d.players.length===4){if(!u.restPlayerId||!e.includes(u.restPlayerId)||u.restPlayerId===u.winnerId){const a=[...d.players].reverse().find(i=>i.id!==u.winnerId);u.restPlayerId=a?a.id:d.players[3].id}}else u.restPlayerId=null,u.gwangSellCount=0;const n=d.players.filter(a=>a.id!==u.winnerId&&a.id!==u.restPlayerId),t={};for(const a of n)t[a.id]=u.losers[a.id]??{baks:{gwangbak:!1,pibak:!1,meongbak:!1,gobak:!1},extraMult:1,dokbak:!1};u.losers=t}function Ct(){u.baseScore=3,u.goCount=0,u.shakeCount=0,u.gwangSellCount=0,u.memo="",u.losers={},pt()}function xt(){return{winnerId:u.winnerId,restPlayerId:u.restPlayerId,gwangSellCount:u.gwangSellCount,baseScore:u.baseScore,goCount:u.goCount,shakeCount:u.shakeCount,losers:u.losers}}function le(){const e=[];let n=0;d.mode===4&&u.gwangSellCount>0&&d.rules.gwangSell&&(e.push(`광팔기 ${u.gwangSellCount}장`),n+=1);const t=[["gwangbak","광박"],["pibak","피박"],["meongbak","멍박"],["gobak","고박"]];for(const[i,s]of t){const l=Object.values(u.losers).filter(c=>c.baks[i]).length;l>0&&(e.push(l>1?`${s} ${l}`:s),n+=l)}return Object.values(u.losers).some(i=>i.dokbak&&!i.baks.gobak)&&(e.push("독박"),n+=1),{count:n,text:e.length?e.join(" · "):"선택 없음"}}function dt(e,n){const t=d.players.find(a=>a.id===e);return t?t.name:n??e}function at(e){return e>0?"val-pos":e<0?"val-neg":"val-zero"}function re(){const e=document.getElementById("app");if(!e)return;const n=`<div class="footer-meta-links">
          <span>불편해서만듦 (@madeby_me_kr)</span>
          <a href="./privacy.html">개인정보처리방침</a>
          <a href="./terms.html">이용약관</a>
        </div>`;e.innerHTML=`
    <div class="app-shell">
      <section class="top-bar" aria-label="상단 메뉴">
        <div class="top-bar-row">
          <div class="brand-head">
            <h1 class="brand-title">고스톱 점수판</h1>
            <span class="round-badge tabular" id="roundBadgeText">1판째</span>
          </div>
          <div class="top-actions">
            <button type="button" class="icon-action-btn" id="topUndoBtn" aria-label="직전 판 1초 되돌리기">
              ${g.undo}<span>되돌리기</span>
            </button>
            <button type="button" class="icon-action-btn" id="topNewGameBtn" aria-label="새 게임 시작">
              ${g.reset}<span>새 게임</span>
            </button>
          </div>
        </div>

        <div class="mode-bar">
          <div class="mode-group" role="group" aria-label="참가 모드 선택" id="modeGroup">
            <button type="button" class="mode-btn" data-mode="2" aria-pressed="false">2인 맞고</button>
            <button type="button" class="mode-btn" data-mode="3" aria-pressed="true">3인 고스톱</button>
            <button type="button" class="mode-btn" data-mode="4" aria-pressed="false">4인 광팔기</button>
          </div>
          <button type="button" class="unit-setting-btn" id="openSettingsBtn" aria-label="점당 점수 및 이름 설정">
            ${g.sliders}<span id="unitLabelText">점당 100P</span>
          </button>
        </div>
      </section>

      <!-- Mobile Live Scoreboard 1-Line Strip -->
      <section class="scoreboard-strip cols-3" id="mobileScoreboard" aria-label="실시간 순위 요약"></section>

      <!-- Nagari Banner -->
      <div class="nagari-banner" id="nagariBanner" role="status" hidden>
        <span class="nagari-banner-text">${g.flame}<span>나가리 누적 · 다음 판 <strong id="nagariMultText">×2</strong> 자동 적용</span></span>
        <button type="button" class="nagari-clear-btn" id="clearNagariBtn">해제</button>
      </div>

      <!-- Mobile 3-Tab Switcher -->
      <nav class="main-tabs" role="tablist" aria-label="주요 화면 탭" id="mobileTabList">
        <button type="button" class="tab-btn" role="tab" id="tabBtnInput" data-tab="input" aria-selected="true" aria-controls="panelInput">
          ${g.calculator}<span>점수 입력</span>
        </button>
        <button type="button" class="tab-btn" role="tab" id="tabBtnSummary" data-tab="summary" aria-selected="false" aria-controls="panelSummary">
          ${g.receipt}<span>순위 · 영수증</span>
        </button>
        <button type="button" class="tab-btn" role="tab" id="tabBtnHistory" data-tab="history" aria-selected="false" aria-controls="panelHistory">
          ${g.history}<span>판별 기록 <span class="tabular" id="mobileRoundCount">(0)</span></span>
        </button>
      </nav>

      <!-- Responsive Workspace Grid -->
      <main class="workspace-grid">
        <!-- Desktop Left Column (Live Scoreboard + Summary/History Switcher) -->
        <div class="desktop-left-col">
          <section class="card desktop-scoreboard-card" aria-label="실시간 가족 순위">
            <div class="section-heading">
              <h2 class="step-title">${g.trophy}<span>실시간 순위</span></h2>
              <button type="button" class="icon-action-btn" id="desktopEditNamesBtn" aria-label="이름 및 규칙 수정">
                ${g.edit}<span>이름 수정</span>
              </button>
            </div>
            <div class="rank-list" id="desktopScoreboardList"></div>
          </section>

          <div class="desktop-subtabs" role="tablist" aria-label="결산 및 기록 전환" id="desktopSubTabs">
            <button type="button" class="tab-btn" role="tab" data-desktop-tab="summary" aria-selected="true" aria-controls="panelSummary">
              ${g.receipt}<span>결산 · 영수증</span>
            </button>
            <button type="button" class="tab-btn" role="tab" data-desktop-tab="history" aria-selected="false" aria-controls="panelHistory">
              ${g.history}<span>판별 기록 <span class="tabular" id="desktopRoundCount">(0)</span></span>
            </button>
          </div>

          <!-- TAB 2: Summary & 1080x1350 Receipt -->
          <section class="tab-panel summary-stack" id="panelSummary" role="tabpanel" aria-labelledby="tabBtnSummary" hidden>
            <div class="card mobile-only-summary-rank">
              <div class="section-heading">
                <h2 class="step-title">${g.trophy}<span>가족 최종 순위</span></h2>
                <span class="step-meta" id="summaryRoundBadge">0판 누적</span>
              </div>
              <div class="hof-grid" id="hofGrid"></div>
              <div class="rank-list" id="summaryRankList"></div>
            </div>

            <div class="card">
              <div class="section-heading">
                <h2 class="step-title">${g.layers}<span>점수 차액 최소 정리</span></h2>
                <span class="step-meta">단위: P</span>
              </div>
              <div class="rank-list" id="settlementList"></div>
            </div>

            <div class="card">
              <div class="section-heading">
                <h2 class="step-title">${g.receipt}<span>명절 결산 영수증 카드</span></h2>
                <span class="step-meta">1080×1350 PNG</span>
              </div>
              <div class="receipt-canvas-frame">
                <canvas id="receiptCanvas" class="receipt-canvas" width="1080" height="1350" aria-label="명절 가족 결산 영수증 미리보기"></canvas>
              </div>
              <div class="receipt-action-grid">
                <button type="button" class="receipt-action-btn primary" id="downloadReceiptBtn">
                  ${g.download}<span>PNG 저장</span>
                </button>
                <button type="button" class="receipt-action-btn secondary" id="copySummaryBtn">
                  ${g.copy}<span>텍스트 복사</span>
                </button>
                <button type="button" class="receipt-action-btn secondary" id="shareReceiptBtn">
                  ${g.share}<span>공유</span>
                </button>
              </div>
            </div>
          </section>

          <!-- TAB 3: Round History -->
          <section class="tab-panel" id="panelHistory" role="tabpanel" aria-labelledby="tabBtnHistory" hidden>
            <div class="card">
              <div class="history-toolbar">
                <h2 class="step-title">${g.history}<span>판별 기록</span></h2>
                <div class="history-actions">
                  <button type="button" class="icon-action-btn" id="historyUndoBtn">
                    ${g.undo}<span>되돌리기</span>
                  </button>
                  <button type="button" class="icon-action-btn" id="copyHistoryBtn">
                    ${g.copy}<span>복사</span>
                  </button>
                </div>
              </div>
              <div class="history-list" id="historyList"></div>
            </div>
          </section>
        </div>

        <!-- TAB 1: Ultra-Simple 3-Step Input Card (Always Right Column on PC) -->
        <section class="tab-panel" id="panelInput" role="tabpanel" aria-labelledby="tabBtnInput">
          <div class="card card-stack">
            <!-- Step 1: Winner -->
            <div>
              <div class="section-heading">
                <h2 class="step-title"><span class="step-num">1</span><span>이번 판 승자</span></h2>
                <span class="step-meta" id="modeHintText">3인 고스톱</span>
              </div>
              <div class="winner-grid cols-3" id="winnerGrid" role="group" aria-label="이번 판 승자 선택"></div>
            </div>

            <div class="step-divider"></div>

            <!-- Step 2: Base Score + Go + Shake -->
            <div class="card-stack">
              <div>
                <div class="section-heading">
                  <h2 class="step-title"><span class="step-num">2</span><span>기본 점수 · 고 · 흔들기</span></h2>
                  <span class="step-meta">점당 <strong id="inlinePointVal">100P</strong></span>
                </div>
                <div class="score-control-row">
                  <div class="stepper" role="group" aria-label="기본 점수 조절">
                    <button type="button" class="stepper-btn" id="scoreMinusBtn" aria-label="기본 점수 1 감소">${g.minus}</button>
                    <label class="score-input-wrap" for="baseScoreInput">
                      <input type="number" id="baseScoreInput" class="score-input" value="3" min="1" max="999" inputmode="numeric" aria-label="기본 점수 입력" />
                      <span class="score-unit-label">점</span>
                    </label>
                    <button type="button" class="stepper-btn" id="scorePlusBtn" aria-label="기본 점수 1 증가">${g.plus}</button>
                  </div>
                  <div class="quick-score-grid" id="quickScoreGrid" role="group" aria-label="빠른 점수 선택">
                    ${se.map(t=>`<button type="button" class="chip-btn tone-blue" data-set-score="${t}" aria-pressed="${t===3?"true":"false"}">${t}</button>`).join("")}
                  </div>
                </div>
              </div>

              <div class="sub-block">
                <div class="sub-head">
                  <span>고 횟수</span>
                  <span class="sub-tag" id="goSummaryTag">없음</span>
                </div>
                <div class="go-grid" id="goGrid" role="group" aria-label="고 횟수 선택">
                  <button type="button" class="chip-btn" data-go="0" aria-pressed="true">없음</button>
                  <button type="button" class="chip-btn" data-go="1" aria-pressed="false">1고<span class="chip-sub">+1</span></button>
                  <button type="button" class="chip-btn" data-go="2" aria-pressed="false">2고<span class="chip-sub">+2</span></button>
                  <button type="button" class="chip-btn tone-red" data-go="3" aria-pressed="false">3고<span class="chip-sub">×2</span></button>
                  <button type="button" class="chip-btn tone-red" data-go="4" aria-pressed="false">4고+<span class="chip-sub">×4~8</span></button>
                </div>
                <div class="go-extra-row" id="goExtraRow" hidden>
                  <button type="button" class="chip-btn tone-red" data-go-exact="4" aria-pressed="false">4고 (+4점 · ×4)</button>
                  <button type="button" class="chip-btn tone-red" data-go-exact="5" aria-pressed="false">5고 (+5점 · ×8)</button>
                </div>
              </div>

              <div class="sub-block">
                <div class="sub-head">
                  <span>흔들기 · 폭탄</span>
                  <span class="sub-tag" id="shakeSummaryTag">없음</span>
                </div>
                <div class="shake-grid" id="shakeGrid" role="group" aria-label="흔들기 및 폭탄 배수 선택">
                  <button type="button" class="chip-btn" data-shake="0" aria-pressed="true">없음</button>
                  <button type="button" class="chip-btn tone-blue" data-shake="1" aria-pressed="false">1회 ×2</button>
                  <button type="button" class="chip-btn tone-red" data-shake="2" aria-pressed="false">2회 ×4</button>
                </div>
              </div>
            </div>

            <div class="step-divider"></div>

            <!-- Step 3: Collapsed Accordion for Baks / Dokbak / 4P Gwang-Sell -->
            <div class="accordion-box" id="bakAccordionBox">
              <button type="button" class="accordion-trigger" id="bakAccordionTrigger" aria-expanded="false" aria-controls="bakAccordionBody">
                <span class="accordion-left">
                  <span class="step-num">3</span>
                  <span class="step-title" id="step3Title">박 · 특수 옵션</span>
                </span>
                <span class="accordion-right">
                  <span class="accordion-badge" id="bakSummaryBadge">선택 없음</span>
                  <span class="accordion-chevron">${g.chevronDown}</span>
                </span>
              </button>

              <div class="accordion-body" id="bakAccordionBody" hidden>
                <!-- 4-Player Gwang Sell -->
                <div class="gwang-panel" id="gwangSellPanel" hidden>
                  <div class="gwang-label">4인 쉬는 사람 선택</div>
                  <div class="gwang-player-row" id="restPlayerRow" role="group" aria-label="쉬는 사람 선택"></div>
                  <div id="gwangCountBlock">
                    <div class="gwang-label" style="margin-bottom:6px;">광팔기 장수 (<span id="gwangUnitLabel">1점/장</span>)</div>
                    <div class="gwang-count-row" id="gwangCountRow" role="group" aria-label="광팔기 장수 선택"></div>
                  </div>
                </div>

                <!-- Per-Loser Bak Cards -->
                <div class="loser-list" id="loserBakList"></div>

                <!-- Nagari & Bonus & Optional Memo -->
                <div class="extra-tools-row">
                  <button type="button" class="tool-btn is-amber" id="nagariBtn">
                    ${g.flame}<span>나가리 ×2</span>
                  </button>
                  <button type="button" class="tool-btn" id="openBonusBtn">
                    ${g.spark}<span>총통 · 뻑 보너스</span>
                  </button>
                </div>

                <label for="roundMemoInput" class="form-label" style="font-size:12.5px;color:var(--ink-2);">한 줄 메모 (선택)</label>
                <input type="text" id="roundMemoInput" class="memo-field" placeholder="예: 아빠 3고 역전, 설날 첫 판" maxlength="40" />
              </div>
            </div>
          </div>

          <!-- Sticky Bottom Save Bar (Mobile fixed, Desktop docked inside right column) -->
          <div class="sticky-save-bar" id="stickySaveBar">
            <div class="sticky-save-inner">
              <div class="live-preview-strip" id="livePreviewStrip" aria-live="polite" aria-atomic="true"></div>
              <button type="button" class="btn-primary-cta" id="submitRoundBtn">
                ${g.check}<span>이번 판 기록하기</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      <!-- Mandatory Non-Gambling Footer -->
      <footer class="compliance-footer">
        <p class="compliance-line">${g.shield}<span>${mt}</span></p>
        ${n}
      </footer>
    </div>

    <!-- Settings & Names Modal -->
    <div class="modal-backdrop" id="settingsModal" role="dialog" aria-modal="true" aria-labelledby="settingsModalTitle" hidden>
      <div class="modal-sheet" tabindex="-1">
        <div class="modal-head">
          <h2 class="modal-title" id="settingsModalTitle">점수 단위 · 이름 · 규칙 설정</h2>
          <button type="button" class="modal-close-btn" data-close-modal="settingsModal" aria-label="설정 창 닫기">${g.close}</button>
        </div>

        <div class="form-group">
          <span class="form-label">가족 · 모임 이름 빠른 적용</span>
          <div class="preset-row" id="presetChips">
            <button type="button" class="chip-btn" data-preset="family">명절 가족</button>
            <button type="button" class="chip-btn" data-preset="relatives">친척 모임</button>
            <button type="button" class="chip-btn" data-preset="friends">친구 모임</button>
          </div>
        </div>

        <div class="form-group">
          <span class="form-label">참가자 이름</span>
          <div class="names-grid" id="setupNamesGrid"></div>
        </div>

        <div class="form-group">
          <label class="form-label" for="setupPointValue">점당 포인트 (단위: P 고정)</label>
          <input type="number" class="form-input tabular" id="setupPointValue" min="1" max="100000" step="100" inputmode="numeric" />
          <div class="point-preset-row" id="pointPresetRow">
            <button type="button" class="chip-btn" data-pt="100">100P</button>
            <button type="button" class="chip-btn" data-pt="200">200P</button>
            <button type="button" class="chip-btn" data-pt="500">500P</button>
            <button type="button" class="chip-btn" data-pt="1000">1,000P</button>
          </div>
        </div>

        <div class="form-group">
          <span class="form-label">세부 규칙</span>
          <div id="rulesSwitchList"></div>
        </div>

        <div class="form-group">
          <span class="form-label">4인 광팔기 1장당 점수</span>
          <div class="preset-row" id="gwangUnitRow">
            <button type="button" class="chip-btn" data-gunit="1" aria-pressed="true">1점 / 장</button>
            <button type="button" class="chip-btn" data-gunit="2" aria-pressed="false">2점 / 장</button>
            <button type="button" class="chip-btn" data-gunit="3" aria-pressed="false">3점 / 장</button>
          </div>
        </div>

        <button type="button" class="btn-primary-cta" id="saveSettingsBtn">설정 저장하기</button>
      </div>
    </div>

    <!-- Bonus Modal -->
    <div class="modal-backdrop" id="bonusModal" role="dialog" aria-modal="true" aria-labelledby="bonusModalTitle" hidden>
      <div class="modal-sheet" tabindex="-1">
        <div class="modal-head">
          <h2 class="modal-title" id="bonusModalTitle">총통 · 뻑 · 따닥 보너스</h2>
          <button type="button" class="modal-close-btn" data-close-modal="bonusModal" aria-label="보너스 창 닫기">${g.close}</button>
        </div>

        <div class="form-group">
          <span class="form-label">보너스 받은 사람</span>
          <div class="winner-grid cols-3" id="bonusWinnerGrid"></div>
        </div>

        <div class="form-group">
          <span class="form-label">보너스 종류</span>
          <div class="preset-row" id="bonusReasonGrid">
            <button type="button" class="chip-btn tone-blue" data-reason="총통" data-pts="10" aria-pressed="true">총통 (10점)</button>
            <button type="button" class="chip-btn tone-blue" data-reason="첫뻑" data-pts="3" aria-pressed="false">첫뻑 (3점)</button>
            <button type="button" class="chip-btn tone-blue" data-reason="연뻑" data-pts="5" aria-pressed="false">연뻑 (5점)</button>
            <button type="button" class="chip-btn tone-blue" data-reason="따닥" data-pts="3" aria-pressed="false">따닥 (3점)</button>
            <button type="button" class="chip-btn tone-blue" data-reason="흔들기" data-pts="3" aria-pressed="false">흔들기 (3점)</button>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="bonusPointsInput">상대 1인당 적용 점수</label>
          <input type="number" class="form-input tabular" id="bonusPointsInput" value="10" min="1" max="100" inputmode="numeric" />
        </div>

        <button type="button" class="btn-primary-cta" id="submitBonusBtn">보너스 점수 반영하기</button>
      </div>
    </div>

    <!-- Confirm Dialog Modal (Toss WebView safe — no native window.confirm) -->
    <div class="modal-backdrop" id="confirmModal" role="dialog" aria-modal="true" aria-labelledby="confirmModalTitle" hidden>
      <div class="modal-sheet" tabindex="-1">
        <div class="modal-head">
          <h2 class="modal-title" id="confirmModalTitle">확인</h2>
          <button type="button" class="modal-close-btn" data-close-modal="confirmModal" aria-label="확인 창 닫기">${g.close}</button>
        </div>
        <p id="confirmModalBody" style="margin:0;font-size:14.5px;color:var(--ink-2);line-height:1.5;"></p>
        <div class="confirm-btn-row">
          <button type="button" class="btn-secondary-cta" data-close-modal="confirmModal">취소</button>
          <button type="button" class="btn-danger-cta" id="confirmModalAcceptBtn">확인</button>
        </div>
      </div>
    </div>

    <div class="toast" id="appToast" role="status" aria-live="polite" aria-atomic="true"></div>
  `}function Pt(e){const n=document.getElementById(e);if(!n)return;rt=document.activeElement,n.hidden=!1,n.querySelector(".modal-sheet")?.focus()}function tt(e){const n=document.getElementById(e);n&&(n.hidden=!0,rt&&(rt.focus(),rt=null))}function jt(e,n,t,a){kt={title:e,body:n,confirmLabel:t,onConfirm:a};const i=document.getElementById("confirmModalTitle"),s=document.getElementById("confirmModalBody"),l=document.getElementById("confirmModalAcceptBtn");i&&(i.textContent=e),s&&(s.textContent=n),l&&(l.textContent=t),Pt("confirmModal")}function ct(){const e=ie(),n=document.getElementById("panelInput"),t=document.getElementById("panelSummary"),a=document.getElementById("panelHistory"),i=document.getElementById("stickySaveBar");e?(n&&(n.hidden=!1),t&&(t.hidden=nt!=="summary"),a&&(a.hidden=nt!=="history"),i?.classList.remove("is-hidden-mobile")):(n&&(n.hidden=z!=="input"),t&&(t.hidden=z!=="summary"),a&&(a.hidden=z!=="history"),i?.classList.toggle("is-hidden-mobile",z!=="input")),document.querySelectorAll("#mobileTabList [data-tab]").forEach(s=>{s.setAttribute("aria-selected",String(s.dataset.tab===z))}),document.querySelectorAll("#desktopSubTabs [data-desktop-tab]").forEach(s=>{s.setAttribute("aria-selected",String(s.dataset.desktopTab===nt))})}function D(){U(d),pt();const e=document.getElementById("roundBadgeText");e&&(e.textContent=`${d.rounds.length+1}판째`);const n=document.getElementById("unitLabelText");n&&(n.textContent=`점당 ${f(d.pointValue)}`);const t=document.getElementById("inlinePointVal");t&&(t.textContent=f(d.pointValue));const a=document.getElementById("mobileRoundCount");a&&(a.textContent=`(${d.rounds.length})`);const i=document.getElementById("desktopRoundCount");i&&(i.textContent=`(${d.rounds.length})`);const s=document.getElementById("summaryRoundBadge");s&&(s.textContent=`${d.rounds.length}판 누적`);const l=document.getElementById("topUndoBtn"),c=document.getElementById("historyUndoBtn");l&&(l.disabled=d.rounds.length===0),c&&(c.disabled=d.rounds.length===0),document.querySelectorAll("#modeGroup [data-mode]").forEach(m=>{m.setAttribute("aria-pressed",String(Number(m.dataset.mode)===d.mode))});const o=document.getElementById("modeHintText");o&&(o.textContent=d.mode===2?"2인 맞고":d.mode===4?"4인 광팔기":"3인 고스톱");const p=document.getElementById("step3Title");p&&(p.textContent=d.mode===4?"박 · 광팔기 옵션":"박 · 특수 옵션");const r=document.getElementById("nagariBanner");if(r){const m=d.nagariMult>1&&d.rules.nagariMult;r.hidden=!m;const $=document.getElementById("nagariMultText");$&&($.textContent=`×${d.nagariMult}`)}de(),O(),T(),P(),$t(),ce(),ct()}function de(){const e=bt(d),n=new Map(e.ranked.map(l=>[l.id,l])),t=d.rounds.length>0,a=e.lastPlace?e.lastPlace.score:0,i=document.getElementById("mobileScoreboard");i&&(i.className=`scoreboard-strip cols-${d.mode}`,i.innerHTML=d.players.map(l=>{const o=n.get(l.id)?.rank??1,p=t&&o===1&&l.score>0,r=t&&l.score===a&&l.score<0;return`
          <button type="button" class="score-pill-btn ${p?"is-leader":""} ${r?"is-last":""}" data-open-settings="1" aria-label="${v(l.name)} 현재 ${f(l.score,!0)}, 이름 및 설정 변경">
            <span class="score-pill-head">
              <span class="score-pill-rank tabular">${o}위</span>
              <span class="score-pill-name">${v(l.name)}</span>
            </span>
            <span class="score-pill-val ${at(l.score)}">${f(l.score,!0)}</span>
          </button>
        `}).join(""));const s=document.getElementById("desktopScoreboardList");s&&(s.innerHTML=e.ranked.map(l=>`
          <div class="rank-row ${t&&l.rank===1&&l.score>0?"is-top":""}">
            <div class="rank-row-left">
              <span class="rank-pill">${l.rank}위</span>
              <div>
                <div class="rank-name">${v(l.name)}</div>
                <div class="rank-sub">${l.wins}승 · ${l.baks}박</div>
              </div>
            </div>
            <span class="rank-score ${at(l.score)}">${f(l.score,!0)}</span>
          </div>
        `).join(""))}function O(){const e=document.getElementById("winnerGrid");e&&(e.className=`winner-grid cols-${d.mode}`,e.innerHTML=d.players.map(s=>{const l=u.winnerId===s.id;return`
          <button type="button" class="winner-btn" data-winner="${s.id}" aria-pressed="${l}">
            ${l?g.check:""}<span>${v(s.name)}</span>
          </button>
        `}).join(""));const n=document.getElementById("baseScoreInput");n&&document.activeElement!==n&&(n.value=String(u.baseScore)),document.querySelectorAll("#quickScoreGrid [data-set-score]").forEach(s=>{s.setAttribute("aria-pressed",String(Number(s.dataset.setScore)===u.baseScore))}),document.querySelectorAll("#goGrid [data-go]").forEach(s=>{const l=Number(s.dataset.go),c=l===4?u.goCount>=4:u.goCount===l;s.setAttribute("aria-pressed",String(c))});const t=document.getElementById("goExtraRow");t&&(t.hidden=u.goCount<4,t.querySelectorAll("[data-go-exact]").forEach(s=>{s.setAttribute("aria-pressed",String(Number(s.dataset.goExact)===u.goCount))}));const a=document.getElementById("goSummaryTag");if(a){const s=Vt(u.goCount,d.rules);a.textContent=u.goCount===0?"없음":`${u.goCount}고 (+${u.goCount}점${s>1?` · ×${s}`:""})`,a.classList.toggle("is-hot",u.goCount>=3)}document.querySelectorAll("#shakeGrid [data-shake]").forEach(s=>{s.setAttribute("aria-pressed",String(Number(s.dataset.shake)===u.shakeCount))});const i=document.getElementById("shakeSummaryTag");if(i){const s=Ot(u.shakeCount,d.rules);i.textContent=u.shakeCount===0?"없음":`${u.shakeCount}회 (×${s})`,i.classList.toggle("is-hot",u.shakeCount>=2)}}function T(){const e=It(d,xt()),n=le(),t=document.getElementById("bakAccordionBox"),a=document.getElementById("bakAccordionTrigger"),i=document.getElementById("bakAccordionBody"),s=document.getElementById("bakSummaryBadge");t?.classList.toggle("has-active",n.count>0),a?.setAttribute("aria-expanded",String(Z)),i&&(i.hidden=!Z),s&&(s.textContent=n.text,s.classList.toggle("is-active",n.count>0));const l=document.getElementById("gwangSellPanel");if(l&&(l.hidden=d.mode!==4,d.mode===4)){const p=document.getElementById("restPlayerRow");p&&(p.innerHTML=d.players.filter(h=>h.id!==u.winnerId).map(h=>`<button type="button" class="chip-btn tone-blue" data-rest="${h.id}" aria-pressed="${u.restPlayerId===h.id}">${v(h.name)}</button>`).join(""));const r=document.getElementById("gwangCountBlock");r&&(r.hidden=!d.rules.gwangSell);const m=document.getElementById("gwangUnitLabel");m&&(m.textContent=`${d.rules.gwangSellPoints||1}점/장`);const $=document.getElementById("gwangCountRow");$&&($.innerHTML=[0,1,2,3,4,5].map(h=>`<button type="button" class="chip-btn tone-red" data-gcount="${h}" aria-pressed="${u.gwangSellCount===h}">${h===0?"없음":`${h}장`}</button>`).join(""))}const c=document.getElementById("loserBakList");if(c){const p=e.loserDetails.length>=2,r=[{key:"gwangbak",label:"광박",sub:d.rules.gwangbak?"×2":"OFF"},{key:"pibak",label:"피박",sub:d.rules.pibak?"×2":"OFF"},{key:"meongbak",label:"멍박",sub:d.rules.meongbak?"×2":"OFF"},{key:"gobak",label:"고박",sub:p&&d.rules.gobakDokbak?"독박":"×2"}];c.innerHTML=e.loserDetails.map(m=>{const $=u.losers[m.id];return`
          <div class="loser-card ${m.isDokbak?"is-dokbak":""} ${m.isExempt?"is-exempt":""}">
            <div class="loser-head">
              <span class="loser-ident">
                <span>${v(m.name)}</span>
                <span class="mult-badge ${m.totalMult>1?"is-boosted":""}">총 ×${m.totalMult}</span>
              </span>
              <span class="loser-delta tabular">-${f(m.finalAmount)}</span>
            </div>

            <div class="bak-grid" role="group" aria-label="${v(m.name)} 박 선택">
              ${r.map(h=>`
                  <button type="button" class="chip-btn tone-red" data-bak-loser="${m.id}" data-bak-key="${h.key}" aria-pressed="${$.baks[h.key]}">
                    <span>${h.label}</span>
                    <span class="chip-sub">${h.sub}</span>
                  </button>`).join("")}
            </div>

            ${p?`<button type="button" class="dokbak-toggle-btn" data-dokbak="${m.id}" aria-pressed="${m.isDokbak}">
                    ${m.isDokbak?g.check:""}
                    <span>독박 (단독 부담)${m.isDokbak?" 적용 중":""}</span>
                  </button>`:""}

            <div class="formula-line">${v(m.formulaText)}</div>
          </div>
        `}).join("")}const o=document.getElementById("roundMemoInput");o&&document.activeElement!==o&&(o.value=u.memo)}function P(){const e=It(d,xt()),n=document.getElementById("livePreviewStrip");if(!n)return;const t=[];t.push(`
    <span class="preview-chip">
      <span class="preview-chip-name">${v(e.winnerName)}</span>
      <span class="${at(e.winnerGain)}">${f(e.winnerGain,!0)}</span>
    </span>
  `);for(const a of e.loserDetails)t.push(`
      <span class="preview-chip">
        <span class="preview-chip-name">${v(a.name)}</span>
        <span class="${a.finalAmount>0?"val-neg":"val-zero"}">${a.finalAmount>0?`-${f(a.finalAmount)}`:"0P"}</span>
      </span>
    `);e.gwangSellInfo&&t.push(`
      <span class="preview-chip">
        <span class="preview-chip-name">${v(e.gwangSellInfo.playerName)}</span>
        <span class="val-pos">+${f(e.gwangSellInfo.amount)}</span>
      </span>
    `),n.innerHTML=t.join('<span aria-hidden="true" style="color:var(--border-strong);">·</span>')}function $t(){const e=bt(d),n=Et(d.players),t=d.rounds.length>0,a=document.getElementById("hofGrid");a&&(a.innerHTML=`
      <div class="hof-card">
        <div class="hof-label">최다 승리왕</div>
        <div class="hof-val">${e.mostWins?`${v(e.mostWins.name)} · ${e.mostWins.wins}승`:"기록 대기"}</div>
      </div>
      <div class="hof-card">
        <div class="hof-label">${e.mostBaks?"최다 박 기록":"최고 한 판"}</div>
        <div class="hof-val">${e.mostBaks?`${v(e.mostBaks.name)} · ${e.mostBaks.baks}박`:e.bestRound?`${v(e.bestRound.playerName)} ${f(e.bestRound.amount,!0)}`:"기록 대기"}</div>
      </div>
    `);const i=document.getElementById("summaryRankList");i&&(i.innerHTML=e.ranked.map(c=>`
          <div class="rank-row ${t&&c.rank===1&&c.score>0?"is-top":""}">
            <div class="rank-row-left">
              <span class="rank-pill">${c.rank}위</span>
              <div>
                <div class="rank-name">${v(c.name)}</div>
                <div class="rank-sub">${c.wins}승 · ${c.baks}박</div>
              </div>
            </div>
            <span class="rank-score ${at(c.score)}">${f(c.score,!0)}</span>
          </div>
        `).join(""));const s=document.getElementById("settlementList");s&&(n.length?s.innerHTML=n.map(c=>`
          <div class="settle-row">
            <span><strong>${v(c.fromName)}</strong> → <strong>${v(c.toName)}</strong></span>
            <span class="settle-amt">${f(c.amount)}</span>
          </div>
        `).join(""):s.innerHTML='<div class="empty-box">정리할 점수 차액이 없습니다. 첫 판을 기록해 보세요.</div>');const l=document.getElementById("receiptCanvas");l&&Tt(l,d)}function ce(){const e=document.getElementById("historyList");if(!e)return;if(!d.rounds.length){e.innerHTML='<div class="empty-box">아직 기록된 판이 없습니다.<br />점수 입력 화면에서 첫 판을 기록해 보세요.</div>';return}const n=d.rounds.length;e.innerHTML=d.rounds.map((t,a)=>{const i=n-a,s=t.type==="bonus"?`${i}회 · 보너스 (${v(t.reason??"보너스")})`:`${i}판 · ${t.baseScore??0}점${t.goCount?` + ${t.goCount}고`:""}${t.shakeCount?` · 흔들기 ×${Math.pow(2,t.shakeCount)}`:""}${t.nagariMult&&t.nagariMult>1?` · 나가리 ×${t.nagariMult}`:""}`,l=t.loserDetails.map(r=>{const m=r.tags.length?` [${r.tags.join("·")}]`:"";return`
            <div class="history-line">
              <span>${v(dt(r.id,r.name))} · ×${r.totalMult}${v(m)}</span>
              <span class="${r.finalAmount>0?"val-neg":"val-zero"}" style="font-weight:800;">${r.finalAmount>0?`-${f(r.finalAmount)}`:"0P"}</span>
            </div>
          `}).join(""),c=t.gwangSellInfo?`<div class="history-line">
            <span style="color:var(--amber);">${v(dt(t.gwangSellInfo.playerId,t.gwangSellInfo.playerName))} 광팔기 ${t.gwangSellInfo.cards}장</span>
            <span class="val-pos" style="font-weight:800;">+${f(t.gwangSellInfo.amount)}</span>
          </div>`:"",o=t.scoresAfter??{},p=d.players.map(r=>`${v(r.name)} ${f(o[r.id]??0,!0)}`).join(" · ");return`
        <article class="history-item">
          <div class="history-top">
            <div class="history-head-left">
              <span class="history-badge">${s} · ${v(t.time)}</span>
              <span class="history-winner">${v(dt(t.winnerId,t.winnerName))} <span class="${at(t.winnerGain)}">${f(t.winnerGain,!0)}</span></span>
            </div>
            <button type="button" class="history-del-btn" data-delete-round="${t.id}" aria-label="${i}판 기록 삭제">
              ${g.trash}<span>삭제</span>
            </button>
          </div>
          ${t.memo?`<div class="history-line" style="color:var(--navy);">메모: ${v(t.memo)}</div>`:""}
          ${l}
          ${c}
          <div class="history-snap">누적: ${p}</div>
        </article>
      `}).join("")}function ue(){if(u.baseScore<1&&u.goCount===0){M("기본 점수는 1점 이상 입력해 주세요.");return}const e=Yt(d,xt(),{memo:u.memo});Ct(),Z=!1,j(),D(),M(`${e.winnerName} ${f(e.winnerGain,!0)} 기록 완료`)}function pe(){if(!zt(d)){M("되돌릴 직전 판 기록이 없습니다.");return}j(),D(),M("직전 판 기록을 되돌렸습니다.")}function Dt(e){const n=d.players.map(a=>a.name),t=ut.family.names;d.mode=e,d.nagariMult=1,d.rounds=[],d.players=[];for(let a=0;a<e;a+=1)d.players.push({id:Bt[a],name:n[a]||t[a]||`참가자${a+1}`,score:0});u.winnerId=d.players[0].id,Z=!1,Ct(),j(),D(),M(`${e}인 모드로 전환했습니다.`)}function me(e){if(e!==d.mode){if(d.rounds.length>0){jt(`${e}인 모드로 전환할까요?`,"진행 중인 현재 판 기록이 초기화되고 새 모드로 시작합니다.","모드 전환",()=>Dt(e));return}Dt(e)}}function be(){if(d.rounds.length===0&&d.nagariMult===1){M("이미 새 게임 상태입니다.");return}jt("새 게임을 시작할까요?","모든 참가자 점수와 판별 기록이 0P로 초기화됩니다. 이름과 규칙은 그대로 유지됩니다.","새 게임 시작",()=>{d.rounds=[],d.nagariMult=1,Z=!1,U(d),Ct(),j(),D(),M("새 게임을 시작했습니다.")})}function Rt(){I.pointValue=d.pointValue,I.names=d.players.map(e=>e.name),I.rules={...d.rules},et(),Pt("settingsModal")}function et(){const e=document.getElementById("setupPointValue");e&&(e.value=String(I.pointValue));const n=document.getElementById("setupNamesGrid");n&&(n.innerHTML=d.players.map((a,i)=>`
        <div>
          <label class="form-label" for="setupName_${a.id}" style="font-size:12px;color:var(--ink-2);display:block;margin-bottom:4px;">참가자 ${i+1}</label>
          <input type="text" class="form-input" id="setupName_${a.id}" value="${v(I.names[i]??a.name)}" maxlength="10" />
        </div>
      `).join("")),document.querySelectorAll("#pointPresetRow [data-pt]").forEach(a=>{a.setAttribute("aria-pressed",String(Number(a.dataset.pt)===I.pointValue))});const t=document.getElementById("rulesSwitchList");t&&(t.innerHTML=ae.map(a=>{const i=I.rules[a.key];return`
        <div class="rule-row">
          <div>
            <div class="rule-title">${a.title}</div>
            <div class="rule-desc">${a.desc}</div>
          </div>
          <button type="button" class="toggle-btn" data-rule-toggle="${a.key}" aria-pressed="${i}">
            ${i?"켜짐":"꺼짐"}
          </button>
        </div>
      `}).join("")),document.querySelectorAll("#gwangUnitRow [data-gunit]").forEach(a=>{a.setAttribute("aria-pressed",String(Number(a.dataset.gunit)===I.rules.gwangSellPoints))})}function fe(){const e=document.getElementById("setupPointValue"),n=Math.max(1,Math.min(1e5,Math.floor(Number(e?.value)||100)));d.pointValue=n,d.players.forEach((t,a)=>{const s=(document.getElementById(`setupName_${t.id}`)?.value??"").trim().slice(0,10);t.name=s||`참가자${a+1}`}),d.rules={...I.rules},j(),tt("settingsModal"),D(),M("설정을 저장했습니다.")}function ge(){F.winnerId=u.winnerId,Wt(),Pt("bonusModal")}function Wt(){const e=document.getElementById("bonusWinnerGrid");e&&(e.className=`winner-grid cols-${d.mode}`,e.innerHTML=d.players.map(t=>`<button type="button" class="winner-btn" data-bonus-winner="${t.id}" aria-pressed="${F.winnerId===t.id}">${v(t.name)}</button>`).join(""));const n=document.getElementById("bonusPointsInput");n&&(n.value=String(F.pointsPerOpponent))}function he(){const e=document.getElementById("bonusPointsInput"),n=Math.max(1,Math.min(100,Math.floor(Number(e?.value)||3)));F.pointsPerOpponent=n;const t=Kt(d,{winnerId:F.winnerId,restPlayerId:u.restPlayerId,reason:F.reason,pointsPerOpponent:n});d.rounds.unshift({id:Date.now()+Math.floor(Math.random()*1e3),type:"bonus",time:new Date().toLocaleTimeString("ko-KR",{hour:"2-digit",minute:"2-digit"}),winnerId:t.winnerId,winnerName:t.winnerName,reason:t.reason,pointsPerOpponent:t.pointsPerOpponent,winnerGain:t.winnerGain,loserDetails:t.loserDetails,deltas:{...t.deltas}}),U(d),j(),tt("bonusModal"),D(),M(`${t.winnerName} ${t.reason} ${f(t.winnerGain,!0)} 반영`)}async function Gt(e,n){try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(e),M(n);return}}catch{}try{const t=document.createElement("textarea");t.value=e,t.setAttribute("readonly","true"),t.style.position="fixed",t.style.top="-9999px",document.body.appendChild(t),t.select(),document.execCommand("copy"),document.body.removeChild(t),M(n)}catch{M("복사에 실패했습니다. 다시 시도해 주세요.")}}function wt(){const e=bt(d),n=Et(d.players),t=[`[명절 고스톱 점수판 결산] 총 ${d.rounds.length}판 · 점당 ${f(d.pointValue)}`];for(const a of e.ranked)t.push(`${a.rank}위 ${a.name}: ${f(a.score,!0)} (${a.wins}승 · ${a.baks}박)`);if(n.length){t.push("--- 점수 차액 최소 정리 ---");for(const a of n)t.push(`- ${a.fromName} -> ${a.toName}: ${f(a.amount)}`)}return t.push(mt),t.join(`
`)}function St(){const e=document.getElementById("receiptCanvas");if(!e)return;Tt(e,d);const n=document.createElement("a"),t=new Date().toISOString().slice(0,10);n.download=`gostop-receipt-${t}.png`,n.href=e.toDataURL("image/png"),document.body.appendChild(n),n.click(),document.body.removeChild(n),M("결산 영수증 PNG(1080×1350)를 저장했습니다.")}function ye(){const e=document.getElementById("receiptCanvas");e&&(Tt(e,d),e.toBlob(n=>{if(!n){St();return}const t=new File([n],"gostop-receipt.png",{type:"image/png"});navigator.canShare&&navigator.canShare({files:[t]})?navigator.share({title:"명절 고스톱 결산 영수증",text:wt(),files:[t]}).catch(()=>{}):navigator.share?navigator.share({title:"명절 고스톱 결산 영수증",text:wt()}).catch(()=>{}):St()},"image/png"))}function ve(){const e=document.getElementById("app");if(!e)return;e.addEventListener("click",i=>{const s=i.target?.closest("button");if(!s)return;const l=s.dataset.closeModal;if(l){tt(l);return}if(s.dataset.openSettings==="1"){Rt();return}if(s.dataset.mode){const c=Number(s.dataset.mode);(c===2||c===3||c===4)&&me(c);return}if(s.dataset.tab){z=s.dataset.tab,ct(),z==="summary"&&$t();return}if(s.dataset.desktopTab){nt=s.dataset.desktopTab,ct(),nt==="summary"&&$t();return}if(s.dataset.winner){u.winnerId=s.dataset.winner,pt(),O(),T(),P();return}if(s.dataset.setScore){u.baseScore=Number(s.dataset.setScore),O(),T(),P();return}if(s.dataset.go!==void 0){const c=Number(s.dataset.go);u.goCount=c===4&&u.goCount===5?4:c,O(),T(),P();return}if(s.dataset.goExact!==void 0){u.goCount=Number(s.dataset.goExact),O(),T(),P();return}if(s.dataset.shake!==void 0){u.shakeCount=Number(s.dataset.shake),O(),T(),P();return}if(s.dataset.rest){u.restPlayerId=s.dataset.rest,pt(),T(),P();return}if(s.dataset.gcount!==void 0){u.gwangSellCount=Number(s.dataset.gcount),T(),P();return}if(s.dataset.bakLoser&&s.dataset.bakKey){const c=s.dataset.bakLoser,o=s.dataset.bakKey,p=u.losers[c];p&&(p.baks[o]=!p.baks[o],o==="gobak"&&p.baks.gobak&&d.rules.gobakDokbak&&Object.keys(u.losers).forEach(r=>{r!==c&&(u.losers[r].baks.gobak=!1,u.losers[r].dokbak=!1)}),T(),P());return}if(s.dataset.dokbak){const c=s.dataset.dokbak,o=u.losers[c];if(o){const p=!(o.dokbak||o.baks.gobak&&d.rules.gobakDokbak);Object.keys(u.losers).forEach(r=>{u.losers[r].dokbak=r===c?p:!1,!p&&r===c&&d.rules.gobakDokbak&&(u.losers[r].baks.gobak=!1)}),T(),P()}return}if(s.dataset.deleteRound){const c=Number(s.dataset.deleteRound);Zt(d,c)&&(j(),D(),M("선택한 기록을 삭제하고 점수를 다시 계산했습니다."));return}if(s.dataset.preset){const c=s.dataset.preset,o=ut[c];o&&(I.names=d.players.map((p,r)=>o.names[r]??`참가자${r+1}`),et());return}if(s.dataset.pt){I.pointValue=Number(s.dataset.pt),et();return}if(s.dataset.ruleToggle){const c=s.dataset.ruleToggle;I.rules[c]=!I.rules[c],et();return}if(s.dataset.gunit){I.rules.gwangSellPoints=Number(s.dataset.gunit),et();return}if(s.dataset.bonusWinner){F.winnerId=s.dataset.bonusWinner,Wt();return}if(s.dataset.reason){F.reason=s.dataset.reason,F.pointsPerOpponent=Number(s.dataset.pts||3),document.querySelectorAll("#bonusReasonGrid [data-reason]").forEach(o=>o.setAttribute("aria-pressed",String(o===s)));const c=document.getElementById("bonusPointsInput");c&&(c.value=String(F.pointsPerOpponent));return}switch(s.id){case"topUndoBtn":case"historyUndoBtn":pe();break;case"topNewGameBtn":be();break;case"openSettingsBtn":case"desktopEditNamesBtn":Rt();break;case"scoreMinusBtn":u.baseScore=Math.max(1,u.baseScore-1),O(),T(),P();break;case"scorePlusBtn":u.baseScore=Math.min(999,u.baseScore+1),O(),T(),P();break;case"bakAccordionTrigger":Z=!Z,T();break;case"nagariBtn":d.rules.nagariMult?(d.nagariMult=Math.min(32,d.nagariMult*2),j(),D(),M(`나가리 반영 · 다음 판 ×${d.nagariMult} 적용`)):M("설정에서 나가리 2배 규칙이 꺼져 있습니다.");break;case"clearNagariBtn":d.nagariMult=1,j(),D(),M("나가리 배수를 해제했습니다.");break;case"openBonusBtn":ge();break;case"submitRoundBtn":ue();break;case"saveSettingsBtn":fe();break;case"submitBonusBtn":he();break;case"downloadReceiptBtn":St();break;case"copySummaryBtn":Gt(wt(),"결산 요약을 복사했습니다.");break;case"shareReceiptBtn":ye();break;case"copyHistoryBtn":{const c=[`[명절 고스톱 점수판 기록] 총 ${d.rounds.length}판`];[...d.rounds].reverse().forEach((o,p)=>{const r=p+1,m=dt(o.winnerId,o.winnerName),$=o.type==="bonus"?`${r}회 [${o.reason}] ${m} ${f(o.winnerGain,!0)}`:`${r}판 (${o.baseScore}점${o.goCount?`+${o.goCount}고`:""}) ${m} ${f(o.winnerGain,!0)}`;c.push(`- ${$}${o.memo?` # ${o.memo}`:""}`)}),c.push(mt),Gt(c.join(`
`),"판별 기록을 복사했습니다.");break}case"confirmModalAcceptBtn":{const c=kt?.onConfirm;kt=null,tt("confirmModal"),c?.();break}}}),["settingsModal","bonusModal","confirmModal"].forEach(i=>{const s=document.getElementById(i);s?.addEventListener("click",l=>{l.target===s&&tt(i)})}),document.addEventListener("keydown",i=>{i.key==="Escape"&&["confirmModal","bonusModal","settingsModal"].forEach(s=>{const l=document.getElementById(s);l&&!l.hidden&&tt(s)})});const n=document.getElementById("baseScoreInput");n?.addEventListener("input",()=>{const i=Number(n.value);u.baseScore=Number.isFinite(i)?Math.max(0,Math.min(999,Math.floor(i))):0,O(),T(),P()});const t=document.getElementById("roundMemoInput");t?.addEventListener("input",()=>{u.memo=t.value});const a=document.getElementById("setupPointValue");a?.addEventListener("input",()=>{const i=Number(a.value);Number.isFinite(i)&&i>=1&&(I.pointValue=Math.floor(i))}),window.addEventListener("resize",()=>{ct()})}re();ve();D();
