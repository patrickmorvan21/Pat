/* L'application d'hier, telle qu'elle est installée depuis le 28 décembre, sur un iPhone simulé. Ce fichier ne sert qu'à l'essai.
   Première ouverture : on range une partie, et dans le tiroir la version du 1er janvier qui restait noire dans cette vieille page.
   Les ouvertures suivantes sont de vraies ouvertures : on ne fait que regarder, et dire ce que le téléphone montre. */
(function(){
'use strict';
const dire=(k,o)=>console.log('ESSAI '+k+' '+JSON.stringify(o)),$=q=>document.querySelector(q),LS=localStorage;
addEventListener('error',e=>dire('erreur',{m:String(e.message).slice(0,160)}));
const porteur=()=>document.write('<script src="porteur.js"><\/script>');
if(!LS.getItem('essai-seme')){
 document.documentElement.style.background='#141014';
 (async()=>{const lire=async n=>{const r=await fetch('noire/'+n);if(!r.ok)throw new Error(n+' '+r.status);return r.text()};
  const q=JSON.parse(await lire('version.json')),js=await lire(q.js[0]),css=await lire(q.css[0]),o=JSON.parse(window.PARTIE_ESSAI),s=JSON.parse(o.s);
  o.s=JSON.stringify(s);o.at=Date.now()-3600000;
  LS.setItem('donjon-iso',JSON.stringify(o));
  await new Promise((ok,non)=>{const r=indexedDB.open('donjon-jeu',1);r.onupgradeneeded=()=>r.result.createObjectStore('c');r.onerror=()=>non(r.error);r.onsuccess=()=>{const d=r.result,t=d.transaction('c','readwrite');t.objectStore('c').put({v:q.v,n:q.n,js,css,essais:0},'jeu');t.oncomplete=()=>{d.close();ok()};t.onabort=()=>non(t.error)}});
  LS.setItem('essai-seme','1');LS.setItem('essai-or',String(Math.floor(s.or)));dire('seme',{noire:q.v,js:js.length,css:css.length,or:Math.floor(s.or),raids:s.raids,rang:s.rang});location.reload();
 })().catch(e=>dire('echec',{m:String(e&&e.message||e)}));
 return}
const n=+(LS.getItem('essai-n')||0)+1;LS.setItem('essai-n',n);
let q=null;try{q=JSON.parse(LS.getItem('donjon-iso'))}catch(e){}
dire('page',{n,partie:q?JSON.parse(q.s).raids:null});
const t0=Date.now(),etat=k=>{const U=window.U,P=window.PORTEUR,c=$('#cadre'),pl=$('#plein:not([hidden])'),pa=$('#panne');let g=null;try{const a=JSON.parse(LS.getItem('donjon-iso'));g=typeof a.s==='string'?JSON.parse(a.s).raids:'plie'}catch(e){g='illisible'}
 dire(k,{n,s:Math.round((Date.now()-t0)/1000),joue:P&&P.v,page:c&&c.dataset.page||null,ouvrir:!!$('#ouvrir'),t:U&&U.t?+U.t.toFixed(1):0,panne:!!(U&&U.panne),vivant:U&&U.vivant?U.vivant():null,rang:$('#v-rang')&&$('#v-rang').textContent,raids:U&&U.S?U.S.raids:null,monstres:U&&U.S?U.S.mons.length:null,plein:pl?pl.textContent.replace(/\s+/g,' ').slice(0,90):'',muet:pa&&!pa.hidden?pa.textContent.slice(0,80):'',garde:g,tenu:LS.getItem('donjon-jeu-n')})};
setTimeout(()=>etat('deux secondes'),2000);setTimeout(()=>etat('six secondes'),6000);setTimeout(()=>etat('treize secondes'),13000);
/* la réparation est là et tient : on entre, comme un doigt le ferait */
setTimeout(()=>{const P=window.PORTEUR;if(!P||!$('#cadre')||!$('#cadre').dataset.page)return;const suite=(sel,puis)=>{const b=$(sel);dire('doigt',{sel,la:!!b,mot:b?b.textContent.trim().slice(0,40):''});if(b)b.click();if(puis)setTimeout(puis,3500)};
 suite('#plein:not([hidden]) [data-a=continuer]',()=>{etat('apres continuer');const fin=(k)=>{const b=$('#plein:not([hidden]) [data-a=departGarde]')||$('#plein:not([hidden]) [data-a=finPlein]')||$('#plein:not([hidden]) .b.fort');if(b&&k<4){dire('doigt',{mot:b.textContent.trim().slice(0,40),a:b.dataset.a});b.click();setTimeout(()=>fin(k+1),2500)}else etat('dans le donjon')};fin(0)})},15000);
porteur();
})();
