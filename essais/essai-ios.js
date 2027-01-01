/* L'application ouverte dans un iPhone simulé : ce fichier joue tout seul une petite scène, et dit ce que le téléphone répond.
   Il n'est ajouté qu'à l'essai, jamais à l'application envoyée. Les photos sont prises de l'extérieur, toutes les quelques secondes. */
(function(){
'use strict';
const dire=(k,o)=>console.log('ESSAI '+k+' '+JSON.stringify(o)),att=ms=>new Promise(k=>setTimeout(k,ms)),t0=Date.now();
addEventListener('error',e=>dire('erreur',{m:e.message,l:e.lineno}));addEventListener('unhandledrejection',e=>dire('refus',{m:String(e.reason&&e.reason.message||e.reason)}));
const images=async s=>{let n=0,pire=0,av=performance.now();const fin=av+s*1000;await new Promise(k=>{const f=t=>{n++;pire=Math.max(pire,t-av);av=t;t<fin?requestAnimationFrame(f):k()};requestAnimationFrame(f)});return{parSeconde:Math.round(n/s),pireAttente:Math.round(pire)}};
const etape=async(n,f)=>{try{const r=await f();dire(n,Object.assign({t:Math.round((Date.now()-t0)/1000)},r||{}))}catch(e){dire(n,{echec:String(e&&e.message||e)})}};
(async()=>{
 for(let i=0;i<200&&!(window.U&&U.demarre);i++)await att(100);
 /* tout vient d'être effacé, et l'application s'est rouverte : que reste-t-il ? */
 if(sessionStorage.getItem('essai-efface')){await att(2500);await etape('apres effacement',async()=>{const a=await PORTEUR.natif('Donjon','nuageLire',{}),b=await PORTEUR.natif('Preferences','get',{key:'partie'});return{icloud:Object.keys(a.valeurs),application:b&&b.value?b.value.length:0,page:Object.keys(localStorage).map(k=>k+' '+localStorage.getItem(k).slice(0,40)),intro:/Comment t.appellent-ils/.test(document.body.innerText)}});return}
 const bord=k=>getComputedStyle(document.documentElement).getPropertyValue('--'+k).trim(),q=document.createElement('div');q.style.cssText='position:fixed;left:env(safe-area-inset-left);right:env(safe-area-inset-right);top:env(safe-area-inset-top);bottom:env(safe-area-inset-bottom)';document.body.append(q);const r=q.getBoundingClientRect();q.remove();
 await etape('ecran',async()=>({page:[innerWidth,innerHeight],ecran:[screen.width,screen.height],points:devicePixelRatio,jeu:[U.W,U.H,U.r],debout:U.debout,surs:[r.left,r.top,innerWidth-r.right,innerHeight-r.bottom],vars:[bord('sg'),bord('sd'),bord('ht'),bord('bas')],zoom:U.zJuste}));
 await etape('moteur',async()=>({agent:navigator.userAgent,sur:isSecureContext,sceau:!!(window.crypto&&crypto.subtle),session:navigator.audioSession&&navigator.audioSession.type,vibre:!!navigator.vibrate,lettres:document.fonts.check('20px "Donjon Titre"'),adresse:location.href,version:[PORTEUR.v,PORTEUR.n],coque:[U.coque.appli,U.coque.posee]}));
 if(!PORTEUR.boutique)await etape('neuf',async()=>{let r=null;try{const q=await fetch('https://patrickmorvan21.github.io/Pat/donjon/version.json',{cache:'no-store'});r=[q.status,(await q.text()).slice(0,40)]}catch(e){r=String(e)}return{site:r}});
 await etape('reserve',async()=>{await PORTEUR.natif('Preferences','set',{key:'essai',value:'oui'});const a=await PORTEUR.natif('Preferences','get',{key:'essai'});await PORTEUR.natif('Haptics','impact',{style:'LIGHT'});await PORTEUR.natif('Donjon','veille',{allume:true});return{lu:a&&a.value}});
 await etape('icloud',async()=>{const ecrit=await PORTEUR.natif('Donjon','nuageEcrire',{cle:'essai',valeur:'é'.repeat(70000)}),a=await PORTEUR.natif('Donjon','nuageLire',{});await PORTEUR.natif('Donjon','nuageEcrire',{cle:'essai',valeur:''});const b=await PORTEUR.natif('Donjon','nuageLire',{});return{ecrit,lu:(a.valeurs.essai||'').length,efface:!('essai' in b.valeurs),allume:a.allume}});
 await att(9000);
 /* la version de la boutique commence par le nouveau départ : l'ouverture, un muret tracé, la Gueule qui s'ouvre, le premier raid */
 if(PORTEUR.boutique){
  await etape('ouvrir les yeux',async()=>{document.querySelector('[data-a=ouvrirYeux]').click();await att(300);return{plan:U.S.plan,etages:U.S.et.length,pas:U.G.L.pas(),close:!!U.G.clos()}});
  await att(11000);
  await etape('visite',()=>images(4));
  await etape('muret',async()=>{const J=JEU,S=J.debuter(J.nouvelle('Essai',3)),G=J.Moteur(S);S.guide=6;S.raids=1;S.or=300;U.remplacer({v:4,at:Date.now(),s:G.serial()});await att(500);while(U.pleinOuvert())U.actes.finPlein();U.S.tm.raid=1e9;U.allerEtage(2);await att(1200);const t=performance.now(),la=U.lecon('muretP');return{lecon:la,ms:Math.round(performance.now()-t)}});
  await att(7000);
  await etape('trace',async()=>{const L=U.G.L,id=+Object.keys(U.S.sa).find(k=>U.S.sa[k].k==='pieges'&&L.etageDe(+k)===2),q=U.meilleurMuret(id),de=L.pas(),t=performance.now(),non=L.murer(2,q.l);return{bords:q.l.length,refus:non.length,de,a:L.pas(),ms:Math.round(performance.now()-t)}});
  await att(5000);
  await etape('gueule',async()=>{U.plan.fermer?U.plan.fermer():U.plan.actes.finir();await att(600);U.allerEtage(0);await att(900);U.actes.ouvrirGueule();return images(4)});
  await att(7000);
  await etape('premier raid',async()=>Object.assign({intrus:U.G.N&&U.G.N.h?U.G.N.h.length:null},await images(4)));
  await att(3000);
 }
 await etape('partie',async()=>{U.remplacer(JSON.parse(PARTIE_ESSAI));await att(400);while(U.pleinOuvert())U.actes.finPlein();U.S.tm.raid=1e9;return{monstres:U.S.mons.length,or:Math.floor(U.S.or)}});
 await att(6000);
 await etape('repos',()=>images(4));
 await att(4000);
 await etape('construire',async()=>{U.plan.ouvrir({tab:'pieges'});return{}});
 await att(9000);
 await etape('raid',async()=>{U.plan.fermer?U.plan.fermer():U.plan.actes.finir();await att(300);U.G.lancerRaid(false);return{intrus:U.G.N&&U.G.N.h?U.G.N.h.length:null}});
 await att(9000);
 await etape('raid images',()=>images(4));
 await att(8000);
 await etape('fin',async()=>({raid:!!U.G.N}));
 await etape('icloud partie',async()=>{U.sauver(1);await att(3000);const a=await PORTEUR.natif('Donjon','nuageLire',{});return{places:Object.keys(a.valeurs).map(k=>[k,a.valeurs[k].length]),dit:U.garde.ligne().replace(/<[^>]+>/g,' ').slice(0,160)}});
 if(!PORTEUR.boutique)return;
 /* la version de la boutique : la page des réglages, ce que le jeu sait de toi, puis tout effacer. Et rien n'est allé chercher quoi que ce soit dehors */
 const texte=()=>document.getElementById('feuille').innerText.replace(/\s+/g,' ');
 for(let i=0;i<30&&U.G.N;i++)await att(1000);while(U.pleinOuvert())U.actes.finPlein();
 await etape('reglages',async()=>{U.actes.reglages();await att(800);document.getElementById('effacer').scrollIntoView({block:'center'});return{moments:!!U.vitrine,dit:texte().slice(-200)}});
 await att(5000);
 await etape('sait de toi',async()=>{U.actes.secret();await att(300);return{dit:texte().slice(0,120),dehors:performance.getEntriesByType('resource').map(e=>e.name).filter(n=>!n.startsWith(location.origin)&&!/^(data|blob):/.test(n))}});
 await att(5000);
 await etape('effacer',async()=>{sessionStorage.setItem('essai-efface','1');U.actes.reglages();await att(500);U.actes.effacer();await att(400);document.getElementById('effacer').scrollIntoView({block:'center'});await att(4500);U.actes.effacerOui();return{}});
})();
})();
