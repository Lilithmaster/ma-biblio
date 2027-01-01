// Assemble et chiffre la liste. Le code vient de la variable CODE, jamais de la ligne de commande.
// CODE=... node outils/publier.mjs books.json livres.txt sorties.txt idees.txt AAAA-MM-JJTHH:MM corrections.json
// corrections.json = {sagas:{nom normalisé:nom retenu}, livres:{id:{s,n}}, non:{saga normalisée:[tomes dont il ne veut pas]}} : réunit les sagas que Goodreads nomme de plusieurs façons.
// Les .txt sont les exports de la base : un objet JSON {id,data} par ligne (fichier vide accepté).
import{readFileSync as lis,writeFileSync as ecris}from'fs';import{webcrypto as c,createHash}from'crypto';
const[,,fb,fl,fs,fi,at,fc]=process.argv,code=(process.env.CODE||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
if(code.length!==16)throw Error('CODE absent ou incomplet');
if(!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(at||''))throw Error('date attendue : AAAA-MM-JJTHH:MM');
const docs=f=>lis(f,'utf8').split('\n').filter(l=>l.trim().startsWith('{')).map(l=>JSON.parse(l)).filter(o=>o.id&&o.data).map(o=>({...o.data,id:o.id}));
const m=new Map(JSON.parse(lis(fb,'utf8')).map(b=>[b.id,b]));for(const d of docs(fl))m.set(d.id,{...(m.get(d.id)||{}),...d});
if(!fc)throw Error('corrections.json manquant');const C=JSON.parse(lis(fc,'utf8')),N=s=>String(s||'').toLowerCase().replace(/œ/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const livres=[...m.values()].filter(b=>b.t&&b.st).map(({c,v,maj,...b})=>({...b,...(C.sagas[N(b.s)]?{s:C.sagas[N(b.s)]}:{}),...(C.livres[b.id]||{})})),sorties=docs(fs),idees=docs(fi);
if(livres.length<800)throw Error('liste trop courte ('+livres.length+'), rien publié');
const clair=JSON.stringify({at,livres,sorties,idees,non:C.non||{}}),sel=c.getRandomValues(new Uint8Array(16)),iv=c.getRandomValues(new Uint8Array(12)),tours=600000,b=x=>Buffer.from(x).toString('base64');
const k=await c.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:sel,iterations:tours},await c.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt']);
const data=b(await c.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(clair)));
ecris(new URL('../donnees.json',import.meta.url),JSON.stringify({v:createHash('sha256').update(data).digest('hex').slice(0,16),tours,sel:b(sel),iv:b(iv),data}));
console.log(livres.length+' livres, '+sorties.length+' sorties, '+idees.length+' idées, chiffrés.');
