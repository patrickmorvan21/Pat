/* La clé d'Apple, sans jamais l'afficher. Quatre usages, tous lancés par GitHub :
   - node outils/apple.mjs ouvrir : dit, avant de réserver un Mac, si les quatre secrets sont là et si la clé ouvre bien la fiche du jeu ;
   - node outils/apple.mjs icloud : autorise iCloud pour l'identifiant du jeu, si ce n'est pas déjà fait ;
   - node outils/apple.mjs ranger <fichier> : écrit la clé au propre, même si une ligne a sauté en la copiant ;
   - node outils/apple.mjs attendre <numéro> : suit la version envoyée jusqu'à ce qu'elle soit prête dans TestFlight. */
import {createPrivateKey,sign} from 'node:crypto';
import {writeFileSync,appendFileSync} from 'node:fs';

const APPLI='fr.donjonvivant.jeu',API='https://api.appstoreconnect.apple.com/v1/';
const {ASC_KEY_ID='',ASC_ISSUER_ID='',ASC_KEY_P8='',APPLE_TEAM_ID='',GITHUB_OUTPUT,GITHUB_STEP_SUMMARY}=process.env;
const dire=(ton,titre,texte)=>{console.log(`::${ton} title=${titre}::${texte}`);if(GITHUB_STEP_SUMMARY)appendFileSync(GITHUB_STEP_SUMMARY,texte+'\n')};
const sortie=(k,v)=>{if(GITHUB_OUTPUT)appendFileSync(GITHUB_OUTPUT,`${k}=${v}\n`)};

function propre(){
 const s=ASC_KEY_P8.replace(/\\n/g,'\n'),m=s.match(/-----BEGIN PRIVATE KEY-----([\s\S]*?)-----END PRIVATE KEY-----/);
 const c=(m?m[1]:s.replace(/-----[^-]*-----/g,'')).replace(/[^A-Za-z0-9+/=]/g,'');
 const pem=`-----BEGIN PRIVATE KEY-----\n${(c.match(/.{1,64}/g)||[]).join('\n')}\n-----END PRIVATE KEY-----\n`;
 try{createPrivateKey(pem)}catch{throw Error(`La clé collée dans ASC_KEY_P8 est incomplète (${c.length} signes lus, il en faut environ 200). Il faut recopier tout le fichier .p8.`)}
 return pem;
}
function jeton(){
 const b=x=>Buffer.from(JSON.stringify(x)).toString('base64url'),t=Math.floor(Date.now()/1000);
 const corps=b({alg:'ES256',kid:ASC_KEY_ID.trim(),typ:'JWT'})+'.'+b({iss:ASC_ISSUER_ID.trim(),iat:t-30,exp:t+900,aud:'appstoreconnect-v1'});
 return corps+'.'+sign('sha256',Buffer.from(corps),{key:propre(),dsaEncoding:'ieee-p1363'}).toString('base64url');
}
async function lire(chemin,envoi){
 const r=await fetch(API+chemin,{method:envoi?'POST':'GET',headers:{Authorization:'Bearer '+jeton(),...(envoi&&{'Content-Type':'application/json'})},body:envoi&&JSON.stringify(envoi)}),j=await r.json().catch(()=>({}));
 if(!r.ok)throw Object.assign(Error(`Apple répond ${r.status} : ${(j.errors||[]).map(e=>e.detail||e.title).join(' ; ').slice(0,400)||'sans explication'}`),{code:r.status});
 return j;
}
async function fiche(){
 const j=await lire(`apps?filter[bundleId]=${APPLI}&fields[apps]=name,bundleId&limit=5`),a=(j.data||[]).find(x=>x.attributes.bundleId===APPLI);
 if(!a)throw Error(`La clé marche, mais elle ne voit pas la fiche ${APPLI}.`);
 return a;
}

const [,,quoi,x]=process.argv;
if(quoi==='ouvrir'){
 const manque=Object.entries({ASC_KEY_ID,ASC_ISSUER_ID,ASC_KEY_P8,APPLE_TEAM_ID}).filter(([,v])=>!v.trim()).map(([k])=>k);
 if(manque.length){dire('notice','Clé',`Rien n'est envoyé à Apple : il manque ${manque.join(', ')}.`);sortie('pretes','non')}
 else try{const a=await fiche();dire('notice','Clé',`La clé ouvre bien la fiche « ${a.attributes.name} ».`);sortie('pretes','oui')}
 catch(e){dire('error','Clé',e.message);sortie('pretes','non');process.exitCode=1}
}else if(quoi==='icloud'){
 const id=((await lire(`bundleIds?filter[identifier]=${APPLI}&limit=20`)).data||[]).find(d=>d.attributes.identifier===APPLI);
 if(!id)throw Error(`L'identifiant ${APPLI} n'est pas visible avec cette clé.`);
 const la=((await lire(`bundleIds/${id.id}/bundleIdCapabilities`)).data||[]).some(c=>c.attributes.capabilityType==='ICLOUD');
 if(!la)await lire('bundleIdCapabilities',{data:{type:'bundleIdCapabilities',attributes:{capabilityType:'ICLOUD',settings:[{key:'ICLOUD_VERSION',options:[{key:'XCODE_6'}]}]},relationships:{bundleId:{data:{type:'bundleIds',id:id.id}}}}});
 dire('notice','iCloud',la?`iCloud était déjà autorisé pour ${APPLI}.`:`iCloud est maintenant autorisé pour ${APPLI}.`);
}else if(quoi==='ranger'){
 writeFileSync(x,propre(),{mode:0o600});
}else if(quoi==='attendre'){
 const a=await fiche(),fin=Date.now()+25*6e4;let vu='';
 for(;;){
  const b=((await lire(`builds?filter[app]=${a.id}&filter[version]=${x}&fields[builds]=version,processingState,expirationDate&limit=1`)).data||[])[0],e=b?b.attributes.processingState:'ABSENTE';
  if(e!==vu)console.log(new Date().toISOString().slice(11,19),vu=e);
  if(e==='VALID'){dire('notice','TestFlight',`La version 1.0 (${x}) est prête dans TestFlight, jusqu'au ${(b.attributes.expirationDate||'').slice(0,10)}.`);break}
  if(e==='INVALID'||e==='FAILED'){dire('error','TestFlight',`Apple a refusé la version 1.0 (${x}) : ${e}.`);process.exitCode=1;break}
  if(Date.now()>fin){dire('warning','TestFlight',`La version 1.0 (${x}) est encore chez Apple (${e}).`);break}
  await new Promise(r=>setTimeout(r,3e4));
 }
}else{console.error('ouvrir, icloud, ranger ou attendre');process.exitCode=2}
