(function(){const n=document.createElement("link").relList;if(n&&n.supports&&n.supports("modulepreload"))return;for(const l of document.querySelectorAll('link[rel="modulepreload"]'))a(l);new MutationObserver(l=>{for(const i of l)if(i.type==="childList")for(const s of i.addedNodes)s.tagName==="LINK"&&s.rel==="modulepreload"&&a(s)}).observe(document,{childList:!0,subtree:!0});function t(l){const i={};return l.integrity&&(i.integrity=l.integrity),l.referrerPolicy&&(i.referrerPolicy=l.referrerPolicy),l.crossOrigin==="use-credentials"?i.credentials="include":l.crossOrigin==="anonymous"?i.credentials="omit":i.credentials="same-origin",i}function a(l){if(l.ep)return;l.ep=!0;const i=t(l);fetch(l.href,i)}})();const Ot="gostop_score_v2_state",gt="명절 가족 친선 게임용 점수 계산기입니다. 실제 금전 거래나 사행성 기능은 없습니다.",Ct={go3Mult:!0,gwangbak:!0,pibak:!0,meongbak:!0,shakeMult:!0,gobakDokbak:!0,nagariMult:!0,gwangSell:!0,gwangSellPoints:1},ot={family:{label:"명절 가족",names:["아빠","엄마","나","동생"]},relatives:{label:"친척 모임",names:["큰아빠","고모","삼촌","사촌"]},friends:{label:"친구 모임",names:["민수","지영","현우","수진"]}},xt=["P1","P2","P3","P4"];function zt(e,n="family"){const t=e===2||e===3||e===4?e:3,a=ot[n]??ot.family,l=[];for(let i=0;i<t;i+=1)l.push({id:xt[i],name:a.names[i]||`참가자${i+1}`,score:0});return l}function $t(e){const n=e?.mode===2||e?.mode===3||e?.mode===4?e.mode:3,t=e?.preset??"family",a=Number(e?.pointValue),l=Number.isFinite(a)&&a>=1?Math.floor(a):100;return{version:2,mode:n,pointValue:l,nagariMult:1,rules:{...Ct,...e?.rules??{}},players:zt(n,t),rounds:[]}}function h(e,n=!1){const t=Math.round(Number(e)||0),a=Math.abs(t).toLocaleString("ko-KR");return t<0?`-${a}P`:n&&t>0?`+${a}P`:`${a}P`}function jt(e,n){const t=Math.max(0,Math.min(5,Math.floor(Number(e)||0)));return(n?.go3Mult??!0)&&t>=3?Math.pow(2,t-2):1}function Wt(e,n){const t=Math.max(0,Math.min(2,Math.floor(Number(e)||0)));return n?.shakeMult??!0?Math.pow(2,t):1}function Tt(e,n){const t={...Ct,...e.rules??{}},a=e.players,l=Number(e.pointValue),i=Number.isFinite(l)&&l>=0?Math.floor(l):100,s=Number(n.baseScore),p=Number.isFinite(s)?Math.max(0,Math.min(999,Math.floor(s))):0,o=Math.max(0,Math.min(5,Math.floor(Number(n.goCount)||0))),c=Math.max(0,Math.min(2,Math.floor(Number(n.shakeCount)||0))),d=a.find(k=>k.id===n.winnerId)??a[0];let m=null;e.mode===4&&a.length===4&&(m=a.find(k=>k.id===n.restPlayerId&&k.id!==d.id)??a.find(k=>k.id!==d.id)??null);const y=a.filter(k=>!(k.id===d.id||m&&k.id===m.id)),g=p===0&&o===0?0:p+o,S=jt(o,t),U=Wt(c,t),T=t.nagariMult?Math.max(1,Math.floor(Number(e.nagariMult)||1)):1,J=S*U*T,vt=n.losers??{},N={};let W=null;for(const k of y){const b=vt[k.id]??{},C={gwangbak:!!b.baks?.gwangbak,pibak:!!b.baks?.pibak,meongbak:!!b.baks?.meongbak,gobak:!!b.baks?.gobak},E=Math.max(1,Math.min(16,Math.floor(Number(b.extraMult)||1)));let L=1;const et=[],F=[],Kt=o>0?`기본 ${p}점 + ${o}고(+${o})`:`기본 ${p}점`;F.push(Kt),S>1&&F.push(`${o}고(${S}배)`),U>1&&F.push(`${c===1?"흔들기":"흔들기·폭탄 2회"}(${U}배)`),T>1&&F.push(`나가리(${T}배)`),C.gwangbak&&t.gwangbak&&(L*=2,et.push("광박"),F.push("광박(2배)")),C.pibak&&t.pibak&&(L*=2,et.push("피박"),F.push("피박(2배)")),C.meongbak&&t.meongbak&&(L*=2,et.push("멍박"),F.push("멍박(2배)"));let Ft=!1;C.gobak&&(et.push("고박"),y.length>=2&&t.gobakDokbak?Ft=!0:(L*=2,F.push("고박(2배)"))),E>1&&(L*=E,et.push(`추가×${E}`),F.push(`추가(${E}배)`));const Dt=J*L,lt=g*Dt,rt=lt*i;(b.dokbak||Ft)&&y.length>=2&&!W&&(W=k.id);const Rt=F[0],Gt=F.slice(1),Yt=Gt.length?`${Rt} × ${Gt.join(" × ")} = ${lt}점 → ${h(rt)}`:`${Rt} = ${lt}점 → ${h(rt)}`;N[k.id]={id:k.id,name:k.name,baks:C,tags:et,bakMult:L,totalMult:Dt,points:lt,rawAmount:rt,finalAmount:rt,isDokbak:!1,isExempt:!1,formulaText:Yt}}if(W&&y.length>=2){let k=0;for(const b of y)k+=N[b.id].rawAmount;for(const b of y)b.id===W?(N[b.id].finalAmount=k,N[b.id].isDokbak=!0,N[b.id].tags.includes("독박")||N[b.id].tags.push("독박"),N[b.id].formulaText+=` (독박 합산 → ${h(k)})`):(N[b.id].finalAmount=0,N[b.id].isExempt=!0,N[b.id].formulaText=`독박 면제 → ${h(0)}`)}const H={P1:0,P2:0,P3:0,P4:0};let K=0;const kt=y.map(k=>{const b=N[k.id];return H[k.id]=b.finalAmount===0?0:-b.finalAmount,K+=b.finalAmount,b});H[d.id]=K;const V=e.mode===4&&m&&t.gwangSell?Math.max(0,Math.min(8,Math.floor(Number(n.gwangSellCount)||0))):0,A=Math.max(1,Math.min(10,Math.floor(Number(t.gwangSellPoints)||1))),q=V*A*i;let Y=null;m&&q>0&&(H[d.id]-=q,H[m.id]+=q,Y={playerId:m.id,playerName:m.name,cards:V,pointsPerCard:A,amount:q,summaryText:`${m.name} 광팔기 ${V}장(×${A}점) → +${h(q)}`});const tt={};for(const k of a)tt[k.id]=H[k.id]??0;return{winnerId:d.id,winnerName:d.name,restPlayerId:m?m.id:null,restPlayerName:m?m.name:null,baseScore:p,goCount:o,shakeCount:c,goMult:S,shakeMult:U,nagariMult:T,commonMult:J,effectiveBasePoints:g,dokbakId:W,loserDetails:kt,gwangSellInfo:Y,grossWinnerGain:K,winnerGain:tt[d.id],deltas:tt}}function Qt(e,n){const t=e.players,a=Math.max(0,Math.floor(Number(e.pointValue)||100)),l=t.find(g=>g.id===n.winnerId)??t[0],i=e.mode===4?n.restPlayerId??null:null,s=t.filter(g=>g.id!==l.id&&g.id!==i),p=Number(n.pointsPerOpponent),o=Number.isFinite(p)?Math.max(0,Math.floor(p)):3,c=o*a,d=c*s.length,m={};for(const g of t)m[g.id]=0;m[l.id]=d;for(const g of s)m[g.id]=-c;const y=String(n.reason||"보너스").trim()||"보너스";return{winnerId:l.id,winnerName:l.name,reason:y,pointsPerOpponent:o,amountPerOpponent:c,winnerGain:d,loserDetails:s.map(g=>({id:g.id,name:g.name,tags:[y],totalMult:1,points:o,finalAmount:c})),deltas:m}}function _(e){const n={};for(const a of e.players)n[a.id]=0;const t=[...e.rounds].reverse();for(const a of t){for(const l of e.players)n[l.id]+=Number(a.deltas?.[l.id]??0);a.scoresAfter={...n}}for(const a of e.players)a.score=n[a.id];return e}function Zt(e,n,t){const a=Tt(e,n),l={id:t?.id??Date.now()+Math.floor(Math.random()*1e3),type:"round",time:t?.time??new Date().toLocaleTimeString("ko-KR",{hour:"2-digit",minute:"2-digit"}),winnerId:a.winnerId,winnerName:a.winnerName,baseScore:a.baseScore,goCount:a.goCount,shakeCount:a.shakeCount,nagariMult:a.nagariMult,pointValue:e.pointValue,memo:(t?.memo??"").trim(),winnerGain:a.winnerGain,gwangSellInfo:a.gwangSellInfo,loserDetails:a.loserDetails.map(i=>({id:i.id,name:i.name,tags:[...i.tags],totalMult:i.totalMult,points:i.points,finalAmount:i.finalAmount,isDokbak:i.isDokbak,isExempt:i.isExempt})),deltas:{...a.deltas}};return e.rounds.unshift(l),e.nagariMult=1,_(e),l}function Xt(e){if(!e.rounds.length)return _(e),null;const n=e.rounds.shift()??null;return _(e),n}function Jt(e,n){const t=e.rounds.findIndex(a=>a.id===n);return t===-1?!1:(e.rounds.splice(t,1),_(e),!0)}function Nt(e){const n=[],t=[];for(const s of e){const p=Math.round(Number(s.score)||0);p<0?n.push({id:s.id,name:s.name,owe:-p}):p>0&&t.push({id:s.id,name:s.name,get:p})}n.sort((s,p)=>p.owe-s.owe||s.id.localeCompare(p.id)),t.sort((s,p)=>p.get-s.get||s.id.localeCompare(p.id));const a=[];let l=0,i=0;for(;l<n.length&&i<t.length;){const s=Math.min(n[l].owe,t[i].get);s>0&&a.push({fromId:n[l].id,fromName:n[l].name,toId:t[i].id,toName:t[i].name,amount:s}),n[l].owe-=s,t[i].get-=s,n[l].owe===0&&(l+=1),t[i].get===0&&(i+=1)}return a}function ht(e){const n=e.players,t={},a={};let l=null;for(const o of n)t[o.id]=0,a[o.id]=0;for(const o of e.rounds){if((o.type==="round"||o.type==="bonus")&&(t[o.winnerId]!==void 0&&(t[o.winnerId]+=1),!l||(Number(o.winnerGain)||0)>l.amount)){const c=n.find(d=>d.id===o.winnerId);l={playerId:o.winnerId,playerName:c?c.name:o.winnerName,amount:Number(o.winnerGain)||0,points:o.baseScore??o.pointsPerOpponent??0,type:o.type}}if(o.type==="round"&&Array.isArray(o.loserDetails))for(const c of o.loserDetails){if(a[c.id]===void 0)continue;const d=(c.tags??[]).filter(m=>m==="광박"||m==="피박"||m==="멍박"||m==="고박").length;a[c.id]+=d}}const i=n.map(o=>({id:o.id,name:o.name,score:Math.round(Number(o.score)||0),wins:t[o.id]??0,baks:a[o.id]??0,rank:1})).sort((o,c)=>c.score-o.score||c.wins-o.wins||o.id.localeCompare(c.id));i.forEach((o,c)=>{c>0&&o.score===i[c-1].score?o.rank=i[c-1].rank:o.rank=c+1});let s=null,p=null;for(const o of i)o.wins>0&&(!s||o.wins>s.wins)&&(s={playerId:o.id,name:o.name,wins:o.wins}),o.baks>0&&(!p||o.baks>p.baks)&&(p={playerId:o.id,name:o.name,baks:o.baks});return{ranked:i,leader:i[0]??null,lastPlace:i.length>1?i[i.length-1]:null,mostWins:s,mostBaks:p,bestRound:l}}function te(e){if(!e||typeof e!="object")return null;const n=e,t=Number(n.mode);if(t!==2&&t!==3&&t!==4||!Array.isArray(n.players)||n.players.length!==t)return null;const a=n.players.map((s,p)=>{const c=String((s&&typeof s=="object"?s:{}).name??`참가자${p+1}`).trim().slice(0,12);return{id:xt[p],name:c||`참가자${p+1}`,score:0}}),l=n.rules&&typeof n.rules=="object"?n.rules:{},i={version:2,mode:t,pointValue:Math.max(1,Math.min(1e5,Math.floor(Number(n.pointValue)||100))),nagariMult:Math.max(1,Math.min(32,Math.floor(Number(n.nagariMult)||1))),rules:{...Ct,...l},players:a,rounds:Array.isArray(n.rounds)?n.rounds.slice(0,500):[]};return _(i),i}function w(e,n=18){return`<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${e}</svg>`}const f={undo:w('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',18),reset:w('<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',17),sliders:w('<line x1="4" x2="20" y1="7" y2="7"/><circle cx="9" cy="7" r="2.2" fill="currentColor" stroke="none"/><line x1="4" x2="20" y1="17" y2="17"/><circle cx="15" cy="17" r="2.2" fill="currentColor" stroke="none"/>',17),edit:w('<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/>',15),plus:w('<path d="M12 5v14"/><path d="M5 12h14"/>',20),minus:w('<path d="M5 12h14"/>',20),check:w('<path d="M20 6 9 17l-5-5"/>',16),chevronDown:w('<path d="m6 9 6 6 6-6"/>',18),close:w('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',18),trophy:w('<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',17),calculator:w('<rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="8" x2="8.01" y1="10" y2="10"/><line x1="12" x2="12.01" y1="10" y2="10"/><line x1="16" x2="16.01" y1="10" y2="10"/><line x1="8" x2="8.01" y1="14" y2="14"/><line x1="12" x2="12.01" y1="14" y2="14"/><line x1="16" x2="16.01" y1="14" y2="14"/><line x1="8" x2="16" y1="18" y2="18"/>',17),receipt:w('<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M8 7h8"/><path d="M8 11h8"/><path d="M8 15h5"/>',17),history:w('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>',17),flame:w('<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5Z"/>',16),spark:w('<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z"/>',16),download:w('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',17),copy:w('<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',17),share:w('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>',17),trash:w('<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',16),layers:w('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',16),shield:w('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',15)},dt=1080,ct=1350,$='"Pretendard", "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif';function O(e,n,t,a,l,i){const s=Math.min(i,a/2,l/2);e.beginPath(),e.moveTo(n+s,t),e.lineTo(n+a-s,t),e.quadraticCurveTo(n+a,t,n+a,t+s),e.lineTo(n+a,t+l-s),e.quadraticCurveTo(n+a,t+l,n+a-s,t+l),e.lineTo(n+s,t+l),e.quadraticCurveTo(n,t+l,n,t+l-s),e.lineTo(n,t+s),e.quadraticCurveTo(n,t,n+s,t),e.closePath()}function ee(e,n,t,a,l){const p=Math.floor(a/24),o=a/p;e.save(),e.shadowColor="rgba(25, 31, 40, 0.14)",e.shadowBlur=32,e.shadowOffsetX=0,e.shadowOffsetY=14,e.beginPath(),e.moveTo(n,t+11);for(let c=0;c<p;c+=1){const d=n+c*o;e.lineTo(d+o/2,t),e.lineTo(d+o,t+11)}e.lineTo(n+a,t+l-11);for(let c=p-1;c>=0;c-=1){const d=n+c*o;e.lineTo(d+o/2,t+l),e.lineTo(d,t+l-11)}e.closePath(),e.fillStyle="#FFFFFF",e.fill(),e.restore(),e.save(),e.strokeStyle="#E5E8EB",e.lineWidth=2,e.stroke(),e.restore()}function wt(e,n,t,a){e.save(),e.setLineDash([8,7]),e.strokeStyle="#D1D6DB",e.lineWidth=2,e.beginPath(),e.moveTo(n,t),e.lineTo(a,t),e.stroke(),e.restore()}function ne(e,n,t,a){e.save(),e.fillStyle=a,e.beginPath(),e.moveTo(n-12,t+8),e.lineTo(n-14,t-6),e.lineTo(n-5,t+1),e.lineTo(n,t-9),e.lineTo(n+5,t+1),e.lineTo(n+14,t-6),e.lineTo(n+12,t+8),e.closePath(),e.fill(),e.restore()}function ae(e,n,t,a,l,i){let s=2166136261;for(let d=0;d<i.length;d+=1)s^=i.charCodeAt(d),s=Math.imul(s,16777619);const p=54;let o=n;const c=a/118;e.save(),e.fillStyle="#191F28";for(let d=0;d<p;d+=1){s=Math.imul(s^d*37,16777619);const m=Math.abs(s)%3===0?2.4:1.2,y=Math.abs(s>>4)%2===0?1.1:1.8;if(o+m*c>n+a)break;e.fillRect(o,t,Math.max(2,m*c),l),o+=(m+y)*c}e.restore()}function se(e){const n=e??new Date,t=n.getFullYear(),a=String(n.getMonth()+1).padStart(2,"0"),l=String(n.getDate()).padStart(2,"0");return`${t}.${a}.${l} (${["일","월","화","수","목","금","토"][n.getDay()]})`}function oe(e){return e===2?"2인 맞고":e===4?"4인 광팔기":"3인 고스톱"}function z(e,n,t){let a=String(n||"");if(e.measureText(a).width<=t)return a;for(;a.length>1&&e.measureText(`${a}…`).width>t;)a=a.slice(0,-1);return`${a}…`}function Pt(e,n){e.width=dt,e.height=ct;const t=e.getContext("2d");if(!t)return e;const a=t.createLinearGradient(0,0,dt,ct);a.addColorStop(0,"#191F28"),a.addColorStop(.55,"#1F2D42"),a.addColorStop(1,"#141B26"),t.fillStyle=a,t.fillRect(0,0,dt,ct),t.save(),t.fillStyle="rgba(49, 130, 246, 0.12)",t.beginPath(),t.arc(960,120,210,0,Math.PI*2),t.fill(),t.fillStyle="rgba(200, 30, 43, 0.10)",t.beginPath(),t.arc(110,1230,210,0,Math.PI*2),t.fill(),t.restore();const l=64,i=42,s=dt-128,p=ct-84;ee(t,l,i,s,p);const o=l+54,c=s-108;let d=i+52;O(t,o,d,274,42,21),t.fillStyle="#EBF3FE",t.fill(),t.fillStyle="#1B64DA",t.font=`800 20px ${$}`,t.textAlign="center",t.textBaseline="middle",t.fillText("명절 고스톱 점수판",o+137,d+21);const m=oe(n.mode);O(t,o+c-186,d,186,42,21),t.fillStyle="#FFF1F2",t.fill(),t.strokeStyle="#FECDD3",t.lineWidth=2,t.stroke(),t.fillStyle="#C81E2B",t.font=`800 20px ${$}`,t.fillText(m,o+c-93,d+21),d+=68,t.textAlign="left",t.textBaseline="alphabetic",t.fillStyle="#191F28",t.font=`900 46px ${$}`,t.fillText("명절 가족 결산 영수증",o,d+34),d+=58,t.fillStyle="#4E5968",t.font=`600 22px ${$}`;const y=`1점 기준 ${h(n.pointValue)}`,g=`총 ${n.rounds.length}판 진행`;t.fillText(`${se(new Date)}   ·   ${g}   ·   ${y}`,o,d+18),d+=40,wt(t,o,d,o+c),d+=28;const S=ht(n),U=Nt(n.players),T=S.leader;O(t,o,d,c,146,22);const J=t.createLinearGradient(o,d,o+c,d+146);J.addColorStop(0,"#F0F6FF"),J.addColorStop(1,"#E3EEFF"),t.fillStyle=J,t.fill(),t.strokeStyle="#BFD7FF",t.lineWidth=2,t.stroke(),ne(t,o+44,d+39,"#1B64DA"),t.fillStyle="#1B64DA",t.font=`800 22px ${$}`,t.textAlign="left",t.fillText("오늘의 1위 (최고 득점)",o+66,d+46);const vt=T?z(t,T.name,360):"-",N=T?h(T.score,!0):h(0);t.fillStyle="#191F28",t.font=`900 46px ${$}`,t.fillText(vt,o+30,d+110),t.textAlign="right",t.fillStyle=T&&T.score>0?"#047857":"#191F28",t.font=`900 46px ${$}`,t.fillText(N,o+c-30,d+98),t.fillStyle="#4E5968",t.font=`700 20px ${$}`,t.fillText(T?`승리 ${T.wins}회`:"기록 대기",o+c-30,d+130),d+=168;const W=20,H=(c-W)/2,K=110;O(t,o,d,H,K,18),t.fillStyle="#F7F9FC",t.fill(),t.strokeStyle="#E5E8EB",t.lineWidth=2,t.stroke(),t.textAlign="left",t.fillStyle="#4E5968",t.font=`800 20px ${$}`,t.fillText("최다 승리왕",o+24,d+38),t.fillStyle="#191F28",t.font=`900 30px ${$}`;const kt=S.mostWins?`${z(t,S.mostWins.name,190)} · ${S.mostWins.wins}승`:"기록 대기";t.fillText(kt,o+24,d+84);const V=o+H+W;if(O(t,V,d,H,K,18),t.fillStyle="#FFF5F5",t.fill(),t.strokeStyle="#FECDD3",t.lineWidth=2,t.stroke(),t.fillStyle="#C81E2B",t.font=`800 20px ${$}`,S.mostBaks)t.fillText("최다 박 기록",V+24,d+38),t.fillStyle="#191F28",t.font=`900 30px ${$}`,t.fillText(`${z(t,S.mostBaks.name,190)} · ${S.mostBaks.baks}박`,V+24,d+84);else{t.fillText("최고 단일 득점",V+24,d+38),t.fillStyle="#191F28",t.font=`900 28px ${$}`;const b=S.bestRound?`${z(t,S.bestRound.playerName,140)} ${h(S.bestRound.amount,!0)}`:"기록 대기";t.fillText(b,V+24,d+84)}d+=K+32,t.textAlign="left",t.fillStyle="#191F28",t.font=`900 26px ${$}`,t.fillText("가족 최종 순위",o,d),d+=18;const A=S.ranked.length>=4?62:72;S.ranked.forEach((b,C)=>{const E=d+C*(A+10);O(t,o,E,c,A,14),t.fillStyle=C===0?"#F0F6FF":"#F7F9FC",t.fill(),t.strokeStyle=C===0?"#BFD7FF":"#E5E8EB",t.lineWidth=1.5,t.stroke(),O(t,o+18,E+(A-36)/2,64,36,10),t.fillStyle=b.rank===1?"#1B64DA":"#191F28",t.fill(),t.fillStyle="#FFFFFF",t.font=`800 19px ${$}`,t.textAlign="center",t.textBaseline="middle",t.fillText(`${b.rank}위`,o+50,E+A/2),t.textAlign="left",t.fillStyle="#191F28",t.font=`800 26px ${$}`,t.fillText(z(t,b.name,260),o+102,E+A/2),t.fillStyle="#4E5968",t.font=`600 20px ${$}`,t.fillText(`${b.wins}승 · ${b.baks}박`,o+390,E+A/2),t.textAlign="right",t.fillStyle=b.score>0?"#047857":b.score<0?"#C81E2B":"#4E5968",t.font=`900 30px ${$}`,t.fillText(h(b.score,!0),o+c-24,E+A/2),t.textBaseline="alphabetic"}),d+=S.ranked.length*(A+10)+18,wt(t,o,d,o+c),d+=36,t.textAlign="left",t.fillStyle="#191F28",t.font=`900 25px ${$}`,t.fillText("점수 차액 최소 정리",o,d),t.textAlign="right",t.fillStyle="#4E5968",t.font=`600 18px ${$}`,t.fillText("단위: P (포인트)",o+c,d),d+=18;const q=Math.min(3,U.length);if(q===0)O(t,o,d,c,60,14),t.fillStyle="#F7F9FC",t.fill(),t.textAlign="center",t.textBaseline="middle",t.fillStyle="#4E5968",t.font=`700 21px ${$}`,t.fillText("모든 참가자의 점수가 0P로 균형을 이루고 있습니다.",o+c/2,d+30),t.textBaseline="alphabetic";else{const b=q===3?54:62;for(let C=0;C<q;C+=1){const E=U[C],L=d+C*(b+8);O(t,o,L,c,b,14),t.fillStyle="#ECFDF5",t.fill(),t.strokeStyle="#A7F3D0",t.lineWidth=1.5,t.stroke(),t.textAlign="left",t.textBaseline="middle",t.fillStyle="#191F28",t.font=`800 23px ${$}`,t.fillText(`${z(t,E.fromName,200)}  →  ${z(t,E.toName,200)}`,o+24,L+b/2),t.textAlign="right",t.fillStyle="#047857",t.font=`900 26px ${$}`,t.fillText(h(E.amount),o+c-24,L+b/2),t.textBaseline="alphabetic"}}const Y=i+p-160;wt(t,o,Y,o+c);const tt=440,k=l+(s-tt)/2;return ae(t,k,Y+20,tt,50,`GOSTOP-V2-${n.mode}-${n.rounds.length}-${n.pointValue}`),t.textAlign="center",t.fillStyle="#191F28",t.font=`800 21px ${$}`,t.fillText("불편해서만듦 · 명절 고스톱 점수판",l+s/2,Y+98),t.fillStyle="#4E5968",t.font=`600 17px ${$}`,t.fillText(gt,l+s/2,Y+128),e}const ie=[{key:"go3Mult",title:"3고 이상 배수",desc:"3고 ×2 · 4고 ×4 · 5고 ×8 자동 계산"},{key:"gwangbak",title:"광박 2배",desc:"승자 3광 이상·패자 무광 시 ×2"},{key:"pibak",title:"피박 2배",desc:"패자 피 기준 미달 시 ×2"},{key:"meongbak",title:"멍박 2배",desc:"승자 열끗 7장 이상 시 ×2"},{key:"shakeMult",title:"흔들기 · 폭탄 2배",desc:"1회 ×2 · 2회 ×4 배수 적용"},{key:"gobakDokbak",title:"고박 시 독박 적용",desc:"3·4인에서 고박 선택 시 단독 부담 (해제 시 ×2)"},{key:"nagariMult",title:"나가리 다음 판 2배",desc:"나가리 기록 시 다음 판 배수 자동 ×2"},{key:"gwangSell",title:"4인 광팔기 반영",desc:"4인 모드에서 쉬는 사람 광팔기 점수 반영"}],le=[3,5,7,10],re=["아빠","엄마","나","형","누나","오빠","언니","동생","이모","삼촌","고모","큰아빠"];let r=de(),Q="input",st="summary",X=!1,St=null,ut=null,nt=r.players.map(e=>e.name),B=0;const u={winnerId:r.players[0].id,restPlayerId:r.mode===4?r.players[3].id:null,gwangSellCount:0,baseScore:3,goCount:0,shakeCount:0,memo:"",losers:{}},R={winnerId:r.players[0].id,reason:"총통",pointsPerOpponent:10},I={pointValue:r.pointValue,names:r.players.map(e=>e.name),rules:{...r.rules}};let Mt=null;function de(){try{const e=window.localStorage.getItem(Ot);return e?te(JSON.parse(e))??$t({mode:3,pointValue:100}):$t({mode:3,pointValue:100})}catch{return $t({mode:3,pointValue:100})}}function G(){try{window.localStorage.setItem(Ot,JSON.stringify(r))}catch{}}function v(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function ce(){return window.matchMedia("(min-width: 960px)").matches}function M(e){const n=document.getElementById("appToast");n&&(n.textContent=e,n.classList.add("is-visible"),St!==null&&window.clearTimeout(St),St=window.setTimeout(()=>{n.classList.remove("is-visible")},2200))}function bt(){const e=r.players.map(a=>a.id);if(e.includes(u.winnerId)||(u.winnerId=r.players[0].id),r.mode===4&&r.players.length===4){if(!u.restPlayerId||!e.includes(u.restPlayerId)||u.restPlayerId===u.winnerId){const a=[...r.players].reverse().find(l=>l.id!==u.winnerId);u.restPlayerId=a?a.id:r.players[3].id}}else u.restPlayerId=null,u.gwangSellCount=0;const n=r.players.filter(a=>a.id!==u.winnerId&&a.id!==u.restPlayerId),t={};for(const a of n)t[a.id]=u.losers[a.id]??{baks:{gwangbak:!1,pibak:!1,meongbak:!1,gobak:!1},extraMult:1,dokbak:!1};u.losers=t}function At(){u.baseScore=3,u.goCount=0,u.shakeCount=0,u.gwangSellCount=0,u.memo="",u.losers={},bt()}function Lt(){return{winnerId:u.winnerId,restPlayerId:u.restPlayerId,gwangSellCount:u.gwangSellCount,baseScore:u.baseScore,goCount:u.goCount,shakeCount:u.shakeCount,losers:u.losers}}function ue(){const e=[];let n=0;r.mode===4&&u.gwangSellCount>0&&r.rules.gwangSell&&(e.push(`광팔기 ${u.gwangSellCount}장`),n+=1);const t=[["gwangbak","광박"],["pibak","피박"],["meongbak","멍박"],["gobak","고박"]];for(const[l,i]of t){const s=Object.values(u.losers).filter(p=>p.baks[l]).length;s>0&&(e.push(s>1?`${i} ${s}`:i),n+=s)}return Object.values(u.losers).some(l=>l.dokbak&&!l.baks.gobak)&&(e.push("독박"),n+=1),{count:n,text:e.length?e.join(" · "):"선택 없음"}}function pt(e,n){const t=r.players.find(a=>a.id===e);return t?t.name:n??e}function it(e){return e>0?"val-pos":e<0?"val-neg":"val-zero"}function pe(){const e=document.getElementById("app");if(!e)return;const n=`<div class="footer-meta-links">
          <a href="../?src=gostop_footer" target="_blank" rel="noopener noreferrer" onclick="try{fetch('https://gtbrikxybxvgmavpfkdq.supabase.co/rest/v1/rpc/log_hub_event',{method:'POST',mode:'cors',credentials:'omit',keepalive:true,headers:{'Content-Type':'application/json','apikey':'sb_publishable_YUt9P77bd1Aq2rR2TqSE3g_mLvS_LJW'},body:JSON.stringify({p_page:'/gostop-score/',p_event_type:'app_banner_click',p_target:'gostop_footer_web',p_utm_source:'gostop',p_utm_medium:'footer',p_referrer_host:location.hostname||''})})}catch(e){}">불편해서만듦 (@madeby_me_kr) ↗</a>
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
              ${f.undo}<span>되돌리기</span>
            </button>
            <button type="button" class="icon-action-btn" id="topNewGameBtn" aria-label="새 게임 시작">
              ${f.reset}<span>새 게임</span>
            </button>
          </div>
        </div>

        <div class="mode-bar">
          <div class="mode-group" role="group" aria-label="참가 모드 선택" id="modeGroup">
            <button type="button" class="mode-btn" data-mode="2" aria-pressed="false">2인 맞고</button>
            <button type="button" class="mode-btn" data-mode="3" aria-pressed="true">3인 고스톱</button>
            <button type="button" class="mode-btn" data-mode="4" aria-pressed="false">4인 광팔기</button>
          </div>
          <button type="button" class="unit-setting-btn" id="openSettingsBtn" aria-label="1점 기준 점수 및 이름 설정">
            ${f.sliders}<span id="unitLabelText">1점 기준 100P</span>
          </button>
        </div>
      </section>

      <!-- Mobile Live Scoreboard 1-Line Strip -->
      <section class="scoreboard-strip cols-3" id="mobileScoreboard" aria-label="실시간 순위 요약"></section>

      <!-- Nagari Banner -->
      <div class="nagari-banner" id="nagariBanner" role="status" hidden>
        <span class="nagari-banner-text">${f.flame}<span>나가리 누적 · 다음 판 <strong id="nagariMultText">×2</strong> 자동 적용</span></span>
        <button type="button" class="nagari-clear-btn" id="clearNagariBtn">해제</button>
      </div>

      <!-- Mobile 3-Tab Switcher -->
      <nav class="main-tabs" role="tablist" aria-label="주요 화면 탭" id="mobileTabList">
        <button type="button" class="tab-btn" role="tab" id="tabBtnInput" data-tab="input" aria-selected="true" aria-controls="panelInput">
          ${f.calculator}<span>점수 입력</span>
        </button>
        <button type="button" class="tab-btn" role="tab" id="tabBtnSummary" data-tab="summary" aria-selected="false" aria-controls="panelSummary">
          ${f.receipt}<span>순위 · 영수증</span>
        </button>
        <button type="button" class="tab-btn" role="tab" id="tabBtnHistory" data-tab="history" aria-selected="false" aria-controls="panelHistory">
          ${f.history}<span>판별 기록 <span class="tabular" id="mobileRoundCount">(0)</span></span>
        </button>
      </nav>

      <!-- Responsive Workspace Grid -->
      <main class="workspace-grid">
        <!-- Desktop Left Column (Live Scoreboard + Summary/History Switcher) -->
        <div class="desktop-left-col">
          <section class="card desktop-scoreboard-card" aria-label="실시간 가족 순위">
            <div class="section-heading">
              <h2 class="step-title">${f.trophy}<span>실시간 순위</span></h2>
              <button type="button" class="name-edit-btn" id="desktopEditNamesBtn" aria-label="참가자 이름 변경">
                ${f.edit}<span>이름 변경</span>
              </button>
            </div>
            <div class="rank-list" id="desktopScoreboardList"></div>
          </section>

          <div class="desktop-subtabs" role="tablist" aria-label="결산 및 기록 전환" id="desktopSubTabs">
            <button type="button" class="tab-btn" role="tab" data-desktop-tab="summary" aria-selected="true" aria-controls="panelSummary">
              ${f.receipt}<span>결산 · 영수증</span>
            </button>
            <button type="button" class="tab-btn" role="tab" data-desktop-tab="history" aria-selected="false" aria-controls="panelHistory">
              ${f.history}<span>판별 기록 <span class="tabular" id="desktopRoundCount">(0)</span></span>
            </button>
          </div>

          <!-- TAB 2: Summary & 1080x1350 Receipt -->
          <section class="tab-panel summary-stack" id="panelSummary" role="tabpanel" aria-labelledby="tabBtnSummary" hidden>
            <div class="card mobile-only-summary-rank">
              <div class="section-heading">
                <h2 class="step-title">${f.trophy}<span>가족 최종 순위</span></h2>
                <span class="step-meta" id="summaryRoundBadge">0판 누적</span>
              </div>
              <div class="hof-grid" id="hofGrid"></div>
              <div class="rank-list" id="summaryRankList"></div>
            </div>

            <div class="card">
              <div class="section-heading">
                <h2 class="step-title">${f.layers}<span>점수 차액 최소 정리</span></h2>
                <span class="step-meta">단위: P</span>
              </div>
              <div class="rank-list" id="settlementList"></div>
            </div>

            <div class="card">
              <div class="section-heading">
                <h2 class="step-title">${f.receipt}<span>명절 결산 영수증 카드</span></h2>
                <span class="step-meta">1080×1350 PNG</span>
              </div>
              <div class="receipt-canvas-frame">
                <canvas id="receiptCanvas" class="receipt-canvas" width="1080" height="1350" aria-label="명절 가족 결산 영수증 미리보기"></canvas>
              </div>
              <div class="receipt-action-grid">
                <button type="button" class="receipt-action-btn primary" id="downloadReceiptBtn">
                  ${f.download}<span>PNG 저장</span>
                </button>
                <button type="button" class="receipt-action-btn secondary" id="copySummaryBtn">
                  ${f.copy}<span>텍스트 복사</span>
                </button>
                <button type="button" class="receipt-action-btn secondary" id="shareReceiptBtn">
                  ${f.share}<span>공유</span>
                </button>
              </div>
            </div>

            <div class="card" style="background:linear-gradient(135deg,#F0F7FF 0%,#FFFFFF 100%);border:1.5px solid #BFDBFE;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
              <div style="flex:1;min-width:170px;">
                <div style="font-size:14px;font-weight:800;color:#191F28;">명절엔 소비참기 저금통도 써 보세요</div>
                <div style="font-size:12.5px;color:#4E5968;margin-top:2px;">오늘 참은 소비를 1초 만에 기록하는 무료 습관 도구</div>
              </div>
              <a href="../save-jar/?src=gostop_receipt" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:4px;padding:9px 13px;border-radius:10px;background:#3182F6;color:#FFFFFF;font-size:12.5px;font-weight:800;text-decoration:none;white-space:nowrap;" onclick="try{fetch('https://gtbrikxybxvgmavpfkdq.supabase.co/rest/v1/rpc/log_hub_event',{method:'POST',mode:'cors',credentials:'omit',keepalive:true,headers:{'Content-Type':'application/json','apikey':'sb_publishable_YUt9P77bd1Aq2rR2TqSE3g_mLvS_LJW'},body:JSON.stringify({p_page:'/gostop-score/',p_event_type:'app_banner_click',p_target:'gostop_savejar_web',p_utm_source:'gostop',p_utm_medium:'receipt',p_referrer_host:location.hostname||''})})}catch(e){}">저금통 열기 →</a>
            </div>
          </section>

          <!-- TAB 3: Round History -->
          <section class="tab-panel" id="panelHistory" role="tabpanel" aria-labelledby="tabBtnHistory" hidden>
            <div class="card">
              <div class="history-toolbar">
                <h2 class="step-title">${f.history}<span>판별 기록</span></h2>
                <div class="history-actions">
                  <button type="button" class="icon-action-btn" id="historyUndoBtn">
                    ${f.undo}<span>되돌리기</span>
                  </button>
                  <button type="button" class="icon-action-btn" id="copyHistoryBtn">
                    ${f.copy}<span>복사</span>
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
                <button type="button" class="name-edit-btn" id="openNameEditBtn" aria-label="참가자 이름 변경">
                  ${f.edit}<span>이름 변경</span>
                </button>
              </div>
              <div class="winner-grid cols-3" id="winnerGrid" role="group" aria-label="이번 판 승자 선택"></div>
            </div>

            <div class="step-divider"></div>

            <!-- Step 2: Base Score + Go + Shake -->
            <div class="card-stack">
              <div>
                <div class="section-heading">
                  <h2 class="step-title"><span class="step-num">2</span><span>기본 점수 · 고 · 흔들기</span></h2>
                  <span class="step-meta">1점 기준 <strong id="inlinePointVal">100P</strong></span>
                </div>
                <div class="score-control-row">
                  <div class="stepper" role="group" aria-label="기본 점수 조절">
                    <button type="button" class="stepper-btn" id="scoreMinusBtn" aria-label="기본 점수 1 감소">${f.minus}</button>
                    <label class="score-input-wrap" for="baseScoreInput">
                      <input type="number" id="baseScoreInput" class="score-input" value="3" min="1" max="999" inputmode="numeric" aria-label="기본 점수 입력" />
                      <span class="score-unit-label">점</span>
                    </label>
                    <button type="button" class="stepper-btn" id="scorePlusBtn" aria-label="기본 점수 1 증가">${f.plus}</button>
                  </div>
                  <div class="quick-score-grid" id="quickScoreGrid" role="group" aria-label="빠른 점수 선택">
                    ${le.map(t=>`<button type="button" class="chip-btn tone-blue" data-set-score="${t}" aria-pressed="${t===3?"true":"false"}">${t}</button>`).join("")}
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
                  <span class="accordion-chevron">${f.chevronDown}</span>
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
                    ${f.flame}<span>나가리 ×2</span>
                  </button>
                  <button type="button" class="tool-btn" id="openBonusBtn">
                    ${f.spark}<span>총통 · 뻑 보너스</span>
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
                ${f.check}<span>이번 판 기록하기</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      <!-- Mandatory Non-Gambling Footer -->
      <footer class="compliance-footer">
        <p class="compliance-line">${f.shield}<span>${gt}</span></p>
        ${n}
      </footer>
    </div>

    <!-- Quick Name Edit Modal -->
    <div class="modal-backdrop" id="nameEditModal" role="dialog" aria-modal="true" aria-labelledby="nameEditModalTitle" hidden>
      <div class="modal-sheet" tabindex="-1">
        <div class="modal-head">
          <h2 class="modal-title" id="nameEditModalTitle">참가자 이름 변경</h2>
          <button type="button" class="modal-close-btn" data-close-modal="nameEditModal" aria-label="이름 변경 창 닫기">${f.close}</button>
        </div>

        <div class="form-group">
          <span class="form-label">모임 이름 한 번에 적용</span>
          <div class="preset-row" id="nameModalPresetRow">
            <button type="button" class="chip-btn" data-name-preset="family">명절 가족</button>
            <button type="button" class="chip-btn" data-name-preset="relatives">친척 모임</button>
            <button type="button" class="chip-btn" data-name-preset="friends">친구 모임</button>
          </div>
        </div>

        <div class="form-group">
          <span class="form-label">참가자 이름 직접 입력 (최대 8자)</span>
          <div class="names-grid" id="quickNamesGrid"></div>
          <p class="name-error-msg" id="nameEditError" role="alert" hidden></p>
        </div>

        <div class="form-group">
          <span class="form-label">자주 쓰는 이름 빠른 선택 (<span id="activeNameSlotHint">참가자 1</span>에 입력)</span>
          <div class="quick-name-grid" id="quickNameChipGrid">
            ${re.map(t=>`<button type="button" class="chip-btn" data-quick-name="${t}">${t}</button>`).join("")}
          </div>
        </div>

        <button type="button" class="btn-primary-cta" id="saveQuickNamesBtn">${f.check}<span>이름 저장하기</span></button>
      </div>
    </div>

    <!-- Settings & Names Modal -->
    <div class="modal-backdrop" id="settingsModal" role="dialog" aria-modal="true" aria-labelledby="settingsModalTitle" hidden>
      <div class="modal-sheet" tabindex="-1">
        <div class="modal-head">
          <h2 class="modal-title" id="settingsModalTitle">점수 단위 · 이름 · 규칙 설정</h2>
          <button type="button" class="modal-close-btn" data-close-modal="settingsModal" aria-label="설정 창 닫기">${f.close}</button>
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
          <label class="form-label" for="setupPointValue">1점 기준 포인트 (단위: P 고정)</label>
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
          <button type="button" class="modal-close-btn" data-close-modal="bonusModal" aria-label="보너스 창 닫기">${f.close}</button>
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
          <button type="button" class="modal-close-btn" data-close-modal="confirmModal" aria-label="확인 창 닫기">${f.close}</button>
        </div>
        <p id="confirmModalBody" style="margin:0;font-size:14.5px;color:var(--ink-2);line-height:1.5;"></p>
        <div class="confirm-btn-row">
          <button type="button" class="btn-secondary-cta" data-close-modal="confirmModal">취소</button>
          <button type="button" class="btn-danger-cta" id="confirmModalAcceptBtn">확인</button>
        </div>
      </div>
    </div>

    <div class="toast" id="appToast" role="status" aria-live="polite" aria-atomic="true"></div>
  `}function yt(e){const n=document.getElementById(e);if(!n)return;ut=document.activeElement,n.hidden=!1,n.querySelector(".modal-sheet")?.focus()}function Z(e){const n=document.getElementById(e);n&&(n.hidden=!0,ut&&(ut.focus(),ut=null))}function _t(e,n,t,a){Mt={title:e,body:n,confirmLabel:t,onConfirm:a};const l=document.getElementById("confirmModalTitle"),i=document.getElementById("confirmModalBody"),s=document.getElementById("confirmModalAcceptBtn");l&&(l.textContent=e),i&&(i.textContent=n),s&&(s.textContent=t),yt("confirmModal")}function mt(){const e=ce(),n=document.getElementById("panelInput"),t=document.getElementById("panelSummary"),a=document.getElementById("panelHistory"),l=document.getElementById("stickySaveBar");e?(n&&(n.hidden=!1),t&&(t.hidden=st!=="summary"),a&&(a.hidden=st!=="history"),l?.classList.remove("is-hidden-mobile")):(n&&(n.hidden=Q!=="input"),t&&(t.hidden=Q!=="summary"),a&&(a.hidden=Q!=="history"),l?.classList.toggle("is-hidden-mobile",Q!=="input")),document.querySelectorAll("#mobileTabList [data-tab]").forEach(i=>{i.setAttribute("aria-selected",String(i.dataset.tab===Q))}),document.querySelectorAll("#desktopSubTabs [data-desktop-tab]").forEach(i=>{i.setAttribute("aria-selected",String(i.dataset.desktopTab===st))})}function D(){_(r),bt();const e=document.getElementById("roundBadgeText");e&&(e.textContent=`${r.rounds.length+1}판째`);const n=document.getElementById("unitLabelText");n&&(n.textContent=`1점 기준 ${h(r.pointValue)}`);const t=document.getElementById("inlinePointVal");t&&(t.textContent=h(r.pointValue));const a=document.getElementById("mobileRoundCount");a&&(a.textContent=`(${r.rounds.length})`);const l=document.getElementById("desktopRoundCount");l&&(l.textContent=`(${r.rounds.length})`);const i=document.getElementById("summaryRoundBadge");i&&(i.textContent=`${r.rounds.length}판 누적`);const s=document.getElementById("topUndoBtn"),p=document.getElementById("historyUndoBtn");s&&(s.disabled=r.rounds.length===0),p&&(p.disabled=r.rounds.length===0),document.querySelectorAll("#modeGroup [data-mode]").forEach(m=>{m.setAttribute("aria-pressed",String(Number(m.dataset.mode)===r.mode))});const o=document.getElementById("modeHintText");o&&(o.textContent=r.mode===2?"2인 맞고":r.mode===4?"4인 광팔기":"3인 고스톱");const c=document.getElementById("step3Title");c&&(c.textContent=r.mode===4?"박 · 광팔기 옵션":"박 · 특수 옵션");const d=document.getElementById("nagariBanner");if(d){const m=r.nagariMult>1&&r.rules.nagariMult;d.hidden=!m;const y=document.getElementById("nagariMultText");y&&(y.textContent=`×${r.nagariMult}`)}me(),j(),x(),P(),Et(),be(),mt()}function me(){const e=ht(r),n=new Map(e.ranked.map(s=>[s.id,s])),t=r.rounds.length>0,a=e.lastPlace?e.lastPlace.score:0,l=document.getElementById("mobileScoreboard");l&&(l.className=`scoreboard-strip cols-${r.mode}`,l.innerHTML=r.players.map(s=>{const o=n.get(s.id)?.rank??1,c=t&&o===1&&s.score>0,d=t&&s.score===a&&s.score<0;return`
          <button type="button" class="score-pill-btn ${c?"is-leader":""} ${d?"is-last":""}" data-open-settings="1" aria-label="${v(s.name)} 현재 ${h(s.score,!0)}, 이름 및 설정 변경">
            <span class="score-pill-head">
              <span class="score-pill-rank tabular">${o}위</span>
              <span class="score-pill-name">${v(s.name)}</span>
            </span>
            <span class="score-pill-val ${it(s.score)}">${h(s.score,!0)}</span>
          </button>
        `}).join(""));const i=document.getElementById("desktopScoreboardList");i&&(i.innerHTML=e.ranked.map(s=>`
          <div class="rank-row ${t&&s.rank===1&&s.score>0?"is-top":""}">
            <div class="rank-row-left">
              <span class="rank-pill">${s.rank}위</span>
              <div>
                <div class="rank-name">${v(s.name)}</div>
                <div class="rank-sub">${s.wins}승 · ${s.baks}박</div>
              </div>
            </div>
            <span class="rank-score ${it(s.score)}">${h(s.score,!0)}</span>
          </div>
        `).join(""))}function j(){const e=document.getElementById("winnerGrid");e&&(e.className=`winner-grid cols-${r.mode}`,e.innerHTML=r.players.map(i=>{const s=u.winnerId===i.id;return`
          <button type="button" class="winner-btn" data-winner="${i.id}" aria-pressed="${s}">
            ${s?f.check:""}<span>${v(i.name)}</span>
          </button>
        `}).join(""));const n=document.getElementById("baseScoreInput");n&&document.activeElement!==n&&(n.value=String(u.baseScore)),document.querySelectorAll("#quickScoreGrid [data-set-score]").forEach(i=>{i.setAttribute("aria-pressed",String(Number(i.dataset.setScore)===u.baseScore))}),document.querySelectorAll("#goGrid [data-go]").forEach(i=>{const s=Number(i.dataset.go),p=s===4?u.goCount>=4:u.goCount===s;i.setAttribute("aria-pressed",String(p))});const t=document.getElementById("goExtraRow");t&&(t.hidden=u.goCount<4,t.querySelectorAll("[data-go-exact]").forEach(i=>{i.setAttribute("aria-pressed",String(Number(i.dataset.goExact)===u.goCount))}));const a=document.getElementById("goSummaryTag");if(a){const i=jt(u.goCount,r.rules);a.textContent=u.goCount===0?"없음":`${u.goCount}고 (+${u.goCount}점${i>1?` · ×${i}`:""})`,a.classList.toggle("is-hot",u.goCount>=3)}document.querySelectorAll("#shakeGrid [data-shake]").forEach(i=>{i.setAttribute("aria-pressed",String(Number(i.dataset.shake)===u.shakeCount))});const l=document.getElementById("shakeSummaryTag");if(l){const i=Wt(u.shakeCount,r.rules);l.textContent=u.shakeCount===0?"없음":`${u.shakeCount}회 (×${i})`,l.classList.toggle("is-hot",u.shakeCount>=2)}}function x(){const e=Tt(r,Lt()),n=ue(),t=document.getElementById("bakAccordionBox"),a=document.getElementById("bakAccordionTrigger"),l=document.getElementById("bakAccordionBody"),i=document.getElementById("bakSummaryBadge");t?.classList.toggle("has-active",n.count>0),a?.setAttribute("aria-expanded",String(X)),l&&(l.hidden=!X),i&&(i.textContent=n.text,i.classList.toggle("is-active",n.count>0));const s=document.getElementById("gwangSellPanel");if(s&&(s.hidden=r.mode!==4,r.mode===4)){const c=document.getElementById("restPlayerRow");c&&(c.innerHTML=r.players.filter(g=>g.id!==u.winnerId).map(g=>`<button type="button" class="chip-btn tone-blue" data-rest="${g.id}" aria-pressed="${u.restPlayerId===g.id}">${v(g.name)}</button>`).join(""));const d=document.getElementById("gwangCountBlock");d&&(d.hidden=!r.rules.gwangSell);const m=document.getElementById("gwangUnitLabel");m&&(m.textContent=`${r.rules.gwangSellPoints||1}점/장`);const y=document.getElementById("gwangCountRow");y&&(y.innerHTML=[0,1,2,3,4,5].map(g=>`<button type="button" class="chip-btn tone-red" data-gcount="${g}" aria-pressed="${u.gwangSellCount===g}">${g===0?"없음":`${g}장`}</button>`).join(""))}const p=document.getElementById("loserBakList");if(p){const c=e.loserDetails.length>=2,d=[{key:"gwangbak",label:"광박",sub:r.rules.gwangbak?"×2":"OFF"},{key:"pibak",label:"피박",sub:r.rules.pibak?"×2":"OFF"},{key:"meongbak",label:"멍박",sub:r.rules.meongbak?"×2":"OFF"},{key:"gobak",label:"고박",sub:c&&r.rules.gobakDokbak?"독박":"×2"}];p.innerHTML=e.loserDetails.map(m=>{const y=u.losers[m.id];return`
          <div class="loser-card ${m.isDokbak?"is-dokbak":""} ${m.isExempt?"is-exempt":""}">
            <div class="loser-head">
              <span class="loser-ident">
                <span>${v(m.name)}</span>
                <span class="mult-badge ${m.totalMult>1?"is-boosted":""}">총 ×${m.totalMult}</span>
              </span>
              <span class="loser-delta tabular">-${h(m.finalAmount)}</span>
            </div>

            <div class="bak-grid" role="group" aria-label="${v(m.name)} 박 선택">
              ${d.map(g=>`
                  <button type="button" class="chip-btn tone-red" data-bak-loser="${m.id}" data-bak-key="${g.key}" aria-pressed="${y.baks[g.key]}">
                    <span>${g.label}</span>
                    <span class="chip-sub">${g.sub}</span>
                  </button>`).join("")}
            </div>

            ${c?`<button type="button" class="dokbak-toggle-btn" data-dokbak="${m.id}" aria-pressed="${m.isDokbak}">
                    ${m.isDokbak?f.check:""}
                    <span>독박 (단독 부담)${m.isDokbak?" 적용 중":""}</span>
                  </button>`:""}

            <div class="formula-line">${v(m.formulaText)}</div>
          </div>
        `}).join("")}const o=document.getElementById("roundMemoInput");o&&document.activeElement!==o&&(o.value=u.memo)}function P(){const e=Tt(r,Lt()),n=document.getElementById("livePreviewStrip");if(!n)return;const t=[];t.push(`
    <span class="preview-chip">
      <span class="preview-chip-name">${v(e.winnerName)}</span>
      <span class="${it(e.winnerGain)}">${h(e.winnerGain,!0)}</span>
    </span>
  `);for(const a of e.loserDetails)t.push(`
      <span class="preview-chip">
        <span class="preview-chip-name">${v(a.name)}</span>
        <span class="${a.finalAmount>0?"val-neg":"val-zero"}">${a.finalAmount>0?`-${h(a.finalAmount)}`:"0P"}</span>
      </span>
    `);e.gwangSellInfo&&t.push(`
      <span class="preview-chip">
        <span class="preview-chip-name">${v(e.gwangSellInfo.playerName)}</span>
        <span class="val-pos">+${h(e.gwangSellInfo.amount)}</span>
      </span>
    `),n.innerHTML=t.join('<span aria-hidden="true" style="color:var(--border-strong);">·</span>')}function Et(){const e=ht(r),n=Nt(r.players),t=r.rounds.length>0,a=document.getElementById("hofGrid");a&&(a.innerHTML=`
      <div class="hof-card">
        <div class="hof-label">최다 승리왕</div>
        <div class="hof-val">${e.mostWins?`${v(e.mostWins.name)} · ${e.mostWins.wins}승`:"기록 대기"}</div>
      </div>
      <div class="hof-card">
        <div class="hof-label">${e.mostBaks?"최다 박 기록":"최고 한 판"}</div>
        <div class="hof-val">${e.mostBaks?`${v(e.mostBaks.name)} · ${e.mostBaks.baks}박`:e.bestRound?`${v(e.bestRound.playerName)} ${h(e.bestRound.amount,!0)}`:"기록 대기"}</div>
      </div>
    `);const l=document.getElementById("summaryRankList");l&&(l.innerHTML=e.ranked.map(p=>`
          <div class="rank-row ${t&&p.rank===1&&p.score>0?"is-top":""}">
            <div class="rank-row-left">
              <span class="rank-pill">${p.rank}위</span>
              <div>
                <div class="rank-name">${v(p.name)}</div>
                <div class="rank-sub">${p.wins}승 · ${p.baks}박</div>
              </div>
            </div>
            <span class="rank-score ${it(p.score)}">${h(p.score,!0)}</span>
          </div>
        `).join(""));const i=document.getElementById("settlementList");i&&(n.length?i.innerHTML=n.map(p=>`
          <div class="settle-row">
            <span><strong>${v(p.fromName)}</strong> → <strong>${v(p.toName)}</strong></span>
            <span class="settle-amt">${h(p.amount)}</span>
          </div>
        `).join(""):i.innerHTML='<div class="empty-box">정리할 점수 차액이 없습니다. 첫 판을 기록해 보세요.</div>');const s=document.getElementById("receiptCanvas");s&&Pt(s,r)}function be(){const e=document.getElementById("historyList");if(!e)return;if(!r.rounds.length){e.innerHTML='<div class="empty-box">아직 기록된 판이 없습니다.<br />점수 입력 화면에서 첫 판을 기록해 보세요.</div>';return}const n=r.rounds.length;e.innerHTML=r.rounds.map((t,a)=>{const l=n-a,i=t.type==="bonus"?`${l}회 · 보너스 (${v(t.reason??"보너스")})`:`${l}판 · ${t.baseScore??0}점${t.goCount?` + ${t.goCount}고`:""}${t.shakeCount?` · 흔들기 ×${Math.pow(2,t.shakeCount)}`:""}${t.nagariMult&&t.nagariMult>1?` · 나가리 ×${t.nagariMult}`:""}`,s=t.loserDetails.map(d=>{const m=d.tags.length?` [${d.tags.join("·")}]`:"";return`
            <div class="history-line">
              <span>${v(pt(d.id,d.name))} · ×${d.totalMult}${v(m)}</span>
              <span class="${d.finalAmount>0?"val-neg":"val-zero"}" style="font-weight:800;">${d.finalAmount>0?`-${h(d.finalAmount)}`:"0P"}</span>
            </div>
          `}).join(""),p=t.gwangSellInfo?`<div class="history-line">
            <span style="color:var(--amber);">${v(pt(t.gwangSellInfo.playerId,t.gwangSellInfo.playerName))} 광팔기 ${t.gwangSellInfo.cards}장</span>
            <span class="val-pos" style="font-weight:800;">+${h(t.gwangSellInfo.amount)}</span>
          </div>`:"",o=t.scoresAfter??{},c=r.players.map(d=>`${v(d.name)} ${h(o[d.id]??0,!0)}`).join(" · ");return`
        <article class="history-item">
          <div class="history-top">
            <div class="history-head-left">
              <span class="history-badge">${i} · ${v(t.time)}</span>
              <span class="history-winner">${v(pt(t.winnerId,t.winnerName))} <span class="${it(t.winnerGain)}">${h(t.winnerGain,!0)}</span></span>
            </div>
            <button type="button" class="history-del-btn" data-delete-round="${t.id}" aria-label="${l}판 기록 삭제">
              ${f.trash}<span>삭제</span>
            </button>
          </div>
          ${t.memo?`<div class="history-line" style="color:var(--navy);">메모: ${v(t.memo)}</div>`:""}
          ${s}
          ${p}
          <div class="history-snap">누적: ${c}</div>
        </article>
      `}).join("")}function fe(){if(u.baseScore<1&&u.goCount===0){M("기본 점수는 1점 이상 입력해 주세요.");return}const e=Zt(r,Lt(),{memo:u.memo});At(),X=!1,G(),D(),M(`${e.winnerName} ${h(e.winnerGain,!0)} 기록 완료`)}function ge(){if(!Xt(r)){M("되돌릴 직전 판 기록이 없습니다.");return}G(),D(),M("직전 판 기록을 되돌렸습니다.")}function Ht(e){const n=r.players.map(a=>a.name),t=ot.family.names;r.mode=e,r.nagariMult=1,r.rounds=[],r.players=[];for(let a=0;a<e;a+=1)r.players.push({id:xt[a],name:n[a]||t[a]||`참가자${a+1}`,score:0});u.winnerId=r.players[0].id,X=!1,At(),G(),D(),M(`${e}인 모드로 전환했습니다.`)}function he(e){if(e!==r.mode){if(r.rounds.length>0){_t(`${e}인 모드로 전환할까요?`,"진행 중인 현재 판 기록이 초기화되고 새 모드로 시작합니다.","모드 전환",()=>Ht(e));return}Ht(e)}}function ye(){if(r.rounds.length===0&&r.nagariMult===1){M("이미 새 게임 상태입니다.");return}_t("새 게임을 시작할까요?","모든 참가자 점수와 판별 기록이 0P로 초기화됩니다. 이름과 규칙은 그대로 유지됩니다.","새 게임 시작",()=>{r.rounds=[],r.nagariMult=1,X=!1,_(r),At(),G(),D(),M("새 게임을 시작했습니다.")})}function ve(){nt=r.players.map(t=>t.name),B=0;const e=document.getElementById("nameEditError");e&&(e.hidden=!0,e.textContent=""),ft(),yt("nameEditModal"),document.getElementById("quickName_0")?.focus()}function ft(){const e=document.getElementById("quickNamesGrid");e&&(e.innerHTML=r.players.map((t,a)=>`
        <div class="name-slot-card ${a===B?"is-active":""}" data-name-slot-box="${a}">
          <label class="name-slot-label" for="quickName_${a}">
            <span>참가자 ${a+1}</span>
            <span>${a===B?"선택됨":""}</span>
          </label>
          <input type="text" class="form-input" id="quickName_${a}" data-quick-name-idx="${a}" value="${v(nt[a]??"")}" maxlength="8" placeholder="이름 입력 (최대 8자)" />
        </div>
      `).join(""));const n=document.getElementById("activeNameSlotHint");n&&(n.textContent=`참가자 ${B+1}`)}function ke(){const e=document.getElementById("nameEditError"),n=[];for(let t=0;t<r.players.length;t+=1){const l=(document.getElementById(`quickName_${t}`)?.value??nt[t]??"").trim().slice(0,8);if(!l){e&&(e.textContent=`참가자 ${t+1} 이름을 1자 이상 입력해 주세요.`,e.hidden=!1),B=t,ft(),document.getElementById(`quickName_${t}`)?.focus();return}n.push(l)}r.players.forEach((t,a)=>{t.name=n[a]}),G(),Z("nameEditModal"),D(),M("참가자 이름을 저장했습니다.")}function Vt(){I.pointValue=r.pointValue,I.names=r.players.map(e=>e.name),I.rules={...r.rules},at(),yt("settingsModal")}function at(){const e=document.getElementById("setupPointValue");e&&(e.value=String(I.pointValue));const n=document.getElementById("setupNamesGrid");n&&(n.innerHTML=r.players.map((a,l)=>`
        <div>
          <label class="form-label" for="setupName_${a.id}" style="font-size:12px;color:var(--ink-2);display:block;margin-bottom:4px;">참가자 ${l+1}</label>
          <input type="text" class="form-input" id="setupName_${a.id}" value="${v(I.names[l]??a.name)}" maxlength="8" />
        </div>
      `).join("")),document.querySelectorAll("#pointPresetRow [data-pt]").forEach(a=>{a.setAttribute("aria-pressed",String(Number(a.dataset.pt)===I.pointValue))});const t=document.getElementById("rulesSwitchList");t&&(t.innerHTML=ie.map(a=>{const l=I.rules[a.key];return`
        <div class="rule-row">
          <div>
            <div class="rule-title">${a.title}</div>
            <div class="rule-desc">${a.desc}</div>
          </div>
          <button type="button" class="toggle-btn" data-rule-toggle="${a.key}" aria-pressed="${l}">
            ${l?"켜짐":"꺼짐"}
          </button>
        </div>
      `}).join("")),document.querySelectorAll("#gwangUnitRow [data-gunit]").forEach(a=>{a.setAttribute("aria-pressed",String(Number(a.dataset.gunit)===I.rules.gwangSellPoints))})}function $e(){const e=document.getElementById("setupPointValue"),n=Math.max(1,Math.min(1e5,Math.floor(Number(e?.value)||100)));r.pointValue=n,r.players.forEach((t,a)=>{const i=(document.getElementById(`setupName_${t.id}`)?.value??"").trim().slice(0,8);t.name=i||`참가자${a+1}`}),r.rules={...I.rules},G(),Z("settingsModal"),D(),M("설정을 저장했습니다.")}function we(){R.winnerId=u.winnerId,Ut(),yt("bonusModal")}function Ut(){const e=document.getElementById("bonusWinnerGrid");e&&(e.className=`winner-grid cols-${r.mode}`,e.innerHTML=r.players.map(t=>`<button type="button" class="winner-btn" data-bonus-winner="${t.id}" aria-pressed="${R.winnerId===t.id}">${v(t.name)}</button>`).join(""));const n=document.getElementById("bonusPointsInput");n&&(n.value=String(R.pointsPerOpponent))}function Se(){const e=document.getElementById("bonusPointsInput"),n=Math.max(1,Math.min(100,Math.floor(Number(e?.value)||3)));R.pointsPerOpponent=n;const t=Qt(r,{winnerId:R.winnerId,restPlayerId:u.restPlayerId,reason:R.reason,pointsPerOpponent:n});r.rounds.unshift({id:Date.now()+Math.floor(Math.random()*1e3),type:"bonus",time:new Date().toLocaleTimeString("ko-KR",{hour:"2-digit",minute:"2-digit"}),winnerId:t.winnerId,winnerName:t.winnerName,reason:t.reason,pointsPerOpponent:t.pointsPerOpponent,winnerGain:t.winnerGain,loserDetails:t.loserDetails,deltas:{...t.deltas}}),_(r),G(),Z("bonusModal"),D(),M(`${t.winnerName} ${t.reason} ${h(t.winnerGain,!0)} 반영`)}async function qt(e,n){try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(e),M(n);return}}catch{}try{const t=document.createElement("textarea");t.value=e,t.setAttribute("readonly","true"),t.style.position="fixed",t.style.top="-9999px",document.body.appendChild(t),t.select(),document.execCommand("copy"),document.body.removeChild(t),M(n)}catch{M("복사에 실패했습니다. 다시 시도해 주세요.")}}function Bt(){const e=ht(r),n=Nt(r.players),t=[`[명절 고스톱 점수판 결산] 총 ${r.rounds.length}판 · 1점 기준 ${h(r.pointValue)}`];for(const a of e.ranked)t.push(`${a.rank}위 ${a.name}: ${h(a.score,!0)} (${a.wins}승 · ${a.baks}박)`);if(n.length){t.push("--- 점수 차액 최소 정리 ---");for(const a of n)t.push(`- ${a.fromName} -> ${a.toName}: ${h(a.amount)}`)}return t.push(gt),t.join(`
`)}function It(){const e=document.getElementById("receiptCanvas");if(!e)return;Pt(e,r);const n=document.createElement("a"),t=new Date().toISOString().slice(0,10);n.download=`gostop-receipt-${t}.png`,n.href=e.toDataURL("image/png"),document.body.appendChild(n),n.click(),document.body.removeChild(n),M("결산 영수증 PNG(1080×1350)를 저장했습니다.")}function Me(){const e=document.getElementById("receiptCanvas");e&&(Pt(e,r),e.toBlob(n=>{if(!n){It();return}const t=new File([n],"gostop-receipt.png",{type:"image/png"});navigator.canShare&&navigator.canShare({files:[t]})?navigator.share({title:"명절 고스톱 결산 영수증",text:Bt(),files:[t]}).catch(()=>{}):navigator.share?navigator.share({title:"명절 고스톱 결산 영수증",text:Bt()}).catch(()=>{}):It()},"image/png"))}function Ee(){const e=document.getElementById("app");if(!e)return;e.addEventListener("click",i=>{const s=i.target?.closest("button");if(!s)return;const p=s.dataset.closeModal;if(p){Z(p);return}if(s.dataset.openSettings==="1"){Vt();return}if(s.dataset.mode){const o=Number(s.dataset.mode);(o===2||o===3||o===4)&&he(o);return}if(s.dataset.tab){Q=s.dataset.tab,mt(),Q==="summary"&&Et();return}if(s.dataset.desktopTab){st=s.dataset.desktopTab,mt(),st==="summary"&&Et();return}if(s.dataset.winner){u.winnerId=s.dataset.winner,bt(),j(),x(),P();return}if(s.dataset.setScore){u.baseScore=Number(s.dataset.setScore),j(),x(),P();return}if(s.dataset.go!==void 0){const o=Number(s.dataset.go);u.goCount=o===4&&u.goCount===5?4:o,j(),x(),P();return}if(s.dataset.goExact!==void 0){u.goCount=Number(s.dataset.goExact),j(),x(),P();return}if(s.dataset.shake!==void 0){u.shakeCount=Number(s.dataset.shake),j(),x(),P();return}if(s.dataset.rest){u.restPlayerId=s.dataset.rest,bt(),x(),P();return}if(s.dataset.gcount!==void 0){u.gwangSellCount=Number(s.dataset.gcount),x(),P();return}if(s.dataset.bakLoser&&s.dataset.bakKey){const o=s.dataset.bakLoser,c=s.dataset.bakKey,d=u.losers[o];d&&(d.baks[c]=!d.baks[c],c==="gobak"&&d.baks.gobak&&r.rules.gobakDokbak&&Object.keys(u.losers).forEach(m=>{m!==o&&(u.losers[m].baks.gobak=!1,u.losers[m].dokbak=!1)}),x(),P());return}if(s.dataset.dokbak){const o=s.dataset.dokbak,c=u.losers[o];if(c){const d=!(c.dokbak||c.baks.gobak&&r.rules.gobakDokbak);Object.keys(u.losers).forEach(m=>{u.losers[m].dokbak=m===o?d:!1,!d&&m===o&&r.rules.gobakDokbak&&(u.losers[m].baks.gobak=!1)}),x(),P()}return}if(s.dataset.deleteRound){const o=Number(s.dataset.deleteRound);Jt(r,o)&&(G(),D(),M("선택한 기록을 삭제하고 점수를 다시 계산했습니다."));return}if(s.dataset.namePreset){const o=s.dataset.namePreset,c=ot[o];if(c){nt=r.players.map((m,y)=>(c.names[y]??`참가자${y+1}`).slice(0,8));const d=document.getElementById("nameEditError");d&&(d.hidden=!0),ft()}return}if(s.dataset.quickName){const o=s.dataset.quickName.slice(0,8);if(B>=0&&B<r.players.length){nt[B]=o,B=(B+1)%r.players.length;const c=document.getElementById("nameEditError");c&&(c.hidden=!0),ft()}return}if(s.dataset.preset){const o=s.dataset.preset,c=ot[o];c&&(I.names=r.players.map((d,m)=>c.names[m]??`참가자${m+1}`),at());return}if(s.dataset.pt){I.pointValue=Number(s.dataset.pt),at();return}if(s.dataset.ruleToggle){const o=s.dataset.ruleToggle;I.rules[o]=!I.rules[o],at();return}if(s.dataset.gunit){I.rules.gwangSellPoints=Number(s.dataset.gunit),at();return}if(s.dataset.bonusWinner){R.winnerId=s.dataset.bonusWinner,Ut();return}if(s.dataset.reason){R.reason=s.dataset.reason,R.pointsPerOpponent=Number(s.dataset.pts||3),document.querySelectorAll("#bonusReasonGrid [data-reason]").forEach(c=>c.setAttribute("aria-pressed",String(c===s)));const o=document.getElementById("bonusPointsInput");o&&(o.value=String(R.pointsPerOpponent));return}switch(s.id){case"topUndoBtn":case"historyUndoBtn":ge();break;case"topNewGameBtn":ye();break;case"openSettingsBtn":Vt();break;case"openNameEditBtn":case"desktopEditNamesBtn":ve();break;case"saveQuickNamesBtn":ke();break;case"scoreMinusBtn":u.baseScore=Math.max(1,u.baseScore-1),j(),x(),P();break;case"scorePlusBtn":u.baseScore=Math.min(999,u.baseScore+1),j(),x(),P();break;case"bakAccordionTrigger":X=!X,x();break;case"nagariBtn":r.rules.nagariMult?(r.nagariMult=Math.min(32,r.nagariMult*2),G(),D(),M(`나가리 반영 · 다음 판 ×${r.nagariMult} 적용`)):M("설정에서 나가리 2배 규칙이 꺼져 있습니다.");break;case"clearNagariBtn":r.nagariMult=1,G(),D(),M("나가리 배수를 해제했습니다.");break;case"openBonusBtn":we();break;case"submitRoundBtn":fe();break;case"saveSettingsBtn":$e();break;case"submitBonusBtn":Se();break;case"downloadReceiptBtn":It();break;case"copySummaryBtn":qt(Bt(),"결산 요약을 복사했습니다.");break;case"shareReceiptBtn":Me();break;case"copyHistoryBtn":{const o=[`[명절 고스톱 점수판 기록] 총 ${r.rounds.length}판`];[...r.rounds].reverse().forEach((c,d)=>{const m=d+1,y=pt(c.winnerId,c.winnerName),g=c.type==="bonus"?`${m}회 [${c.reason}] ${y} ${h(c.winnerGain,!0)}`:`${m}판 (${c.baseScore}점${c.goCount?`+${c.goCount}고`:""}) ${y} ${h(c.winnerGain,!0)}`;o.push(`- ${g}${c.memo?` # ${c.memo}`:""}`)}),o.push(gt),qt(o.join(`
`),"판별 기록을 복사했습니다.");break}case"confirmModalAcceptBtn":{const o=Mt?.onConfirm;Mt=null,Z("confirmModal"),o?.();break}}}),["nameEditModal","settingsModal","bonusModal","confirmModal"].forEach(i=>{const s=document.getElementById(i);s?.addEventListener("click",p=>{p.target===s&&Z(i)})}),document.addEventListener("keydown",i=>{i.key==="Escape"&&["confirmModal","bonusModal","nameEditModal","settingsModal"].forEach(s=>{const p=document.getElementById(s);p&&!p.hidden&&Z(s)})});const n=document.getElementById("quickNamesGrid");n?.addEventListener("focusin",i=>{const s=i.target?.closest("[data-quick-name-idx]");if(!s)return;const p=Number(s.dataset.quickNameIdx);if(Number.isInteger(p)&&p!==B){B=p,document.querySelectorAll("[data-name-slot-box]").forEach(c=>{const d=Number(c.dataset.nameSlotBox);c.classList.toggle("is-active",d===B);const m=c.querySelector(".name-slot-label span:last-child");m&&(m.textContent=d===B?"선택됨":"")});const o=document.getElementById("activeNameSlotHint");o&&(o.textContent=`참가자 ${B+1}`)}}),n?.addEventListener("input",i=>{const s=i.target?.closest("[data-quick-name-idx]");if(!s)return;const p=Number(s.dataset.quickNameIdx);if(Number.isInteger(p)){nt[p]=s.value.slice(0,8);const o=document.getElementById("nameEditError");o&&(o.hidden=!0)}});const t=document.getElementById("baseScoreInput");t?.addEventListener("input",()=>{const i=Number(t.value);u.baseScore=Number.isFinite(i)?Math.max(0,Math.min(999,Math.floor(i))):0,j(),x(),P()});const a=document.getElementById("roundMemoInput");a?.addEventListener("input",()=>{u.memo=a.value});const l=document.getElementById("setupPointValue");l?.addEventListener("input",()=>{const i=Number(l.value);Number.isFinite(i)&&i>=1&&(I.pointValue=Math.floor(i))}),window.addEventListener("resize",()=>{mt()})}pe();Ee();D();
