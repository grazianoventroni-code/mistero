/* ============================================================================================
   IL FINALE (dal tram a FINE), secondo storia/traccia-principale.md (14 dic).
   Firenze: f-tramvia -> f-piazza (la Poliziotta) -> f-chiostro (Marty) <-> f-scale <-> f-salarossa -> f-arazzo
            f-segnatura -> f-bibl-fuori -> f-biblioteca (MacGyver) -> f-montacarichi -> f-libro
   Casentino: f-viaggio (Panda) -> f-borgo (Indiana) -> f-meccanismo -> f-cimitero -> f-lapidi -> f-busti -> f-ora -> f-manoscritto
   Mugello: f-stazione -> f-treno -> f-arrivo-treno -> f-chiesa-fuori -> f-chiesa -> f-rosone -> f-cripta -> f-schermi
   Fine: f-trasf -> f-guida -> f-baita -> FINE
   Stato salvato in window.__C2.f. Prova da link: ?f-piazza, ?f-schermi, ...
   ============================================================================================ */
(window.__ext=window.__ext||[]).push(function(A){
"use strict";
const M=A.motore;if(!M)return;
const {registraScena,sfx,Dialogo,VOCI}=M,{g,W,H,R,txt,ell,mkImg,CHARS,loadChar,setHint,fadeTo,scenes}=A;

Object.assign(VOCI,{
  poliziotta:{sx:'f',f0:275,forma:'triangle',cps:28,mod:.10,tp:1.15,tr:1,col:'#9db4f0'},
  'marty-mcfly-ritorno-al-futuro':{sx:'m',f0:205,forma:'square',cps:33,mod:.20,tp:1.1,tr:1.1,col:'#f0a070'},
  macgyver:{sx:'m',f0:140,forma:'triangle',cps:29,mod:.08,tp:.9,tr:1,col:'#a8d890'},
  'indiana-jones':{sx:'m',f0:118,forma:'sawtooth',cps:27,mod:.10,tp:.75,tr:.95,col:'#d8a860'},
  'controllore-del-treno':{sx:'m',f0:130,forma:'sawtooth',cps:26,mod:.06,tp:.8,tr:.92,col:'#c8b0d8'},
  neo:{sx:'m',f0:105,forma:'triangle',cps:22,mod:.03,tp:.6,tr:.85,col:'#70f0a0'}});

/* ---------------- attrezzi comuni ---------------- */
const St=()=>{const c=window.__C2||(window.__C2={});return c.f||(c.f={})};
const pausa=s=>new Promise(r=>{let t=s*1000/(window.__VEL||1),l=performance.now();const iv=setInterval(()=>{const n=performance.now();if(!window.__PAUSA)t-=n-l;l=n;if(t<=0){clearInterval(iv);r()}},30)});
const IM={},img=p=>IM[p]||(IM[p]=mkImg(p)),scn=n=>img('img/scene/'+n+'.png'),emb=n=>img('img/emb/'+n+'.png');
const ok=i=>i&&i.complete&&i.naturalWidth>0;
const bg=(n,gg=g)=>{const i=scn(n);if(ok(i))gg.drawImage(i,0,0,W,H);else R(0,0,W,H,'#05070c')};
const zoomBg=(gg,n,k,cx=.5,cy=.5)=>{const i=scn(n);if(!ok(i)){R(0,0,W,H,'#05070c');return}gg.drawImage(i,-(W*k-W)*cx,-(H*k-H)*cy,W*k,H*k)};
const zoomBg2=(gg,n,k)=>{const i=scn(n);if(ok(i))gg.drawImage(i,-(W*k-W)*.5,-(H*k-H)*.5,W*k,H*k)};
const dentro=(x,y,r)=>x>=r[0]&&x<r[0]+r[2]&&y>=r[1]&&y<r[1]+r[3];
const velo=(a,c='#000')=>{if(a<=0)return;g.save();g.globalAlpha=Math.min(1,a);R(0,0,W,H,c);g.restore()};
const COL={NICK:'#e8dfc0',LARA:'#9fd6d0',NEO:'#70f0a0',MARTY:'#f0a070',MACGYVER:'#a8d890',INDIANA:'#d8a860',CONTROLLORE:'#c8b0d8',PRETE:'#d9b98a'};
const CHI={NICK:s=>s.giocatore,LARA:s=>s.attori.donna,NEO:s=>s.attori.neo,PRETE:s=>s.attori.prete,MARTY:s=>s.attori['marty-mcfly-ritorno-al-futuro'],
  MACGYVER:s=>s.attori.macgyver,INDIANA:s=>s.attori['indiana-jones'],CONTROLLORE:s=>s.attori['controllore-del-treno']};
/* battuta: se il personaggio e' in scena parla lui, altrimenti (primi piani) solo il nome sotto lo schermo */
function parla(s,chi,testo){const a=CHI[chi]&&CHI[chi](s),vivo=a&&a.visibile!==false;
  return s.dici(vivo?a:null,testo,{frontale:false,nome:chi,colore:COL[chi]})}
async function dialogo(s,righe){const tok=s.tok;for(const [chi,t] of righe){if(s.tok!==tok)return;await parla(s,chi,t);await pausa(.25)}}
const vai=(s,id,arr)=>{s.uscendo=true;setHint('');const d=scenes[id];s.vaiScena(id,arr||(d&&d.cfg&&d.cfg.partenza?Object.assign({},d.cfg.partenza):undefined))};
/* suoni registrati: quelli a ciclo si fermano cambiando scena */
let CICLI_ATTIVI=[];
const suono=(n,v)=>{if(!window.finSuono)return()=>{};const f=window.finSuono(n,v);CICLI_ATTIVI.push(f);return f};
const zittisci=()=>{for(const f of CICLI_ATTIVI)f();CICLI_ATTIVI=[]};
const libro=()=>{const S=A.S;if(S&&S.inv&&!S.inv.includes('book')){S.inv.unshift('book');S.bookOpen=true;A.refreshInv&&A.refreshInv()}};
const ha=id=>A.S.inv.includes(id);
const dai=id=>{if(!ha(id))A.giveItem(id)};
const togli=id=>{if(ha(id))A.removeItem(id)};
/* glitch muto: strisce dell'immagine che scorrono di lato */
function glitch(k){if(k<=0)return;const c=g.canvas,f=c.width/W;g.save();g.imageSmoothingEnabled=false;
  for(let i=0;i<8;i++){const y=Math.floor(Math.random()*H),h=2+Math.floor(Math.random()*9),off=Math.round((Math.random()-.5)*22*k);
    g.drawImage(c,0,y*f,c.width,Math.max(1,Math.min(h,H-y)*f),off,y,W,Math.min(h,H-y))}
  g.restore()}

/* (21 dic) pioggia vera nelle scene all'aperto del finale e sui finestrini del treno: stessa texture illustrata del gioco (fx_pioggia_r4), strati di scala e velocita' diverse, additiva.
   (x0,y0)-(x1,y1) = riquadro, n = quanta, speed = velocita' di caduta, a = intensita', slant = deriva laterale, rot = inclinazione delle strisce (rad) */
function pioggia(gg,x0,y0,x1,y1,n,speed,a,time,slant=.27,rot=0){const im=emb('fx_pioggia_r4');
  gg.save();gg.beginPath();gg.rect(x0,y0,x1-x0,y1-y0);gg.clip();
  if(!ok(im)){gg.restore();return}
  gg.globalCompositeOperation='lighter';gg.imageSmoothingEnabled=false;
  const mg=rot?Math.max(x1-x0,y1-y0)*.4:0;
  if(rot){const cx=(x0+x1)/2,cy=(y0+y1)/2;gg.translate(cx,cy);gg.rotate(rot);gg.translate(-cx,-cy)}
  const k=Math.min(1.4,.55+n/240),L=[[64,1,1,.0],[96,1.7,.9,.37],[44,.75,.9,.71],[80,1.3,.8,.53],[56,2.1,.7,.19]];
  for(const [sz,vm,ia,ph] of L){const dy=((time*speed*vm*.9+ph*sz*7)%sz+sz)%sz,dx=(((-time*speed*vm*.9*slant)-ph*sz*3)%sz+sz)%sz;
    gg.globalAlpha=Math.min(1,a*2.1*ia*k);
    for(let yy=y0-mg-sz+dy;yy<y1+mg;yy+=sz)for(let xx=x0-mg-sz+dx;xx<x1+mg;xx+=sz)gg.drawImage(im,Math.round(xx),Math.round(yy),sz,sz)}
  gg.restore()}
const freccetta=(x,y)=>{for(let i=0;i<3;i++)R(x-2+i,y-i,1,i*2+1,'#e8dfc0')};
/* registrazione di una scena del finale: musica, libro, pulizia */
function scena(cfg){
  const e=cfg.entra,u=cfg.aggiorna;
  cfg.suggerimento='';cfg.senzaEtichette=true;
  if(cfg.pioggia>0&&!cfg.alChiuso){const so=cfg.sopra,pw=cfg.pioggia;   // (21 dic) all'aperto piove davvero, non solo nel disegno
    cfg.sopra=function(gg,st){so&&so.call(this,gg,st);pioggia(gg,0,0,W,H,Math.floor(22+pw*45),135,.07+pw*.07,A.now())}}
  if(!cfg.ambiente)cfg.ambiente={stanza:.2,vento:0,foglie:0,aria:0,pioggia:cfg.pioggia||0,fuoco:0};
  cfg.entra=function(s){window.__finale.ora=cfg.id;zittisci();libro();s.tok=(s.tok||0)+1;s.uscendo=false;s.tema=cfg.tema;s.t0=0;if(!cfg.tema&&A.musicStop)A.musicStop(1.5);   /* (17 dic) scena senza musica: ferma quella della scena prima */
    document.getElementById('bHint').style.display='none';A.setRain&&A.setRain(cfg.pioggia||0,!!cfg.alChiuso);
    return e&&e(s)};
  cfg.aggiorna=function(s,dt){if(s.tema)A.musicStart(s.tema,3);u&&u(s,dt)};
  return registraScena(cfg)}
/* primo piano / enigma: niente camminata, si tocca */
function primo(c){
  return scena({id:c.id,tema:c.tema,pioggia:c.pioggia,alChiuso:true,attori:c.attori,rif:c.rif,area:[[0,0],[2,0],[2,2],[0,2]],inventario:!!c.inventario,dropItem:c.dropItem,
    disegnaSfondo(gg,s){c.disegna(gg,s);},
    sopra(gg,s){c.sopra&&c.sopra(gg,s);if(c.indietro){ui9('ui_indietro_r1',2,H-13,48,12);txt('INDIETRO',14,H-9,'#f4e2b0')}},
    giu(s,x,y){if(Dialogo.cor){Dialogo.tocca();return}if(s.occupato||s.uscendo||Dialogo.scelteEl)return;
      if(c.indietro&&x<48&&y>H-14){sfx.clic();c.indietro(s);return}
      if(c.premi&&c.premi(s,x,y))return;
      if(c.tocco)s.sequenza(async()=>{await c.tocco(s,x,y)})},
    muovi:c.muovi?((s,x,y)=>c.muovi(s,x,y)):undefined,su:c.su?((s,x,y)=>c.su(s,x,y)):undefined,
    entra:c.entra,aggiorna:c.aggiorna})}
/* filmato: inquadrature in fila, con eventuali battute; SALTA le salta tutte */
function film(c){
  const F={t:0,i:0,run:false};
  const sc=scena({id:c.id,tema:c.tema,pioggia:c.pioggia,attori:c.attori,rif:c.rif,area:[[0,0],[2,0],[2,2],[0,2]],
    canSkip:()=>F.run,skip(s){if(!F.run)return;F.run=false;s.tok++;Dialogo.azzera();c.fine(s)},
    disegnaSfondo(gg,s){const p=c.passi[F.i];if(p)p.disegna(gg,F.t,s)},
    giu(){if(Dialogo.cor)Dialogo.tocca()},
    aggiorna(s,dt){F.t+=dt},
    entra(s){F.i=0;F.t=0;F.run=true;const tok=s.tok,vivo=()=>s.tok===tok&&F.run;s.occupato=true;fadeTo(0,1.4);
      (async()=>{for(let i=0;i<c.passi.length;i++){if(!vivo())return;F.i=i;F.t=0;const p=c.passi[i];p.entra&&p.entra(s);
          await pausa(p.prima===undefined?1:p.prima);
          while(p.intero&&vivo()&&F.t<p.prima)await pausa(.1);   // l'animazione va vista tutta anche se il telefono rallenta
          for(const [chi,t] of p.righe||[]){if(!vivo())return;await parla(s,chi,t);await pausa(.3)}
          await pausa(p.dopo===undefined?1.5:p.dopo)}
        if(!vivo())return;F.run=false;c.fine(s)})()}});
  return sc}
/* Lara segue Nick a qualche passo */
function segui(s){const G=s.attori.donna,p=s.giocatore;if(!G||!p||s.occupato||G.visibile===false||G.state==='walk'||p.state==='walk')return;
  if(Math.hypot(G.x-p.x,G.y-p.y)>46){const pt=s.mappa.vicina(p.x+(G.x>p.x?22:-22),p.y+1);G.vaiA(pt[0],pt[1],false)}}
/* scena camminabile del finale */
function luogo(c){const u=c.aggiorna,e=c.entra;
  return scena(Object.assign({},c,{inventario:true,giocatore:c.giocatore||'protagonista-esterno',nomeGiocatore:'NICK',audioPassi:true,superficie:c.superficie||'pietra',
    aggiorna(s,dt){segui(s);u&&u(s,dt)},entra:e}))}
const GEO=(x,y,dir='S')=>({nome:'donna',etichetta:'LARA',x,y,dir,k:.9});

/* ---------------- oggetti nuovi dell'inventario ---------------- */
const CV={};
const tela=(k,w,h,f)=>{if(CV[k])return CV[k];const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return CV[k]=c};
const rr=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
A.ITEMS.scheda={name:'Scheda di inventario',spr:()=>'SCHEDA',zoom:2,
  ico:()=>({t:tela('scheda',11,13,c=>{rr(c,0,0,11,13,'#1c130d');rr(c,1,1,9,11,'#e8dcb4');for(const y of [3,5,7,9])rr(c,2,y,7,1,'#6a5434')}),sc:2}),
  paint:()=>{R(56,18,128,88,'#1c130d');R(58,20,124,84,'#e8dcb4');txt('COMUNE DI FIRENZE',86,25,'#4a3418');txt('ARAZZO - SALA ROSSA',82,34,'#4a3418');R(70,42,100,1,'#8a6c40');
    txt('AUTORE IGNOTO. VEDI LE',70,47,'#2a1c0c');txt('CARTE ALLA NAZIONALE.',73,55,'#2a1c0c');R(70,63,100,1,'#8a6c40');
    txt('LA TORRE MERLATA VEGLIA,',66,68,'#6a3418');txt('LA TORCIA ARDE E LA',78,76,'#6a3418');txt('COLOMBA VOLA: TANTI NE',70,84,'#6a3418');txt('CONTI, TANTI NE SCRIVI.',67,92,'#6a3418');return true},
  text:()=>"La scheda dell'arazzo: autore ignoto, vedi le carte alla Biblioteca Nazionale. Sotto, a matita: «Dove la torre veglia, la torcia arde e la colomba vola: tanti ne conti, tanti ne scrivi.» Torri merlate, torce, colombe: tre numeri, in quest'ordine. Contali sull'arazzo e inseriscili nel contatore dell'archivio, da Marty, nel chiostro."};
/* (20 dic) il volume preso dalla bilancia: se e' quello piu' pesante, nel montacarichi fa da contrappeso */
A.ITEMS.volume={name:'Volume',spr:()=>'VOLUME',zoom:1,
  ico:()=>{const n=((St().volIdx||0)%6),i=emb('fo_libro'+n+'_r1');return {t:tela('volume'+n+(ok(i)?'1':'0'),14,14,c=>{c.imageSmoothingEnabled=true;if(ok(i))c.drawImage(i,0,3,14,8);else rr(c,1,3,12,8,'#6a3a1c')}),sc:2}},
  paint:()=>{const n=((St().volIdx||0)%6),i=emb('fo_libro'+n+'_r1');if(ok(i)){g.save();g.imageSmoothingEnabled=false;g.drawImage(i,72,40,96,Math.round(96*i.naturalHeight/i.naturalWidth));g.restore()}return true},
  text:()=>"Un volume della Nazionale. Se è quello rilegato col piombo, nel montacarichi farà da contrappeso. Lo trascino sul piatto."};
A.ITEMS.ruota={name:'Ruota col simbolo',spr:()=>'RUOTA',zoom:1,
  ico:()=>{const i=emb('fin_ruota');return {t:ok(i)?tela('ruota',14,14,c=>{c.imageSmoothingEnabled=false;c.drawImage(i,0,0,14,14)}):tela('ruota0',14,14,c=>rr(c,2,2,10,10,'#b08030')),sc:2}},
  paint:()=>{const i=emb('fin_ruota');if(ok(i))g.drawImage(i,88,28,64,64);return true},
  text:()=>"La ruota mancante dell'orologio. Al centro, il nodo del libro."};
A.ITEMS.manoscritto={name:'Pergamena',spr:()=>'MANO',zoom:1,
  ico:()=>({t:tela('pergamena',13,12,c=>{rr(c,2,1,9,10,'#efe0b8');rr(c,0,0,3,12,'#b08a58');rr(c,10,0,3,12,'#b08a58');rr(c,1,1,1,10,'#dcc090');rr(c,11,1,1,10,'#dcc090');for(const y of [3,5,7])rr(c,4,y,5,1,'#7a6038');rr(c,10,5,3,2,'#8a2a20')}),sc:2}),
  paint:()=>{bg('fin-pergamena');return true},
  text:()=>"La pergamena di Saverio: indica San Pietro a Casaglia, ed è la chiave per leggere il libro blu. In fondo: «La luce della grande rosa infiamma l'ottone. Là dove nasce il giorno, per primo. Poi nel cielo alto, dove il sole non ha ombra. Poi dove il giorno muore. E infine il buio, ai piedi di tutto.»"};
/* (19 dic) graffetta di MacGyver: serve a fermare le braccia rotte della bilancia */
emb('fo_drappo_rosone_r4');emb('fin_graffetta_r2');emb('fx_bagliore_candela_r1');emb('fin_graffetta_aperta_r2');   /* caricata subito: l'icona dell'inventario si disegna una volta sola */
A.ITEMS.graffetta={name:'Graffetta',spr:()=>'GRAFFETTA',zoom:1,
  ico:()=>{const i=emb('fin_graffetta_r2');return {t:tela('graffetta'+(ok(i)?'1':'0'),14,14,c=>{c.imageSmoothingEnabled=true;if(ok(i)){c.drawImage(i,0,0,14,14)}else rr(c,5,2,4,10,'#b8bdc4')}),sc:2}},
  paint:()=>{const i=emb('fin_graffetta_r2');if(ok(i)){g.save();g.imageSmoothingEnabled=false;g.drawImage(i,84,24,72,72);g.restore()}return true},
  text:()=>"Una graffetta di metallo. Aperta, può bloccare un meccanismo che balla."};

/* ================= 1. LA TRAMVIA ================= */
film({id:'f-tramvia',tema:'fin-piazza',pioggia:0,
  passi:[
    {disegna:(gg,t)=>zoomBg(gg,'fin-duomo',1.02+Math.min(.2,t*.025),.55,.35),prima:4,dopo:0},   // (16 dic) dal tram si passa al centro: solo la cupola, senza battute
    {disegna:(gg,t)=>zoomBg(gg,'firenze-palazzo-vecchio',1.28-Math.min(.28,t*.03),.55,.2),prima:2,
     righe:[['LARA','Palazzo Vecchio. Se quel nodo ha una storia, qualcuno lì dentro la conosce.'],['NICK','Come fai a esserne sicura?'],['LARA','Certe cose le so.']],dopo:1}],
  fine:s=>vai(s,'f-piazza',{x:26,y:116,dir:'E'})});

/* ================= 2. LA PIAZZA E LA POLIZIOTTA ================= */
async function poliziotta(s,a,p){const f=St();
  if(f.polizia===undefined){
    await s.dici(a,'Un momento. Prima di entrare, una domanda.',{frontale:false});
    await s.dici(a,'Dove andreste, se nessuno vi ci mandasse?',{frontale:false});
    const i=await s.scegli(['A casa.','Al mare.','Non lo so.']);f.polizia=i;
    await parla(s,'NICK',['A casa.','Al mare.','Non lo so.'][i]);
    await s.dici(a,'Va bene. Qui vanno bene tutte.',{frontale:false});
    await s.dici(a,'È l\'unica domanda, qui, a cui nessuno ha scritto la risposta. Tenetevela.',{frontale:false});
    await parla(s,'NICK','Scritta? E le altre chi le scrive?');
    await s.dici(a,'Prego. Il portone è aperto.',{frontale:false})}
  else await s.dici(a,'Prego. Il portone è aperto.',{frontale:false});
  if((await s.scegli(['E lei che ci fa qui?','Arrivederci.']))===0){
    await parla(s,'NICK','E lei che ci fa qui?');
    await s.dici(a,'Sono di turno. Da quando, non saprei.',{frontale:false})}
  await cammina(s,[136,109],[150,110]);vai(s,'f-chiostro',{x:16,y:112,dir:'E'})}
/* (16 dic) dopo aver parlato Nick e Lara si avviano da soli, senza bisogno di tocchi */
async function cammina(s,n,l,dir='N'){const p=s.giocatore,G=s.attori.donna,tok=s.tok;await pausa(.3);
  await Promise.all([p.vaiA(n[0],n[1],false,dir),G&&G.visibile!==false?G.vaiA(l[0],l[1],false,dir):0]);p.dir=dir;await pausa(.25);
  if(s.tok!==tok)await new Promise(()=>{})}
function soloLibro(){if(!A.S||St().invPulito)return;St().invPulito=1;A.S.inv=['book'];A.refreshInv&&A.refreshInv()}   // (20 dic) dopo il tram in inventario resta solo il libro
luogo({id:'f-piazza',tema:'fin-piazza',sfondo:'img/scene/firenze-palazzo-vecchio.png',
  partenza:{x:26,y:116,dir:'E'},attori:[GEO(14,113,'E'),{nome:'poliziotta',etichetta:'POLIZIOTTA',x:170,y:111,dir:'S'}],
  area:[[22,108],[222,108],[238,119],[2,119]],rif:[114,1.25],
  uscite:[{nome:'PALAZZO VECCHIO',rect:[126,82,22,24],cammina:{x:136,y:109,dir:'N'},verso:'f-chiostro',arrivo:{x:16,y:112,dir:'E'},
    chiusa:()=>St().polizia===undefined,testoChiusa:'La poliziotta mi sta guardando. Prima sentiamo che cosa vuole.'}],
  punti:[{nome:'LOGGIA',rect:[158,70,48,34],cammina:{x:188,y:109,dir:'N'},usa:async s=>parla(s,'NICK','Statue ferme da secoli. Loro non hanno nessuno da raggiungere.')},
    {nome:'TORRE',rect:[108,6,28,48],cammina:{x:120,y:112,dir:'N'},usa:async s=>parla(s,'NICK','Un orologio con due lancette. Il mio, quello del sogno, ne aveva una sola.')}],
  parla:{poliziotta:poliziotta,donna:async s=>parla(s,'LARA',St().polizia===undefined?'Non l\'ho mai vista, quella. E qui conosco tutti.':'Entriamo. È di qua.')},
  entra(s){fadeTo(0,1.2);const f=St();soloLibro();if(!f.arrivoPiazza){f.arrivoPiazza=1;s.sequenza(async()=>{await pausa(.6);await dialogo(s,[['NICK','Il nodo del libro... qui qualcuno deve sapere che cos\'è.'],['LARA','Palazzo Vecchio. È di qua, seguimi.']]);
    if(f.polizia===undefined){const p=s.giocatore,a=s.attori.poliziotta;await cammina(s,[146,112],[128,113],'E');p.guardaVerso(a.x,a.y);a.guardaVerso(p.x,p.y);await poliziotta(s,a,p)}})}}});

/* ================= 3. IL CHIOSTRO E MARTY ================= */
/* (16 dic) il prete in ombra, come nel bar: sagoma scura, appena piu' chiara la testa */
let SCURO=null;
function atlanteScuro(c){if(SCURO)return SCURO;const v=document.createElement('canvas');v.width=c.img.naturalWidth;v.height=c.img.naturalHeight;const x=v.getContext('2d');
  x.drawImage(c.img,0,0);x.globalCompositeOperation='source-atop';
  for(let y=0;y<v.height;y+=c.h){x.fillStyle='rgba(6,7,11,.66)';x.fillRect(0,y,v.width,Math.round(c.h*.3));x.fillStyle='rgba(6,7,11,.86)';x.fillRect(0,y+Math.round(c.h*.3),v.width,c.h-Math.round(c.h*.3))}
  v.naturalWidth=v.width;v.naturalHeight=v.height;v.complete=true;return SCURO=v}
function inOmbra(a){loadChar('prete').then(c=>{if(c.ready)a.c=Object.assign({},c,{img:atlanteScuro(c)})})}
async function marty(s,a,p){const f=St();
  if(!f.scheda){
    await dialogo(s,[['MARTY','Ehi. Lavoro in Comune, archivio delle opere. Cercate qualcuno?'],['NICK','L\'arazzo della Sala Rossa. C\'è un nodo, nell\'angolo.'],
      ['MARTY','Un nodo? Mai notato. Aspettate, l\'inventario ce l\'ho qui.'],['MARTY','Ecco la scheda: «Autore ignoto. Vedi le carte alla Nazionale».'],
      ['NICK','E come le otteniamo, quelle carte?'],
      ['MARTY','Alla Biblioteca Nazionale ogni volume ha una segnatura: tre numeri, come l\'indirizzo di uno scaffale. Senza, non vi portano niente.'],
      ['MARTY','Sulla scheda non c\'è scritta. Ma sotto il timbro, a matita, qualcuno ha lasciato una frase. Leggetela bene.'],
      ['MARTY','Torri merlate, torce, colombe: tre cose, tre numeri, in quest\'ordine. Contatele sull\'arazzo, poi tornate qui: la segnatura si inserisce nel contatore dell\'archivio.']]);
    f.scheda=1;dai('scheda');
    const P=s.attori.prete;if(P&&P.visibile!==false){P.visibile=false;f.preteVia=1;await dialogo(s,[['NICK','In quell\'angolo c\'era un uomo, di spalle.'],['LARA','Non c\'era nessuno, Nick.']])}
    await parla(s,'LARA','Torniamo su a contare: torri merlate, torce, colombe.');await cammina(s,[44,102],[60,103]);St().su=1;vai(s,'f-scale');return}   // (17 dic) la prima volta si va dritti all'arazzo
  await parla(s,'MARTY','Allora, li avete i tre numeri? Torri merlate, torce, colombe.');
  if((await s.scegli(['Sì, li scrivo.','Torno a contare sull\'arazzo.']))===0)vai(s,'f-segnatura');
  else{await cammina(s,[44,102],[60,103]);St().su=1;vai(s,'f-scale')}}
luogo({id:'f-chiostro',tema:null,alChiuso:true,sfondo:'img/scene/firenze-chiostro.png',
  partenza:{x:16,y:112,dir:'E'},attori:[GEO(30,104,'E'),{nome:'marty-mcfly-ritorno-al-futuro',etichetta:'MARTY',x:62,y:107,dir:'S'},{nome:'prete',etichetta:'UN UOMO',x:224,y:103,dir:'N',k:.95,nonToccabile:true}],
  area:[[4,101],[236,101],[238,119],[2,119]],ostacoli:[[[84,106],[142,106],[142,120],[84,120]]],rif:[112,1.35],
  uscite:[{nome:'PIAZZA',rect:[0,62,11,56],cammina:{x:6,y:112,dir:'W'},verso:'f-piazza',arrivo:{x:136,y:111,dir:'S'}}],
  punti:[{nome:'SCALE',rect:[26,48,32,52],cammina:{x:44,y:102,dir:'N'},usa:async s=>{St().su=1;vai(s,'f-scale')}},
    {nome:'FONTANA',rect:[96,60,36,44],cammina:{x:78,y:112,dir:'E'},usa:async s=>parla(s,'NICK','L\'acqua gira e torna sempre nella stessa vasca.')}],
  parla:{prete:async s=>parla(s,'NICK','Non si volta. Sta lì come se aspettasse.'),'marty-mcfly-ritorno-al-futuro':marty,
    donna:async s=>parla(s,'LARA',St().arazzo?'Quel ragazzo lavora in Comune. Chiediamo a lui.':'La Sala Rossa è in cima alle scale.')},
  entra(s){fadeTo(0,1.2);const f=St();inOmbra(s.attori.prete);
    s.attori['marty-mcfly-ritorno-al-futuro'].visibile=!!f.arazzo;s.attori.prete.visibile=!!f.arazzo&&!f.preteVia;
    if(f.daMarty){delete f.daMarty;const p=s.giocatore,M=s.attori['marty-mcfly-ritorno-al-futuro'];   // (21 dic) scesi dall'arazzo si va da soli da Marty
      s.sequenza(async()=>{await cammina(s,[46,111],[34,108],'E');p.guardaVerso(M.x,M.y);M.guardaVerso(p.x,p.y);await marty(s,M,p)});return}
    if(!f.chiostroVisto){f.chiostroVisto=1;s.sequenza(async()=>{await pausa(.5);await parla(s,'LARA','Le scale sono lì a sinistra. La Sala Rossa è al piano di sopra.');
      await cammina(s,[44,102],[60,103]);f.su=1;vai(s,'f-scale')})}
    else if(f.scheda&&!f.segnatura)s.sequenza(async()=>{await pausa(.8);await parla(s,'LARA','Marty aspetta i tre numeri: torri merlate, torce, colombe. Quando li abbiamo contati, parlagli.')})}});   // (18 dic) promemoria: i numeri si danno a Marty

/* ================= 4. LE SCALE ================= */
luogo({id:'f-scale',tema:null,alChiuso:true,sfondo:'img/scene/firenze-scalinata.png',
  partenza:{x:110,y:117,dir:'N'},attori:[GEO(134,116,'N')],area:[[60,119],[180,119],[142,89],[98,89]],orizzonte:50,rif:[115,1.4],
  entra(s){fadeTo(0,1.4);const su=!!St().su,p=s.giocatore,G=s.attori.donna;
    if(!su){p.x=112;p.y=91;p.dir='S';G.x=130;G.y=90;G.dir='S'}
    s.sequenza(async()=>{await Promise.all([p.vaiA(su?114:104,su?91:117,false),G.vaiA(su?128:136,su?90:116,false)]);await pausa(.2);
      vai(s,su?'f-salarossa':'f-chiostro',su?{x:220,y:113,dir:'W'}:{x:44,y:103,dir:'S'})})}});

/* ================= 5. LA SALA ROSSA ================= */
/* (16 dic) sprite disegnati (fogli Gemini, _strumenti/finale_oggetti.py): doppia risoluzione, pixel netti */
/* (18 dic) pannelli e pulsanti illustrati (_strumenti/ui_sprite.py): immagine tagliata in 9 parti, cosi' si adatta a ogni misura */
function ui9(n,x,y,w,h,b=3.5,gg=g){const i=emb(n);if(!ok(i)){return}const sw=i.naturalWidth,sh=i.naturalHeight,sb=Math.min(sw,sh)*.28;
  gg.save();gg.imageSmoothingEnabled=false;const X=[0,sb,sw-sb,sw],Y=[0,sb,sh-sb,sh],DX=[x,x+b,x+w-b,x+w],DY=[y,y+b,y+h-b,y+h];
  for(let r=0;r<3;r++)for(let c=0;c<3;c++)gg.drawImage(i,X[c],Y[r],X[c+1]-X[c],Y[r+1]-Y[r],DX[c],DY[r],DX[c+1]-DX[c],DY[r+1]-DY[r]);gg.restore()}
function og4(n,x,y,gg=g){const i=emb('fo_'+n+'_r4');if(!ok(i))return;gg.save();gg.imageSmoothingEnabled=false;gg.drawImage(i,x,y,i.naturalWidth/4,i.naturalHeight/4);gg.restore()}   // (19 dic) differenze illustrate a densita' 4x
function og(n,x,y,w,h,gg=g){const i=emb('fo_'+n+'_r1');if(!ok(i))return;gg.save();gg.imageSmoothingEnabled=false;gg.drawImage(i,x,y,w||i.naturalWidth/2,h||i.naturalHeight/2);gg.restore()}
/* (16 dic) disco appoggiato allo schienale della poltrona, cartoline stese sul pouf (_strumenti/sala_oggetti.py) */
function sul(gg,n,x,y){const i=emb(n);if(!ok(i))return;gg.save();gg.imageSmoothingEnabled=false;gg.drawImage(i,x,y,i.naturalWidth/2,i.naturalHeight/2);gg.restore()}
function cartoline(gg){sul(gg,'sala_pouf_r1',185,92.5);sul(gg,'sala_cartoline_r1',196,98.5)}   // lo sgabello sta davanti a chi gli passa dietro
function disco(gg){sul(gg,'sala_disco_r1',131.5,80.5)}
/* (18 dic) disco e cartoline in primo piano; il disco suona 4 secondi (Walk of Life, 0:12-0:16, dissolvenza in entrata e in uscita), le cartoline senza musica */
const SR_RIT={x:138,y:108,dir:'N'};
function srSfondo(){bg('firenze-sala-rossa_r2');velo(.78,'#05030a')}
function srImg(n,x,y,w,h){R(x+3,y+3,w,h,'rgba(0,0,0,.5)');const i=emb(n);if(ok(i)){g.save();g.imageSmoothingEnabled=false;g.drawImage(i,x,y,w,h);g.restore()}}
const DSC={pronto:false};
primo({id:'f-sr-disco',tema:null,disegna(){srSfondo();srImg('copertina_disco_r1',72,10,96,96)},
  indietro:s=>{zittisci();vai(s,'f-salarossa',SR_RIT)},
  entra(s){DSC.pronto=false;fadeTo(0,.8);s.sequenza(async()=>{await pausa(.5);suono('disco',.9);await dialogo(s,[['NICK','Un disco, con una chitarra d\'argento in copertina.'],['NICK','È quello che cercava il tipo del tram.']]);DSC.pronto=true;await pausa(3);if(DSC.pronto){DSC.pronto=false;vai(s,'f-salarossa',SR_RIT)}})},   // (20 dic) finita la musica e le frasi, un tocco sul disco chiude la finestra e si torna alla sala rossa
  async tocco(s,x,y){if(DSC.pronto){DSC.pronto=false;zittisci();sfx.clic();vai(s,'f-salarossa',SR_RIT)}}});
primo({id:'f-sr-cartoline',tema:null,disegna(){srSfondo();srImg('cartolina_budoni_r1',28,26,96,72);srImg('cartolina_nuoro_r1',140,12,64,96)},
  indietro:s=>vai(s,'f-salarossa',SR_RIT),
  entra(s){fadeTo(0,.8);s.sequenza(async()=>{await pausa(.5);await dialogo(s,[['NICK','Strano, due cartoline della Sardegna. Che ci fanno qui?'],['LARA','Qualcuno le avrà dimenticate.']]);await pausa(.6);vai(s,'f-salarossa',SR_RIT)})}});

luogo({id:'f-salarossa',tema:null,alChiuso:true,sfondo:'img/scene/firenze-sala-rossa_r2.png',superficie:'tappeto',
  partenza:{x:220,y:113,dir:'W'},attori:[GEO(230,111,'W')],area:[[118,103],[200,102],[236,108],[238,118],[110,118],[98,109]],rif:[102,1.4],
  oggetti:[{baseY:100,disegna(gg){disco(gg)}},{baseY:117,disegna(gg){cartoline(gg)}}],
  punti:[{nome:'ARAZZO',rect:[14,6,90,66],cammina:{x:110,y:110,dir:'W'},usa:async s=>vai(s,'f-arazzo')},
    {nome:'CARTOLINE',rect:[192,95,26,14],cammina:{x:190,y:112,dir:'E'},usa:async s=>vai(s,'f-sr-cartoline')},
    {nome:'DISCO',rect:[128,78,22,20],cammina:{x:138,y:108,dir:'N'},usa:async s=>vai(s,'f-sr-disco')},
    {nome:'USCITA',rect:[226,52,14,56],cammina:{x:232,y:110,dir:'E'},usa:async s=>{St().su=0;vai(s,'f-scale')}}],
  parla:{donna:async s=>parla(s,'LARA',St().arazzo?'Giù al chiostro. Lì passa sempre qualcuno del Comune.':'L\'arazzo grande, quello a sinistra. Guardalo da vicino.')},
  entra(s){fadeTo(0,1.2);const f=St();if(!f.salaVista){f.salaVista=1;s.sequenza(async()=>{await pausa(.5);await dialogo(s,[['LARA','Eccola. Da bambina mi ci perdevo, in quell\'arazzo.'],['NICK','Avviciniamoci.']])})}
    if(f.esci){delete f.esci;const G=s.attori.donna;G.x=136;G.y=112;G.dir='E';   // (16 dic) visto il simbolo, vanno all'uscita da soli
      s.sequenza(async()=>{await cammina(s,[232,110],[216,113],'E');f.su=0;vai(s,'f-scale')})}}});

/* ================= 6. L'ARAZZO ================= */
const AZ={g:0,conta:{torre:[],torcia:[],colomba:[]}};
/* riquadri (px logici) degli oggetti da contare sull'arazzo fin-arazzo_r2 */
const AZ_POS={torre:[[91,22,48,44],[140,50,25,48],[165,32,25,34]],torcia:[[45,68,15,24],[69,68,15,24],[114,71,15,22],[116,51,15,20],[176,58,15,20]],colomba:[[51,21,17,15],[79,34,18,15],[136,34,18,15],[148,22,17,15]]},AZ_CAMPANILE=[58,32,16,34];
primo({id:'f-arazzo',tema:null,
  disegna(gg){bg('fin-arazzo_r2');},
  sopra(){if(AZ.g>0)glitch(AZ.g)},   // (20 dic) il tasto «torna giu» e' tolto: toccato il simbolo si scende da soli
  aggiorna(s,dt){if(AZ.g>0)AZ.g=Math.max(0,AZ.g-dt*.55)},
  indietro:s=>{const f=St();if(f.scheda&&!f.segnatura){f.esci=1;f.daMarty=1;vai(s,'f-salarossa',{x:120,y:110,dir:'E'})}else vai(s,'f-salarossa',{x:120,y:110,dir:'W'})},   // (21 dic) indietro dopo aver contato: si scende e si va da Marty
  entra(s){AZ.g=0;AZ.conta={torre:[],torcia:[],colomba:[]};fadeTo(0,1.6);const f=St();if(f.scheda&&!f.segnatura)s.sequenza(async()=>{await pausa(.9);await parla(s,'LARA','Quante torri merlate ci sono? E quante torce, e quante colombe?')})},
  async tocco(s,x,y){const f=St();
    if(dentro(x,y,[202,86,22,20])){
      if(!f.arazzo){AZ.g=1.4;A.sting('glitch');await pausa(1.6);A.sting('simbolo');
        await dialogo(s,[['NICK','Il nodo. Quello del libro.'],['NICK','Hai visto? Si è mosso tutto.'],['LARA','Tranquillo. Poi passa.'],['NICK','Non ti sei spaventata?'],['LARA','...Avrei dovuto?']]);
        f.arazzo=1;await parla(s,'LARA','Scendiamo. Al chiostro qualcuno del Comune saprà chi l\'ha fatto.');
        f.esci=1;vai(s,'f-salarossa',{x:120,y:110,dir:'E'})}
      else if(f.scheda){await parla(s,'LARA','Contate, poi scendiamo da Marty.');f.esci=1;f.daMarty=1;vai(s,'f-salarossa',{x:120,y:110,dir:'E'})}
      else await parla(s,'NICK','Lo stesso nodo. Senza inizio e senza fine.');return}
    /* (21 dic) ogni oggetto toccato si conta: il numero resta suo anche se lo si ritocca */
    for(const [k,nome] of [['torcia','Torcia'],['colomba','Colomba'],['torre','Torre merlata']]){const i=AZ_POS[k].findIndex(r=>dentro(x,y,r));if(i<0)continue;
      const C=AZ.conta[k];if(!C.includes(i))C.push(i);sfx.clic();return parla(s,'NICK',nome+': '+['una','due','tre','quattro','cinque','sei'][C.indexOf(i)]+'.')}
    if(dentro(x,y,AZ_CAMPANILE))return parla(s,'NICK','Questa non è una torre.');
    return parla(s,'NICK','Un borgo murato. Mi pare di conoscerlo.')}});

/* ================= 7. LA SEGNATURA ================= */
const SEG={n:[0,0,0]};const SGX=[88.5,120.5,151.5];  // (20 dic) centri delle tre finestrelle del contatore, ora da solo su fondo scuro (niente scrivania)
const SEGM=[[1,1,1,0,1,1,1],[0,0,1,0,0,1,0],[1,0,1,1,1,0,1],[1,0,1,1,0,1,1],[0,1,1,1,0,1,0],[1,1,0,1,0,1,1],[1,1,0,1,1,1,1],[1,0,1,0,0,1,0],[1,1,1,1,1,1,1],[1,1,1,1,0,1,1]];
function cifra(cx,cy,n){const i=emb('ui_cifra'+n+'_r1');if(ok(i)){const h=15,w=Math.round(h*i.naturalWidth/i.naturalHeight);g.drawImage(i,Math.round(cx-w/2),Math.round(cy-h/2),w,h)}}
primo({id:'f-segnatura',tema:null,
  disegna(){bg('segnatura-contatore_r1');
    for(let i=0;i<3;i++)cifra(SGX[i],53.8,SEG.n[i]);
    /* (20 dic) la barra in basso e' il tasto per dare l'ok: scritta e bagliore che pulsa appena si e' impostato qualcosa */
    const pronto=SEG.n.some(n=>n>0),pu=.5+.5*Math.sin(performance.now()/260);
    if(pronto)ell(120,90,38,4,'#ffe9a0',.12+.2*pu);
    txt('CONFERMA',104,88,pronto?'#fff4cc':'#4a3418');if(pronto&&pu>.5)frecciaGiu(g,120,84)},
  indietro:s=>vai(s,'f-chiostro',{x:44,y:108,dir:'E'}),
  entra(s){fadeTo(0,1.6)},
  async tocco(s,x,y){
    for(let i=0;i<3;i++){const cx=SGX[i];if(x>=cx-9&&x<cx+9){if(y>=24&&y<40){SEG.n[i]=(SEG.n[i]+1)%10;sfx.clic();return}
      if(y>=67&&y<83){SEG.n[i]=(SEG.n[i]+9)%10;sfx.clic();return}}}
    if(dentro(x,y,[80,84,80,12])){
      if(SEG.n[0]===3&&SEG.n[1]===5&&SEG.n[2]===4){St().segnatura=1;A.sting('scoperta');
        await dialogo(s,[['MARTY','Tre, cinque, quattro. Il catalogo la riconosce: le carte sono alla Nazionale.'],['MARTY','Andate. E se vedete il montacarichi fermo, non mi stupisco.'],['LARA','La Nazionale è sull\'Arno. Andiamo.']]);
        vai(s,'f-bibl-fuori',{x:16,y:116,dir:'E'})}
      else{sfx.no();await parla(s,'MARTY','Il catalogo non risponde. Ricontate bene l\'arazzo.')}
      return}
    if(y<22)return parla(s,'NICK','Torri merlate, torce, colombe. Quante ce ne sono sull\'arazzo?')}});

/* ================= 8. LA BIBLIOTECA ================= */
luogo({id:'f-bibl-fuori',tema:'fin-biblioteca',sfondo:'img/scene/biblioteca-esterno.png',
  partenza:{x:16,y:116,dir:'E'},attori:[GEO(4,115,'E')],area:[[6,111],[234,111],[238,119],[2,119]],rif:[115,1.2],
  uscite:[{nome:'BIBLIOTECA',rect:[108,78,24,34],cammina:{x:120,y:112,dir:'N'},verso:'f-biblioteca',arrivo:{x:112,y:117,dir:'N'}}],
  parla:{donna:async s=>parla(s,'LARA','Il portone è quello sotto le tre arcate.')},
  entra(s){fadeTo(0,1.2);if(!St().biblVista){St().biblVista=1;s.sequenza(async()=>{await pausa(.5);await parla(s,'LARA','La Nazionale. Qui dentro c\'è tutto, se sai come chiederlo.')})}}});
async function mac(s){const f=St();
  if(f.libro){await parla(s,'MACGYVER','Visto? Un po\' di fisica e un piatto. Il motore era di troppo.');vai(s,'f-viaggio');return}
  if(!f.mac){f.mac=1;await dialogo(s,[['MACGYVER','Non serve che parliate. So già tutto.'],['NICK','Davvero? Allora sai perché siamo qui.'],
    ['MACGYVER','Più o meno. Dite pure.'],
    ['NICK','L\'enigma dell\'arazzo ci ha mandati alle carte della Nazionale: dobbiamo trovare il libro indicato dalla segnatura.'],
    ['MACGYVER','Il libro che cercate è bloccato nel montacarichi del deposito.'],
    ['MACGYVER','C\'è un complicato sistema di contrappesi, e qualcosa si è rotto.'],
    ['MACGYVER','Tieni questa. Ti può servire.']]);
    dai('graffetta');f.graffetta=1;await pausa(.6)}
  vai(s,'f-montacarichi')}   // (21 dic) dopo il dialogo si va dritti al montacarichi, senza scelta
luogo({id:'f-biblioteca',tema:'fin-biblioteca',alChiuso:true,sfondo:'img/scene/biblioteca-interno.png',superficie:'legno',
  partenza:{x:112,y:117,dir:'N'},attori:[GEO(132,118,'N'),{nome:'macgyver',etichetta:'MACGYVER',x:152,y:116,dir:'S'}],   // (20 dic) piu' vicino al primo piano: piu' grande
  
  area:[[80,100],[162,100],[176,119],[64,119]],rif:[105,1.35],
  uscite:[{nome:'USCITA',rect:[60,116,120,4],cammina:{x:112,y:119,dir:'S'},verso:'f-bibl-fuori',arrivo:{x:120,y:113,dir:'S'}}],
  punti:[{nome:'MONTACARICHI',rect:[104,64,32,30],cammina:{x:116,y:101,dir:'N'},usa:async s=>{if(St().mac)vai(s,'f-montacarichi');else mac(s)}},
    {nome:'SCAFFALI',rect:[170,30,60,50],cammina:{x:158,y:108,dir:'E'},usa:async s=>parla(s,'NICK','Milioni di pagine. E a me ne serve una.')}],
  parla:{macgyver:async s=>mac(s),donna:async s=>parla(s,'LARA','Parliamo con quello del giubbotto. Ha l\'aria di chi aggiusta le cose.')},
  entra(s){fadeTo(0,1.2)}});

/* ================= 9. IL MONTACARICHI (21 dic: la bilancia non c'e' piu'; l'enigma e' tutto qui) =================
   La mensola di ferro dove si aggancia la catena ha un perno mancante: la graffetta lo sostituisce (si trascina dall'inventario) e il piatto
   dei contrappesi smette di ciondolare. Poi si caricano sul piatto i quattro volumi (il 3 pesa 1,5, gli altri 1) e il libro dell'inventario (0,25):
   il piatto scende di quanto pesa il carico. Sul muro c'e' una tacca: solo con 1,5 + 0,25 il fondo del peso d'ottone la raggiunge e lo sportello si apre.
   Senza il libro le somme possibili non cadono mai sulla tacca. Nessun suggerimento scritto. */
const MT={fase:0,t0:0,t1:0,sul:[],libro:false,dy:0,tl:0,fermo:0};
const MT_W=[1,1,1.5,1],MT_LIBRO=.25,MT_OBIETTIVO=1.75,MT_K=3.2,MT_SALITA=7,MT_FONDO=76,MT_CX=165,MT_TACCA=Math.round(76-1.75*7),MT_HOLE=[77,40],MT_APICE=[72.5,53.5];
const soloLibri=s=>parla(s,'NICK','Sul piatto si pesano solo libri: tutti quelli che posso prendere in mano.');
const mtCarico=()=>MT.sul.reduce((q,i)=>q+MT_W[i],0)+(MT.libro?MT_LIBRO:0);
const mtVx=i=>56+i*40;
function mtLibro(i,x,y,w){const h=Math.round(w*.42);R(x+1,y+h-1,w-2,2,'rgba(0,0,0,.35)');og('libro'+(i%6),x,y,w,h);R(x+Math.floor(w/2)-3,y+1,7,h-2,'rgba(20,12,6,.8)');txt(String(i+1),x+Math.floor(w/2)-1,y+Math.floor(h/2)-2,'#fff4d0')}
primo({id:'f-montacarichi',tema:'fin-biblioteca',inventario:true,
  disegna(){const t=performance.now()/1000,im=scn('fin-montacarichi_r2'),f=St();bg('fin-montacarichi_r2');
    const dt=Math.min(.1,Math.max(0,t-MT.tl));MT.tl=t;
    const tgt=MT.fase>=1?14:(f.mtBloccato?mtCarico()*MT_K:0);MT.dy+=(tgt-MT.dy)*Math.min(1,dt*5);
    const up=MT.fase>=2?Math.min(1,(t-MT.t1)/2):0;
    if(ok(im)){
      /* (21 dic) a destra del montacarichi un peso cilindrico d'ottone, legato a una catena, sale quanto scende il piatto; il suo fondo piatto
         deve toccare la tacca incisa sul muro */
      {const rise=MT.dy/MT_K*MT_SALITA,bot=Math.round(MT_FONDO-rise),cx=MT_CX,pw=emb('fo_peso_ottone_r4'),ct=emb('fo_catena_r4'),tc=emb('fo_tacca_muro_r4');   // (21 dic) tutto illustrato (Gemini)
        g.save();g.imageSmoothingEnabled=false;
        if(ok(tc))g.drawImage(tc,cx-tc.naturalWidth/8,MT_TACCA-tc.naturalHeight/8,tc.naturalWidth/4,tc.naturalHeight/4);
        if(ok(pw)){const ph=pw.naturalHeight/4,top=bot-ph;
          if(ok(ct)){g.save();g.beginPath();g.rect(cx-4,8,8,200);g.clip();const ch=ct.naturalHeight/4;g.drawImage(ct,cx-ct.naturalWidth/8,top+2-ch,ct.naturalWidth/4,ch);g.restore()}
          g.drawImage(pw,cx-pw.naturalWidth/8,top,pw.naturalWidth/4,ph)}
        g.restore()}
      /* il piatto: si copre l'originale con un pezzo di muro e lo si ridisegna piu' in basso (o ciondolante se il perno manca) */
      for(let k=0;k<3;k++)g.drawImage(im,102,107,18,68,60+k*9,53.5,9,34);
      const ox=f.mtBloccato?0:Math.sin(t*2.6)*2.2,rot=f.mtBloccato?0:Math.sin(t*2.6)*.1;
      g.save();g.beginPath();g.rect(0,0,W,H);g.clip();
      const ex=Math.max(0,MT.dy),pb=emb('fo_piatto_bilancia_r4'),cb=emb('fo_catena_r4');   // (21 dic) piatto e catena isolati, disegnati da Gemini (niente muro attorno)
      g.imageSmoothingEnabled=false;
      if(ok(cb)&&ex>0){g.save();g.beginPath();g.rect(MT_APICE[0]-3,50,6,MT_APICE[1]+ex-50);g.clip();g.drawImage(cb,MT_APICE[0]-cb.naturalWidth/8,50,cb.naturalWidth/4,cb.naturalHeight/4);g.restore()}
      if(ok(pb)){g.save();g.translate(MT_APICE[0]+ox*.2,MT_APICE[1]+ex);g.rotate(rot);g.drawImage(pb,-pb.naturalWidth/8,0,pb.naturalWidth/4,pb.naturalHeight/4);g.restore()}g.restore();
      /* volumi caricati sul piatto: pila che segue il piatto */
      const bx=MT_APICE[0]+ox-9,by=MT_APICE[1]+ex+30;
      MT.sul.forEach((i,j)=>mtLibro(i,Math.round(bx),Math.round(by-(j+1)*6),18));
      if(MT.libro)og('libro3',Math.round(bx+1),Math.round(by-(MT.sul.length+1)*6),16,7);
      /* il perno mancante sulla mensola di ferro */
      {const fo=emb(f.mtBloccato?'fo_foro_graffetta_r4':'fo_foro_vuoto_r4');   // (21 dic) foro e graffetta infilata: disegni di Gemini; il centro del foro e' a (6.2,5) dall'angolo dello sprite
        if(ok(fo)){g.save();g.imageSmoothingEnabled=false;g.drawImage(fo,MT_HOLE[0]-6.2,MT_HOLE[1]-5,fo.naturalWidth/4,fo.naturalHeight/4);g.restore()}}
      /* lo sportello scorre in su e dietro c'e' il vano scuro con il libro */
      if(MT.fase>=2){R(96,74,49,28,'#140b06');
        g.save();g.beginPath();g.rect(96,52,49,50);g.clip();g.drawImage(im,192,148,98,56,96,74-up*30,49,28);g.restore();
        if(up>.6)og('libro4',108,84,24,10)}}
    /* i quattro volumi sul pavimento */
    if(MT.fase===0)for(let i=0;i<4;i++)if(!MT.sul.includes(i))mtLibro(i,mtVx(i),106,26)},
  indietro:s=>{if(MT.libro&&!ha('book')){MT.libro=false;dai('book')}vai(s,'f-biblioteca',{x:116,y:104,dir:'S'})},
  entra(s){fadeTo(0,1.2);const f=St();MT.sul=[];MT.dy=0;MT.tl=performance.now()/1000;MT.fase=f.libroSu?2:0;MT.t1=-99;
    if(MT.libro&&!ha('book')&&!f.libroSu)dai('book');MT.libro=false;
    if(!f.mtBloccato&&!ha('graffetta')){dai('graffetta');f.graffetta=1;f.mac=1}   // anche da link diretto
    if(!ha('book')&&!f.libroSu)dai('book')},
  async dropItem(s,id,x,y){
    if(MT.fase!==0){sfx.no();return}
    const f=St();
    if(id!=='book'&&id!=='graffetta'){sfx.no();s.sequenza(()=>soloLibri(s));return}
    if(id==='graffetta'){
      if(f.mtBloccato||Math.hypot(x-MT_HOLE[0],y-MT_HOLE[1])>14){sfx.no();if(dentro(x,y,[46,50,52,60]))s.sequenza(()=>soloLibri(s));return}
      f.mtBloccato=1;f.bilBloccata=1;togli('graffetta');sfx.thud();s.sequenza(()=>soloLibri(s));return}
    if(id==='book'){
      if(!f.mtBloccato||MT.libro||!dentro(x,y,[46,50,52,60])){sfx.no();return}
      MT.libro=true;togli('book');sfx.thud();return}
    sfx.no()},
  async tocco(s,x,y){const f=St();
    if(MT.fase===2&&dentro(x,y,[96,74,49,28])){sfx.clic();vai(s,'f-libro');return}
    if(MT.fase!==0)return;
    if(Math.hypot(x-MT_HOLE[0],y-MT_HOLE[1])<10&&!f.mtBloccato){sfx.no();return}
    if(dentro(x,y,[40,50,60,60])&&MT.libro&&y<MT_APICE[1]+MT.dy+30){   // il libro sul piatto torna in inventario
      const by=MT_APICE[1]+MT.dy+27-(MT.sul.length+1)*6;if(dentro(x,y,[56,by-2,30,10])){MT.libro=false;dai('book');sfx.thud();return}}
    for(let i=0;i<4;i++){
      if(MT.sul.includes(i)){const j=MT.sul.indexOf(i),by=MT_APICE[1]+MT.dy+27-(j+1)*6;if(dentro(x,y,[56,by-2,30,10])){MT.sul.splice(j,1);sfx.thud();return}}
      else if(dentro(x,y,[mtVx(i),106,26,11])){
        if(!f.mtBloccato){sfx.no();await parla(s,'NICK','Non funziona. La catena così non regge: devo bloccarla.');return}
        MT.sul.push(i);sfx.thud();if(MT.sul.length%2===1)await soloLibri(s);
        return}}
    /* (21 dic) piatto, catena, peso e tacca: ogni tocco ricorda che si pesano solo libri, tutti quelli che si possono toccare */
    if(dentro(x,y,[46,50,52,60])||dentro(x,y,[MT_CX-9,8,18,MT_FONDO])) await soloLibri(s)},
  aggiorna(s,dt){const f=St();if(MT.fase!==0||!f.mtBloccato)return;
    if(Math.abs(mtCarico()-MT_OBIETTIVO)<.001&&MT.libro){if(!MT.fermo)MT.fermo=performance.now();if(performance.now()-MT.fermo>1000){MT.fermo=0;MT.fase=1;MT.t0=performance.now()/1000;
      s.sequenza(async()=>{suono('montacarichi',.8);await pausa(2.8);MT.fase=2;MT.t1=performance.now()/1000;sfx.thud();await pausa(2.2);f.libroSu=1;A.sting('scoperta');
        await dialogo(s,[['NICK','Il contrappeso ha riportato su il carrello. Lo sportello si è aperto.'],['LARA','C\'è un libro dentro. Prendilo.']])})}}
    else MT.fermo=0}});

/* ================= 10. IL LIBRO ================= */
primo({id:'f-libro',tema:'fin-torre',
  disegna(){bg('f-libro-torre_r2')},
  entra(s){fadeTo(0,1.4);s.sequenza(async()=>{await pausa(1.2);
    await dialogo(s,[['NICK','È quella. La torre del mio sogno.'],['LARA','C\'è una nota: «Maestro Saverio, orologiaio di Castel San Niccolò. Tessé l\'arazzo e fece l\'orologio».'],
      ['LARA','«Il mio giorno ha quattro petali, ogni petalo sei ore, e una sola lancetta li percorre.»'],['NICK','Castel San Niccolò. In Casentino.'],['LARA','Io il Casentino lo conosco bene.'],['NICK','Va bene, guida tu che conosci la strada. Prendiamo la Panda dei meccanici.']]);
    St().libro=1;vai(s,'f-viaggio')})}});

/* ================= 11. IL VIAGGIO IN PANDA ================= */
/* punti [x, y a terra, larghezza]: l'auto avanza a velocita' costante in profondita' (larghezza = 1/distanza),
   lungo una curva morbida; niente arrotondamenti ai pixel logici (il canvas e' 4 volte piu' fine) */
function strada(P,k){k=Math.max(0,Math.min(1,k));const z0=1/P[0][2],z1=1/P[P.length-1][2],w=1/(z0+(z1-z0)*k),su=P[P.length-1][2]>P[0][2];
  let i=0;while(i<P.length-2&&(su?w>P[i+1][2]:w<P[i+1][2]))i++;
  const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)],u=Math.max(0,Math.min(1,(w-b[2])/(c[2]-b[2]))),u2=u*u,u3=u2*u;
  const cr=j=>.5*(2*b[j]+(c[j]-a[j])*u+(2*a[j]-5*b[j]+4*c[j]-d[j])*u2+(3*b[j]-a[j]-3*c[j]+d[j])*u3);
  return [cr(0),cr(1),w]}
function autoLiscia(gg,nome,x,yb,w){const i=emb(nome);if(!ok(i))return;const h=w*i.naturalHeight/i.naturalWidth,d=Math.sin(performance.now()/190)*w*.004;
  ell(x,yb-1,w*.46,Math.max(1,w*.05),'#05060a',.45);gg.save();gg.imageSmoothingEnabled=true;gg.imageSmoothingQuality='high';gg.drawImage(i,x-w/2,yb-h+d,w,h);
  if(nome==='auto164_fianco_r2'){   // (19 dic) le ruote girano: il disco del cerchio, ritagliato dallo stesso disegno, ruota attorno al mozzo in base alla strada percorsa
    const k=w/i.naturalWidth,ang=x/(30*k);
    for(const cx of [91.5,341.7]){const cy=109.3,px=x-w/2+cx*k,py=yb-h+d+cy*k;gg.save();gg.translate(px,py);gg.rotate(ang);gg.beginPath();gg.arc(0,0,28*k,0,Math.PI*2);gg.clip();
      gg.drawImage(i,cx-30,cy-30,60,60,-30*k,-30*k,60*k,60*k);gg.restore()}}
  gg.restore()}
film({id:'f-viaggio',tema:'fin-torre',
  passi:[
    {disegna:(gg,t)=>{bg('strada-autunno');const [x,y,w]=strada([[176,125,56],[182,108,36],[142,98,20],[136,90,11],[148,86,7]],t/6.5);autoLiscia(gg,'panda_retro_lara_r2',x,y,w)},prima:5.5,dopo:.6},
    {disegna:(gg,t)=>{bg('strada-castel-san-niccolo_r2');const [x,y,w]=strada([[44,64,5],[50,70,10],[58,80,19],[62,93,31],[60,108,47],[52,125,66]],t/7);gg.save();gg.globalAlpha=Math.min(1,t/.7);autoLiscia(gg,'panda_fronte_lara_r1',x,y,w);gg.restore()},prima:2.5,
     righe:[['NICK','Non sono mai stato da queste parti.'],['LARA','Lo dici di ogni posto.']],dopo:1},
    {disegna:(gg,t)=>zoomBg(gg,'castel-san-niccolo',1+Math.min(.5,t*.08),.18,.7),prima:1.5,righe:[['NICK','La torre. Con l\'orologio.']],dopo:1.5}],
  fine:s=>vai(s,'f-borgo',{x:184,y:117,dir:'W'})});

/* ================= 12. IL BORGO E INDIANA ================= */
async function indyFuori(s){const f=St();
  if(!f.indiana){await dialogo(s,[['INDIANA','Se cercate l\'orologio, è fermo da una notte di temporale. Un fulmine.'],['NICK','Fermo sul due.'],['INDIANA','Lo guardate come uno che l\'ha già visto.'],['NICK','In sogno.'],
    ['INDIANA','Allora è meglio che saliate. Il meccanismo ve lo faccio vedere io.']]);f.indiana=1}
  else await parla(s,'INDIANA','La porta è aperta. Salite.')}
luogo({id:'f-borgo',tema:'fin-torre',sfondo:'img/scene/giorno-torre-vicolo.png',
  partenza:{x:184,y:117,dir:'W'},attori:[GEO(200,116,'W'),{nome:'indiana-jones',etichetta:'INDIANA',x:96,y:109,dir:'S'}],
  area:[[34,106],[196,106],[220,119],[8,119]],rif:[112,1.35],
  uscite:[{nome:'PORTA DELLA TORRE',rect:[62,78,18,28],cammina:{x:72,y:108,dir:'N'},verso:'f-meccanismo',arrivo:{x:30,y:115,dir:'E'},
    chiusa:()=>!St().indiana,testoChiusa:'È chiusa. Quello col cappello ha l\'aria di chi ha la chiave.'}],
  punti:[{nome:'OROLOGIO',rect:[44,8,46,46],cammina:{x:90,y:114,dir:'N'},usa:async s=>parla(s,'NICK','Una lancetta sola, ferma sul due. Come nel mio sogno.')}],
  parla:{'indiana-jones':indyFuori,donna:async s=>parla(s,'LARA','Quello col cappello ci sta osservando.')},
  entra(s){fadeTo(0,1.2)}});

/* ================= 13. IL MECCANISMO ================= */
async function ruotaPosto(s){const f=St();
  if(!f.sagoma){await dialogo(s,[['NICK','Qui manca una ruota. La sagoma è il nodo del libro.'],['INDIANA','La cerco da mesi. Il registro parrocchiale dice che cadde nel cimitero sotto la torre, e che qualcuno la nascose.'],['LARA','Allora andiamo al cimitero.']]);
    f.sagoma=1;vai(s,'f-cimitero',{x:24,y:116,dir:'E'});return}
  if(f.montata){if(!f.ora)vai(s,'f-ora');else await parla(s,'NICK','Gira. Dopo anni, gira.');return}
  if(!f.ruota){await parla(s,'NICK','Senza la ruota non si muove niente.');return}
  togli('ruota');f.montata=1;suono('ingranaggi',.5);await pausa(1.2);await parla(s,'NICK','Entra al millimetro.');vai(s,'f-ora')}
luogo({id:'f-meccanismo',tema:'fin-torre',alChiuso:true,sfondo:'img/scene/fin-meccanismo-vuoto.png',
  disegnaSfondo(){const f=St();bg(f.montata?'meccanismo-orologio':'fin-meccanismo-vuoto')},
  partenza:{x:30,y:115,dir:'E'},attori:[GEO(20,111,'E'),{nome:'indiana-jones',etichetta:'INDIANA',x:74,y:108,dir:'S'}],
  area:[[8,108],[232,108],[238,119],[2,119]],rif:[112,2.55],
  punti:[{nome:'MECCANISMO',rect:[122,10,70,88],cammina:{x:146,y:110,dir:'N'},usa:async s=>ruotaPosto(s)},
    {nome:'CAMPANA',rect:[64,16,30,32],cammina:{x:80,y:114,dir:'N'},usa:async s=>parla(s,'NICK',St().ora?'Adesso ha di nuovo un\'ora da suonare.':'Muta. Aspetta che qualcuno le dica che ora è.')},
    {nome:'SCALA',rect:[0,50,12,68],cammina:{x:8,y:114,dir:'W'},usa:async s=>{const f=St();if(f.sagoma&&!f.ruota)vai(s,'f-cimitero',{x:24,y:116,dir:'E'});else vai(s,'f-borgo',{x:72,y:110,dir:'S'})}}],
  dropItem(s,id){if(id==='ruota')s.sequenza(()=>ruotaPosto(s));else sfx.no()},
  parla:{'indiana-jones':async s=>parla(s,'INDIANA',St().montata?'L\'ora. Serve quella vera, o si riferma.':St().ruota?'Quella! Mettetela al suo posto.':'Guardate il meccanismo. Poi ne parliamo.'),
    donna:async s=>parla(s,'LARA','Sa di ferro e di polvere. E di tempo fermo.')},
  entra(s){fadeTo(0,1.2)}});

/* ================= 14. IL CIMITERO ================= */
/* (20 dic) freccia gialla lampeggiante che punta in basso, con la punta in (x,y) */
function frecciaGiu(gg,x,y){if(Math.floor(performance.now()/450)%2!==0)return;const dy=Math.round(Math.sin(performance.now()/110)*1.5);
  gg.save();gg.translate(x,y-14+dy);
  for(const [c,o] of [['#05060a',1],['#ffd23a',0]]){gg.fillStyle=c;gg.beginPath();gg.moveTo(-3-o,0-o);gg.lineTo(3+o,0-o);gg.lineTo(3+o,6);gg.lineTo(7+o,6);gg.lineTo(0,14+o);gg.lineTo(-7-o,6);gg.lineTo(-3-o,6);gg.closePath();gg.fill()}
  gg.restore()}
const CIM={fr:false};
luogo({id:'f-cimitero',tema:'fin-cimitero',sfondo:'img/scene/cimitero-tombe.png',superficie:'erba',
  ambiente:{stanza:0,vento:.35,foglie:.5,aria:.5,pioggia:0,fuoco:0},
  partenza:{x:24,y:116,dir:'E'},attori:[GEO(12,113,'E')],
  area:[[6,108],[232,108],[238,119],[2,119]],rif:[114,2.05],
  disegnaSfondo(gg){bg('cimitero-tombe');if(St().ruota)return;const c=CHARS.prete;if(!c||!c.ready)return;const fr=c.fr.back,im=atlanteScuro(c),k=1.3/4;
    gg.save();gg.imageSmoothingEnabled=true;gg.drawImage(im,fr.x,fr.y,c.w,c.h,130-c.ax*k,75-c.h*k,c.w*k,c.h*k);gg.restore();
    const b=scn('cimitero-tombe');if(ok(b))gg.drawImage(b,224,88,39,72,112,44,19.5,36)},   // la lapide davanti lo copre per meta'
  sopra(gg,s){   // (20 dic) freccia gialla lampeggiante: prima verso le lapidi, risolte quelle verso i due busti
    const f=St();if(!CIM.fr||f.ruota)return;
    if(Math.floor(performance.now()/450)%2!==0)return;
    const dx=Math.round(Math.sin(performance.now()/110)*1.5);   // (21 dic) freccia a destra dello schermo: prima verso le lapidi, poi verso i due busti
    gg.save();gg.translate(218+dx,60);gg.rotate(-Math.PI/2);
    for(const [c,o] of [['#05060a',1],['#ffd23a',0]]){gg.fillStyle=c;gg.beginPath();gg.moveTo(-3-o,0-o);gg.lineTo(3+o,0-o);gg.lineTo(3+o,6);gg.lineTo(7+o,6);gg.lineTo(0,14+o);gg.lineTo(-7-o,6);gg.lineTo(-3-o,6);gg.closePath();gg.fill()}
    gg.restore()},
  punti:[{nome:'AVANTI',rect:[208,36,30,50],cammina:{x:226,y:112,dir:'E'},usa:async s=>{const f=St();if(!CIM.fr||f.ruota)return;vai(s,f.lapidi?'f-busti':'f-lapidi')}},
    {nome:'LAPIDI',rect:[100,56,76,48],cammina:{x:140,y:110,dir:'N'},usa:async s=>{if(St().lapidi)await parla(s,'NICK','Le quattro lapidi le ho già toccate nell\'ordine giusto.');else vai(s,'f-lapidi')}},
    {nome:'BUSTI',rect:[170,62,36,42],cammina:{x:208,y:110,dir:'N'},usa:async s=>{const f=St();
      if(!f.lapidi)await parla(s,'LARA','Ci sono due busti, là in fondo. Ma prima le lapidi: hanno qualcosa da dire.');else if(!f.ruota)vai(s,'f-busti');else await parla(s,'NICK','I due busti si guardano. Il loro segreto l\'hanno dato.')}},
    {nome:'TORRE',rect:[0,60,12,58],cammina:{x:8,y:114,dir:'W'},usa:async s=>vai(s,'f-meccanismo',{x:30,y:115,dir:'E'})}],
  parla:{donna:async s=>parla(s,'LARA',St().ruota?'Riportiamola su.':St().lapidi?'I busti. Si è sbloccato qualcosa là dietro.':'Quattro lapidi col petalo inciso. Uno diverso per ciascuna.')},
  entra(s){fadeTo(0,1.2);loadChar('prete');const f=St();CIM.fr=!!f.cimVisto;
    if(!f.cimVisto){f.cimVisto=1;s.sequenza(async()=>{await pausa(.5);await dialogo(s,[['NICK','Là in fondo, tra le lapidi, c\'è qualcuno.'],['LARA','Andiamo a osservare quelle lapidi piuttosto.']]);CIM.fr=true})}}});

/* ================= 15. LE LAPIDI ================= */
const LAP=[{r:[18,62,34,52],c:[34,80],t:'«Quando tutto tace e si accende la lanterna.»'},{r:[74,56,38,58],c:[93,68],t:'«Il sole è a picco e l\'ombra si nasconde sotto i piedi.»'},
  {r:[132,56,38,58],c:[150,68],t:'«Il gallo ha appena cantato.»'},{r:[188,58,40,56],c:[207,68],t:'«Il cielo brucia e le campane chiamano a casa.»'}],ORDL=[2,1,3,0],LP={seq:[],err:0,letti:new Set(),fase:0};
primo({id:'f-lapidi',tema:'fin-cimitero',
  disegna(){bg('fin-lapidi_r2');const f=St();LAP.forEach((l,i)=>{if(f.lapidi||LP.seq.includes(i)){const k=.55+.25*Math.sin(performance.now()/220+i);ell(l.c[0],l.c[1],11,11,'#ffd860',.22*k+.1);ell(l.c[0],l.c[1],6,6,'#fff0b0',.25*k)}})},
  indietro:s=>vai(s,'f-cimitero',{x:140,y:112,dir:'S'}),
  entra(s){LP.seq=[];LP.letti=new Set();LP.fase=St().lapLetti?1:0;fadeTo(0,1.6);const f=St();if(!f.lapidi&&!f.lapLetti)s.sequenza(async()=>{await pausa(.8);await parla(s,'LARA','Prima leggi quello che c\'è scritto in ogni lapide.')})},
  /* (20 dic) prima si legge l'iscrizione di ogni lapide toccandola; letta l'ultima, Lara consiglia di premere i simboli (i medaglioni) nell'ordine giusto */
  async tocco(s,x,y){const f=St();if(f.lapidi)return;const i=LAP.findIndex(l=>dentro(x,y,l.r));if(i<0)return;
    const sim=LP.fase===1&&Math.hypot(x-LAP[i].c[0],y-LAP[i].c[1])<10;
    if(!sim){sfx.thud();await parla(s,'NICK',LAP[i].t);LP.letti.add(i);
      if(LP.fase===0&&LP.letti.size===LAP.length){LP.fase=1;f.lapLetti=1;await pausa(.5);await parla(s,'LARA','Le hai lette tutte. Ora premi i simboli sulle lapidi, nell\'ordine giusto.')}
      return}
    if(LP.seq.includes(i))return;
    sfx.thud();
    if(ORDL[LP.seq.length]!==i){LP.seq=[];sfx.no();LP.err++;
      if(LP.err>=2)await parla(s,'LARA','Come passa un giorno: prima il gallo, poi il sole alto, poi le campane, poi la lanterna.');return}
    LP.seq.push(i);
    if(LP.seq.length===4){f.lapidi=1;A.sting('scoperta');await pausa(1);
      await parla(s,'LARA','Hai sentito? Qualcosa si è sbloccato là in fondo, ai due busti.');vai(s,'f-cimitero',{x:160,y:112,dir:'E'})}}});

/* ================= 16. I DUE BUSTI ================= */
const BU={l:2,r:0,fatto:false,t:0};
/* quattro viste per busto (0 di fronte, 1 verso destra, 2 di spalle, 3 verso sinistra), appoggiate sul piedistallo */
function busto(i,d){const im=emb('busto_'+'ab'[i]+d+'_r1');if(!ok(im))return;const w=im.naturalWidth/2,h=im.naturalHeight/2,[x,y]=[[53.5,50.5],[186.5,48.5]][i];
  g.save();g.imageSmoothingEnabled=false;g.drawImage(im,x-w/2,y-h,w,h);g.restore()}
primo({id:'f-busti',tema:'fin-cimitero',
  disegna(){bg('cimitero-busti_r2');if(BU.fatto){g.save();g.globalAlpha=Math.min(1,BU.t);bg('cimitero-busti-botola_r2');g.restore()}busto(0,BU.l);busto(1,BU.r)},
  aggiorna(s,dt){if(BU.fatto&&BU.t<1)BU.t+=dt*1.6},
  indietro:s=>vai(s,'f-cimitero',{x:196,y:112,dir:'S'}),
  entra(s){BU.l=2;BU.r=0;BU.fatto=false;BU.t=0;scn('cimitero-busti-botola_r2');fadeTo(0,1.6);s.sequenza(async()=>{await pausa(.8);await parla(s,'LARA','Girano sul piedistallo. Forse vogliono guardarsi.')})},
  async tocco(s,x,y){if(BU.fatto)return;
    if(dentro(x,y,[36,12,38,90])){BU.l=(BU.l+1)%4;sfx.thud()}
    else if(dentro(x,y,[168,8,40,94])){BU.r=(BU.r+1)%4;BU.l=(BU.l+3)%4;sfx.thud();if(!St().bustiDetto){St().bustiDetto=1;await parla(s,'NICK','Girando quello di destra si muove anche l\'altro.')}}
    else return;
    if(BU.l===1&&BU.r===3){await pausa(.8);BU.fatto=true;suono('botola',.7);A.sting('scoperta');await pausa(2.6);
      St().ruota=1;dai('ruota');await dialogo(s,[['NICK','Si è aperta una botola ai piedi del busto. La ruota!'],['LARA','E quell\'uomo non c\'è più.']]);vai(s,'f-meccanismo',{x:30,y:115,dir:'E'})}}});

/* ================= 17. GLI INGRANAGGI (17 dic, enigma rifatto: la catena di ruote che porta il moto alle lancette) ================= */
/* asse 0 = ruota del peso (fissa), assi 1-4 = vuoti, asse 5 = ruota delle lancette (fissa); due ruote si toccano se la somma dei raggi e' la distanza tra gli assi */
const ROM=['VI','I','II','III','IV','V'],OR={via:false,g:0,aperto:0,cara:0,tsol:0,asse:[null,null,null,null],sel:null,ang:[0,0,0,0,0,0],conn:0,aiuto:0};
const GD=[26,28.6,26,20.8,26],GA=[22,-26,24,-20,22],GR0=15.6,GR5=13;
const GP=(()=>{const p=[[26,46]];GD.forEach((d,i)=>{const a=GA[i]*Math.PI/180,q=p[i];p.push([q[0]+d*Math.cos(a),q[1]+d*Math.sin(a)])});return p})();
const GRUOTE=[13,7.8,18.2,15.6,10.4];   // raggi delle ruote nel cassetto: quella da 15,6 non serve a nessuno (la soluzione e' 10,4 - 18,2 - 7,8 - 13)
const GTR=(()=>{let x=58;return GRUOTE.map(r=>{x+=r;const c=[x,98];x+=r+9;return c})})();
/* (18 dic) ruote, quadrante e lancetta sono illustrati (Gemini, _strumenti/bilancia_sprite.py); il passo dei denti e' lo stesso per tutte */
const GRAGGI=[7.8,10.4,13,15.6,18.2];
function ruota(x,y,r,a){const i=emb('ing_ruota'+GRAGGI.indexOf(r)+'_r2'),d=2*(r+1.7);if(!ok(i)){ell(x,y,r,r,'#b88a30');return}
  g.save();g.translate(x,y);g.rotate(a);g.imageSmoothingEnabled=false;g.drawImage(i,-d/2,-d/2,d,d);g.restore()}
function raggioAsse(k){if(k===0)return GR0;if(k===5)return GR5;const t=OR.asse[k-1];return t===null?null:GRUOTE[t]}
function asseVicino(x,y){let b=0,bd=18;for(let k=1;k<=4;k++){if(OR.asse[k-1]!==null)continue;const d=Math.hypot(x-GP[k][0],y-GP[k][1]);if(d<bd){bd=d;b=k}}return b}
function connessi(){let c=0,prev=GR0;for(let k=1;k<=4;k++){const r=raggioAsse(k);if(r===null||Math.abs(r+prev-GD[k-1])>1.3)return c;c=k;prev=r}
  return Math.abs(GR5+prev-GD[4])<=1.3?5:4}
function numeri(){for(let h=0;h<6;h++){const x=120+Math.sin(h*Math.PI/3)*18,y=43-Math.cos(h*Math.PI/3)*18;txt(ROM[h],Math.round(x-ROM[h].length*2+.5),Math.round(y-2),'#241608')}
  for(let k=0;k<24;k++){const a=k*Math.PI/12;R(120+Math.sin(a)*23,43-Math.cos(a)*23,1,1,'#5a4020')}}
function lancetta(a,len,col){g.save();g.strokeStyle=col;g.lineWidth=1.8;g.lineCap='round';g.beginPath();g.moveTo(120-Math.sin(a)*5,43+Math.cos(a)*5);g.lineTo(120+Math.sin(a)*len,43-Math.cos(a)*len);g.stroke();g.restore()}
primo({id:'f-ora',tema:'fin-torre',
  disegna(){
    if(OR.cara<1){bg('meccanismo-orologio');velo(.5,'#07050a');
      R(0,82,W,38,'rgba(14,8,4,.72)');R(0,82,W,1,'#6a4a28');
      /* l'asta che porta il moto dall'ultima ruota al quadrante */
      g.save();g.strokeStyle='#3a2408';g.lineWidth=3.2;g.beginPath();g.moveTo(GP[5][0],GP[5][1]);g.lineTo(190,50);g.stroke();g.strokeStyle='#b88a30';g.lineWidth=1.8;g.stroke();g.restore();
      const ang=OR.ang;
      for(let k=0;k<=5;k++){const [x,y]=GP[k];let r=raggioAsse(k);
        if(r===null){ell(x,y,3,3,'#1a0e06');ell(x,y,2,2,'#8a6420');ell(x,y,8,8,'#fff',.12);continue}
        ruota(x,y,r,ang[k]+(k%2?Math.PI/(2*Math.max(8,Math.round(2*Math.PI*r/4.6))):0))}
      /* quadrante piccolo con la lancetta mossa dall'ultima ruota */
      {const q=emb('ing_quadrante_r2'),l=emb('ing_lancetta_r2');if(ok(q)){g.save();g.imageSmoothingEnabled=false;g.drawImage(q,185,29,42,42);g.restore()}
       if(ok(l)){g.save();g.translate(206,50);g.rotate(ang[5]*.5);g.imageSmoothingEnabled=false;g.drawImage(l,-2,-14.4,4,18);g.restore()}}
      ui9('ui_placca_s_r1',6,16,32,12);txt('PESO',13,20,'#f0c0a0');ui9('ui_placca_s_r1',182,8,46,12);txt('LANCETTE',188,12,'#e8dcb4');
      /* il cassetto con le ruote */
      GRUOTE.forEach((r,i)=>{if(OR.asse.includes(i)||(OR.drag&&OR.drag.i===i&&OR.drag.mosso))return;const [x,y]=GTR[i];ruota(x,y,r,0);if(OR.sel===i){g.save();g.strokeStyle='#fff6c0';g.lineWidth=1;g.setLineDash([2,2]);g.beginPath();g.arc(x,y,r+3.5,0,7);g.stroke();g.restore()}});
      if(OR.sel!==null&&!OR.via){ui9('ui_placca_r1',52,66,136,14);txt('TRASCINALA SU UN ASSE',60,71,'#f4e2b0')}
      /* (21 dic) ruota trascinata: l'asse libero piu' vicino si illumina */
      if(OR.drag&&OR.drag.mosso){const d=OR.drag,k=asseVicino(d.x,d.y);if(k)ell(GP[k][0],GP[k][1],9,9,'#ffe9a0',.35);ruota(d.x,d.y,GRUOTE[d.i],0)}}
    if(OR.cara>0){g.save();g.globalAlpha=Math.min(1,OR.cara);bg('fin-orologio');g.restore()}
    if(OR.aperto>0){g.save();g.globalAlpha=Math.min(1,OR.aperto);bg('fin-orologio-aperto');g.restore()}
    if(OR.cara>0){g.save();g.globalAlpha=Math.min(1,OR.cara);numeri();lancetta(4*Math.PI/3,13,'#181008');ell(120,43,2,2,'#8a2a20',1);g.restore()}},
  sopra(){if(OR.g>0)glitch(OR.g)},
  aggiorna(s,dt){if(OR.g>0)OR.g=Math.max(0,OR.g-dt*.6);if(OR.aperto>0&&OR.aperto<1)OR.aperto+=dt*1.4;
    if(OR.via){if(OR.cara<1&&OR.tsol>=2.4)OR.cara=Math.min(1,OR.cara+dt*.9);return}
    const c=connessi();if(c!==OR.conn){if(c>OR.conn)sfx.clic();OR.conn=c}
    const w=1.1*dt;OR.ang[0]+=w;
    for(let k=1;k<=5;k++){if(OR.conn<k)continue;OR.ang[k]+=(k%2?-1:1)*w*GR0/raggioAsse(k)}
    if(OR.conn===5)OR.tsol+=dt;else OR.tsol=Math.max(0,OR.tsol-dt*2);
    if(OR.tsol>=2.4&&!OR.via){OR.via=true;s.sequenza(async()=>{St().ora=1;suono('ingranaggi',.5);await pausa(2.4);suono('campana',.8);await pausa(1.8);suono('campana',.8);await pausa(1.6);OR.g=1.3;A.sting('glitch');await pausa(1.8);
      OR.aperto=.01;suono('botola',.5);await pausa(1.4);await dialogo(s,[['INDIANA','Ha ripreso a camminare.'],['NICK','Lo sportello si è aperto. Dentro c\'è una pergamena.']]);vai(s,'f-manoscritto')})}},
  indietro:s=>vai(s,'f-meccanismo',{x:146,y:112,dir:'S'}),
  entra(s){OR.via=false;OR.g=0;OR.aperto=0;OR.cara=0;OR.tsol=0;OR.asse=[null,null,null,null];OR.drag=null;OR.sel=null;OR.ang=[0,0,0,0,0,0];OR.conn=0;OR.aiuto=0;scn('fin-orologio-aperto');scn('fin-orologio');['ing_quadrante_r2','ing_lancetta_r2','ing_ruota0_r2','ing_ruota1_r2','ing_ruota2_r2','ing_ruota3_r2','ing_ruota4_r2'].forEach(n=>emb(n));fadeTo(0,1.6);
    s.sequenza(async()=>{await pausa(.6);await dialogo(s,[['INDIANA','Lo sportello sotto il quadrante si apre solo quando l\'orologio riparte. Il peso fa girare la prima ruota.'],
      ['NICK','E l\'ultima ruota muove le lancette. Ma in mezzo ne mancano quattro.'],['LARA','Nel cassetto ce ne sono cinque, di misure diverse. Trascinale sugli assi: ogni ruota deve toccare la vicina, dente dentro dente.']])})},
  /* (21 dic) le ruote si trascinano dal cassetto agli assi, tra un asse e l'altro e di nuovo nel cassetto; resta valido anche il tocco ruota + tocco asse */
  premi(s,x,y){if(OR.via)return false;
    for(let k=1;k<=4;k++){const t=OR.asse[k-1];if(t===null)continue;if(Math.hypot(x-GP[k][0],y-GP[k][1])<GRUOTE[t]){OR.drag={i:t,da:k,x,y,x0:x,y0:y,mosso:false};return true}}
    for(let i=0;i<GRUOTE.length;i++){if(OR.asse.includes(i))continue;if(Math.hypot(x-GTR[i][0],y-GTR[i][1])<GRUOTE[i]+2){OR.drag={i,da:0,x,y,x0:x,y0:y,mosso:false};return true}}
    return false},
  muovi(s,x,y){const d=OR.drag;if(!d)return;d.x=x;d.y=y;if(!d.mosso&&Math.hypot(x-d.x0,y-d.y0)>4){d.mosso=true;if(d.da){OR.asse[d.da-1]=null;d.da=0;sfx.clic()}OR.sel=null}},
  su(s,x,y){const d=OR.drag;if(!d)return;OR.drag=null;
    if(!d.mosso){if(d.da){OR.asse[d.da-1]=null;OR.sel=null;sfx.thud()}else{OR.sel=OR.sel===d.i?null:d.i;sfx.clic()}return}
    const k=asseVicino(x,y);if(k){OR.asse[k-1]=d.i;sfx.thud();suono('ingranaggi',.25)}else sfx.plic()},
  async tocco(s,x,y){if(OR.via)return;
    /* un asse vuoto: ci monta la ruota scelta */
    for(let k=1;k<=4;k++){if(OR.asse[k-1]!==null)continue;if(Math.hypot(x-GP[k][0],y-GP[k][1])<14){
      if(OR.sel===null){sfx.no();OR.aiuto++;if(OR.aiuto===3)await parla(s,'LARA','Prima scegli una ruota dal cassetto, poi tocca l\'asse.');return}
      OR.asse[k-1]=OR.sel;OR.sel=null;sfx.thud();suono('ingranaggi',.25);return}}
    if(dentro(x,y,[176,28,60,44])){await parla(s,'NICK','Si muoverà quando il moto arriverà fin qui.');return}}});

/* ================= 18. IL MANOSCRITTO ================= */
primo({id:'f-manoscritto',tema:'fin-torre',
  disegna(){bg('fin-pergamena')},
  entra(s){fadeTo(0,1.4);s.sequenza(async()=>{await pausa(1.2);
    await dialogo(s,[['NICK','Una chiesa. La chiesa nera.'],['LARA','«San Pietro a Casaglia, in Mugello. Lungo la ferrovia faentina, dopo tre gallerie.»'],['NICK','E qui, in fondo, un alfabeto. Con questo si legge il libro blu.'],
      ['LARA','«La luce della grande rosa infiamma l\'ottone. Là dove nasce il giorno, per primo. Poi nel cielo alto, dove il sole non ha ombra.»'],['NICK','«Poi dove il giorno muore. E infine il buio, ai piedi di tutto.»'],
      ['LARA','Si sta facendo buio.'],['INDIANA','Tra poco parte l\'ultimo treno. Se vi sbrigate, fate in tempo a prenderlo.']]);
    St().mano=1;dai('manoscritto');vai(s,'f-stazione',{x:30,y:116,dir:'E'})})}});

/* ================= 19. LA STAZIONE ================= */
luogo({id:'f-stazione',tema:'fin-treno',pioggia:.45,sfondo:'img/scene/treno-stazione-partenza.png',superficie:'piastrelle',
  ambiente:{stanza:0,vento:.2,foglie:0,aria:0,pioggia:.45,fuoco:0},
  partenza:{x:30,y:117,dir:'E'},attori:[GEO(16,114,'E'),{nome:'controllore-del-treno',etichetta:'CONTROLLORE',x:82,y:105,dir:'S'}],
  area:[[24,110],[66,98],[94,98],[134,119],[8,119]],rif:[112,1.4],
  punti:[{nome:'TRENO',rect:[128,48,102,60],cammina:{x:112,y:114,dir:'E'},usa:async s=>{await parla(s,'CONTROLLORE','In carrozza. Si parte.');vai(s,'f-treno')}},
    {nome:'OROLOGIO',rect:[84,26,26,26],cammina:{x:70,y:110,dir:'N'},usa:async s=>parla(s,'NICK','Un orologio di stazione. Con due lancette, per fortuna.')}],
  parla:{'controllore-del-treno':async s=>{await dialogo(s,[['NICK','Questo treno arriva fino a Casaglia?'],['CONTROLLORE','È qui solo per questo.']]);   // (20 dic) poi salgono tutti e si continua con l'enigma del treno
      const C=s.attori['controllore-del-treno'];await Promise.all([C.vaiA(100,112,false,'E'),cammina(s,[112,114],[104,116],'E')]);await pausa(.4);vai(s,'f-treno')},
    donna:async s=>parla(s,'LARA','Piove anche qui. Saliamo.')},
  entra(s){fadeTo(0,1.2);suono('treno',.25)}});

/* ================= 20. IL TRENO: COSA E' CAMBIATO ================= */
const TR={giro:0,fase:'guarda',buio:0,err:0};
/* uno sfondo per stato: treno-interno_t0..t3 (_strumenti/finale_v4.py) */
const BERSAGLI=[[[70,8,19,18]],[[8,66,28,50],[165,66,24,50]],[[12,26,34,44]]];
const COMMENTI=['La valigia era marrone. Adesso è rossa.','L\'ombrello ha cambiato sedile. E non l\'ha toccato nessuno.','Sul vetro appannato c\'è il nodo. L\'ha disegnato un dito. Da dentro.'];
async function galleria(s){TR.fase='buio';const stop=suono('galleria',.8);for(let i=0;i<=12;i++){TR.buio=i/12;await pausa(.05)}await pausa(1.7);TR.fase='cerca';for(let i=12;i>=0;i--){TR.buio=i/12;await pausa(.05)}}
/* (21 dic) il treno corre: dai finestrini scorre il paesaggio (Gemini: colline lente + alberi e pali veloci, in prospettiva), con la pioggia obliqua sul vetro;
   tutto l'interno vibra appena; il vapore della tazza sale (fumo esistente, piccolo e trasparente). Finestrini = rettangoli in px logici, 'd' = verso di scorrimento. */
const FIN_TR=[[7,18,45.5,61,-1],[67,35,33,36.5,-1],[107,46,13,21,-1],[124,51,7,14,-1],[214,11,25,69.5,1],[190,38.5,13.5,32.5,1],[180,53,5,13.5,1]];
function trenoCorre(gg,n){const t=A.now(),col=emb('fx_treno_colline_r1'),fp=emb('fx_treno_primopiano_r1');
  const vx=Math.round((Math.sin(t*41)*.5+Math.sin(t*27.3+1)*.5)*1.2)*.25,vy=Math.round((Math.sin(t*33+2)*.5+Math.sin(t*57)*.5)*1.6)*.25;   // 1 px di schermo = .25 logico: niente sfocature
  gg.save();gg.translate(vx,vy);R(-2,-2,W+4,H+4,'#0a0f12');
  for(const [x,y,w,h,d] of FIN_TR){gg.save();gg.beginPath();gg.rect(x-1,y-1,w+2,h+2);gg.clip();gg.imageSmoothingEnabled=false;
    for(const [im,v,al] of [[col,.32,1],[fp,1.15,1]])if(ok(im)){const k=(h+2)/im.naturalHeight,sw=im.naturalWidth*k,off=((t*v*h)%sw+sw)%sw;gg.globalAlpha=al;
      for(let xx=d<0?x-off:x+off-sw;xx<x+w+1;xx+=sw)gg.drawImage(im,Math.round(xx*4)/4,y-1,sw,h+2)}
    gg.globalAlpha=.22;R(x-1,y-1,w+2,h+2,'#06121a');gg.globalAlpha=1;   // notte
    gg.restore();pioggia(gg,x,y,x+w,y+h,70,170,.17,t,.5,d<0?.38:-.38)}
  bg('treno-interno_t'+n+'_r5');
  const fu=[0,1,2,3].map(i=>emb('fx_fumo'+i+'_r1'));   // vapore della tazza: i soliti sbuffi, piccoli e molto trasparenti
  gg.save();gg.imageSmoothingEnabled=false;
  for(let q=0;q<4;q++){const ph=((t*.42+q/4)%1),im=fu[Math.min(3,Math.floor(ph*4))];if(!ok(im))continue;
    const sz=4+ph*8,px=99.2+Math.sin(t*1.7+q*2.1)*1.3*ph,py=67-ph*21;gg.globalAlpha=Math.sin(Math.PI*ph)*.2;gg.drawImage(im,px-sz/2,py-sz/2,sz,sz*im.naturalHeight/im.naturalWidth)}
  gg.restore();gg.restore()}
primo({id:'f-treno',tema:'fin-treno',pioggia:.3,
  disegna(gg){const n=Math.min(3,TR.giro+(TR.fase==='cerca'||TR.fase==='fatto'?1:0));trenoCorre(gg||g,n)},   // (21 dic) sfondi _r5: finestrini trasparenti, il paesaggio scorre dietro
  attori:[{nome:'controllore-del-treno',etichetta:'CONTROLLORE',x:128,y:100,dir:'S'}],rif:[100,1.5],
  sopra(){velo(TR.buio)},   // (20 dic) niente tasto «galleria»: le gallerie partono da sole
  entra(s){const f=St();TR.giro=f.giro||0;if(TR.giro>2)TR.giro=0;TR.fase='guarda';TR.buio=0;TR.err=0;for(let i=0;i<4;i++)scn('treno-interno_t'+i+'_r5');emb('fx_treno_colline_r1');emb('fx_treno_primopiano_r1');emb('fx_pioggia_r4');for(let i=0;i<4;i++)emb('fx_fumo'+i+'_r1');scn('treno-arrivo_r2');emb('treno_vapore_r1');fadeTo(0,1.4);suono('treno',.3);
    s.sequenza(async()=>{await pausa(.7);if(TR.giro===0)await dialogo(s,[['CONTROLLORE','Non vi chiederò dei biglietti, ma se sapete vedere dopo il buio.'],['NICK','Era notte e fuori pioveva!']]);   // (20 dic) parole di Graziano
      await pausa(1.2);await galleria(s)})},
  async tocco(s,x,y){
    if(dentro(x,y,[116,46,24,56])){await parla(s,'CONTROLLORE','Guardate bene, prima del buio. Dopo la galleria una sola cosa sarà cambiata: toccatela. Sono tre gallerie.');return}   // (21 dic) ripete lo scopo del gioco
    if(TR.fase==='guarda'){await parla(s,'NICK','Le valigie, l\'ombrello, il cappello, la mela, i finestrini. Me li devo ricordare.');return}
    if(TR.fase!=='cerca')return;
    if(BERSAGLI[TR.giro].some(r=>dentro(x,y,r))){TR.fase='fatto';A.sting('scoperta',.6);TR.err=0;
      await parla(s,'NICK',COMMENTI[TR.giro]);
      if(TR.giro<2){await parla(s,'CONTROLLORE',TR.giro===0?'Bene. Seconda galleria.':'Occhio di chi guarda. Terza, e ultima.');TR.giro++;St().giro=TR.giro;TR.fase='guarda';await pausa(1.2);await galleria(s)}
      else{await dialogo(s,[['CONTROLLORE','Quello non può succedere.'],['CONTROLLORE','Eppure siete arrivati.']]);St().giro=0;St().treno=1;vai(s,'f-arrivo-treno')}
      return}
    sfx.no()}});   // (20 dic) sbaglio: solo il suono, si resta in cerca finche' non si trova la differenza

/* (16 dic) il treno arriva dalla nebbia e rallenta: ingrandito attorno al punto di fuga dei binari */
function alone(gg,x,y,r,a,col){const q=gg.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba('+col+','+a+')');q.addColorStop(.35,'rgba('+col+','+a*.4+')');q.addColorStop(1,'rgba('+col+',0)');gg.fillStyle=q;gg.fillRect(x-r,y-r,r*2,r*2)}
function arrivoTreno(gg,t){bg('treno-arrivo_r2');
  const VX=112,VY=71,T=6,e=Math.min(1,t/T),s0=.028,s1=.245,s=1/(1/s1+(1/s0-1/s1)*Math.pow(1-e,1.8)),vicino=(s-s0)/(s1-s0),i=emb('treno_vapore_r1');
  const P=(x,y)=>[VX+(x-463)*s,VY+(y-107-.146*(x-463))*s];   // da un punto del disegno allo schermo
  if(ok(i)){gg.save();gg.globalAlpha=Math.min(1,t/1.4)*Math.min(1,.35+vicino*2);gg.imageSmoothingEnabled=true;gg.imageSmoothingQuality='high';
    gg.translate(VX,VY);gg.transform(1,-.146,0,1,0,0);gg.scale(s,s);gg.drawImage(i,-463,-107,440,185);gg.restore()}
  gg.save();
  /* la nebbia che lo avvolge, via via piu' leggera */
  const [cx,cy]=P(240,100);alone(gg,cx,cy,10+150*s,.62*(1-vicino),'38,96,100');
  /* fumo dal camino: sbuffi che salgono e restano indietro */
  const [fx,fy]=P(108,6),vp=emb('fx_vapore_treno_r4');   // (19 dic) vapore illustrato (Gemini, 4 fotogrammi) al posto degli aloni
  for(let k=0;k<9;k++){const a=((t*.75+k/9)%1),r=(3+a*15)*(s/s1)+1,px=fx+a*46*(s/s1)+Math.sin(k*2.3+t)*2*a,py=fy-a*24*(s/s1);
    if(ok(vp)){gg.save();gg.imageSmoothingEnabled=false;gg.globalAlpha=Math.min(1,(1-a*.7)*.95*Math.min(1,t/1.2));const w=r*3.4,fr=Math.min(3,Math.floor(a*4));gg.drawImage(vp,fr*128,0,128,128,px-w*.65,py-w*.6,w,w);gg.restore()}
    else alone(gg,px,py,r,.34*(1-a)*Math.min(1,t/1.2),'150,176,178')}
  /* il faro: alone nella nebbia e fascio verso chi guarda */
  gg.globalCompositeOperation='lighter';const [lx,ly]=P(75,23),tremo=1+.04*Math.sin(t*23)+.03*Math.sin(t*7.3),su=Math.min(1,t/.8);
  {const fa=emb('fx_faro_alone_r4'),fc=emb('fx_faro_cono_r4');   // (19 dic) alone e fascio del faro illustrati (Gemini), additivi
    if(ok(fa)&&ok(fc)){gg.imageSmoothingEnabled=false;const R1=(9+88*s)*tremo,R2=(2+14*s)*tremo;
      gg.save();gg.translate(lx,ly);gg.rotate(2.59);gg.globalAlpha=.55*su;gg.drawImage(fc,-3,-27,86,54);gg.restore();
      gg.globalAlpha=Math.min(1,(.42+.2*(1-vicino))*su*1.6);gg.drawImage(fa,lx-R1*1.2,ly-R1*1.2*fa.naturalHeight/fa.naturalWidth,R1*2.4,R1*2.4*fa.naturalHeight/fa.naturalWidth);
      gg.globalAlpha=Math.min(1,.9*su);gg.drawImage(fa,lx-R2*1.2,ly-R2*1.2*fa.naturalHeight/fa.naturalWidth,R2*2.4,R2*2.4*fa.naturalHeight/fa.naturalWidth);gg.globalAlpha=1}
    else{  alone(gg,lx,ly,(9+88*s)*tremo,(.42+.2*(1-vicino))*su,'255,214,140');alone(gg,lx,ly,(2+14*s)*tremo,.9*su,'255,244,210');
    const q=gg.createLinearGradient(lx,ly,lx-60,ly+34);q.addColorStop(0,'rgba(255,220,150,'+.2*su+')');q.addColorStop(1,'rgba(255,220,150,0)');gg.fillStyle=q;
    gg.beginPath();gg.moveTo(lx,ly);gg.lineTo(lx-70,ly+14);gg.lineTo(lx-44,ly+56);gg.closePath();gg.fill();}}
  gg.restore()}
film({id:'f-arrivo-treno',tema:'fin-treno',pioggia:.4,
  passi:[{disegna:arrivoTreno,entra:()=>{suono('treno',.55);scn('treno-arrivo_r2');emb('treno_vapore_r1');emb('fx_faro_alone_r4');emb('fx_faro_cono_r4');emb('fx_vapore_treno_r4')},intero:true,prima:6.6,righe:[['LARA','Casaglia. Scendiamo solo noi.']],dopo:1.4}],
  fine:s=>vai(s,'f-chiesa-fuori',{x:68,y:117,dir:'E'})});

/* ================= 21. LA CHIESA NERA ================= */
luogo({id:'f-chiesa-fuori',tema:'fin-chiesa',pioggia:.5,sfondo:'img/scene/chiesa-nera_r2.png',
  ambiente:{stanza:0,vento:.5,foglie:.4,aria:0,pioggia:.5,fuoco:0},
  partenza:{x:68,y:117,dir:'E'},attori:[GEO(52,115,'E')],area:[[20,108],[220,108],[238,119],[2,119]],rif:[114,1.25],
  uscite:[{nome:'PORTONE',rect:[106,62,26,46],cammina:{x:119,y:109,dir:'N'},verso:'f-chiesa',arrivo:{x:112,y:118,dir:'N'}}],
  parla:{donna:async s=>parla(s,'LARA','Il portone è socchiuso. Ci aspettano.')},
  entra(s){fadeTo(0,1.2);if(!St().chiesaVista){St().chiesaVista=1;s.sequenza(async()=>{await pausa(.6);await dialogo(s,[['NICK','Il simbolo del sogno non c\'è. Ma la chiesa è proprio quella.'],['LARA','Entriamo, prima di ripensarci.']])})}}});
const CH={fr:false};
luogo({id:'f-chiesa',tema:'fin-chiesa',alChiuso:true,sfondo:'img/scene/fin-chiesa-interno_r3.png',
  disegnaSfondo(){bg(St().botola?'fin-chiesa-botola_r3':'fin-chiesa-interno_r3');   // (21 dic) il rosone e' coperto dal drappo fin dall'ingresso, finche' non si tira la fune
    if(!St().botola&&!St().drappoGiu){const dm=emb('fo_drappo_rosone_r4');if(ok(dm)){g.save();g.imageSmoothingEnabled=false;g.drawImage(dm,120-dm.naturalWidth/8,15,dm.naturalWidth/4,dm.naturalHeight/4);g.restore()}}},
  partenza:{x:112,y:118,dir:'N'},attori:[GEO(94,117,'N')],area:[[88,103],[128,103],[128,119],[78,119]],rif:[108,1.3],
  uscite:[{nome:'PORTONE',rect:[60,117,120,3],cammina:{x:120,y:119,dir:'S'},verso:'f-chiesa-fuori',arrivo:{x:119,y:112,dir:'S'}}],
  punti:[{nome:'ROSONE',rect:[104,22,34,32],cammina:{x:118,y:105,dir:'N'},usa:async s=>{if(St().botola)vai(s,'f-cripta',{x:60,y:116,dir:'E'});else vai(s,'f-rosone')}},
    {nome:'ALTARE',rect:[102,70,36,28],cammina:{x:120,y:104,dir:'N'},usa:async s=>{if(St().botola)vai(s,'f-cripta',{x:60,y:116,dir:'E'});else vai(s,'f-rosone')}},
    {nome:'PANCHE',rect:[150,82,44,22],cammina:{x:156,y:114,dir:'E'},usa:async s=>parla(s,'NICK','Panche vuote. Non c\'è polvere: qualcuno le usa.')}],
  parla:{donna:async s=>parla(s,'LARA',St().botola?'La botola è aperta. Scendiamo.':'Rileggiamo la pergamena, se serve.')},
  entra(s){fadeTo(0,1.2);suono('organo',.35);St().navata=1;dai('manoscritto')}});   // (21 dic) la pergamena resta nell'inventario   // (21 dic) nessuna battuta all'ingresso: gli indizi sono nella pergamena

/* ================= 22. IL ROSONE E I TRE SPECCHI ================= */
/* (21 dic) NUOVO ENIGMA DEL ROSONE: drappo con fune -> la luce entra -> si trascina il piatto sulla colonna -> il piatto la manda sullo specchio girevole
   -> lo specchio la proietta sulle mattonelle d'ottone. Tocco sul piatto = luce a sinistra/destra, tocco sullo specchio = piu' in alto/in basso. Le mattonelle
   si accendono se la luce ci sta ferma e se e' il turno giusto (alba a sinistra, mezzogiorno in alto, tramonto a destra, notte in basso, come dice la pergamena). */
const RO={p:1,l:1,accesi:[],err:0,flash:0,aperta:false,dr:0,drT:0,pos:false,px:92,py:111,drag:null,qI:-1,qT:0};
const ORDR=[[0,1],[1,0],[2,1],[1,2]];
const RO_R=[120,37],RO_PT=[66,92],RO_M=[176,84],RO_LT=[66,91];   // il piatto e' la vaschetta sulla colonna, lo specchio e' sul leggio: tutti e due fanno parte dello sfondo disegnato da Gemini
const RO_Y=[90.8,95.3,101.5],spot=()=>[120+(RO.p-1)*13,RO_Y[RO.l]];
function mattonella(i,acc){const [p,l]=ORDR[i],x=120+(p-1)*13,y=RO_Y[l],im=emb('fx_bagliore_candela_r1');   // le mattonelle d'ottone sono nello sfondo (Gemini): qui solo la luce quando si accendono
  if(acc&&ok(im)){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.85;g.drawImage(im,x-11,y-4.5,22,9);g.restore()}}
function fascio(a,b,w,al){const im=emb('fx_fascio_r4');   // (19 dic) fascio illustrato (Gemini), steso lungo il segmento a-b in additivo
  if(!ok(im)){g.save();g.globalAlpha=al;g.strokeStyle='#cfe8ff';g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();g.restore();return}
  const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),h=w*5;g.save();g.translate(a[0],a[1]);g.rotate(Math.atan2(dy,dx));g.globalCompositeOperation='lighter';g.globalAlpha=Math.min(1,al*2.4);g.imageSmoothingEnabled=false;g.drawImage(im,0,-h/2,L,h);g.restore()}
const roPiatto=()=>RO_PT;
/* (21 dic) niente tempi ne' azzeramenti: la mattonella si accende quando il fascio ci arriva nel turno giusto; una sbagliata fa solo un suono */
async function roControlla(s){const i=ORDR.findIndex(([p,l])=>p===RO.p&&l===RO.l);
  if(i<0||RO.accesi.includes(i)||RO.aperta)return;
  if(i!==RO.accesi.length){sfx.no();return}
  RO.flash=1;sfx.thud();RO.accesi.push(i);A.sting('scoperta',.5);
  if(RO.accesi.length===4){await pausa(1.2);suono('botola',.9);RO.aperta=true;St().botola=1;A.sting('simbolo');await pausa(2.4);
    await parla(s,'LARA','Si è aperta. C\'è una scala.');vai(s,'f-cripta',{x:60,y:116,dir:'E'})}}
primo({id:'f-rosone',tema:'fin-chiesa',inventario:true,
  disegna(){bg(RO.aperta?'fin-chiesa-botola_r3':'fin-chiesa-interno_r3');
    if(RO.aperta)return;
    const now=performance.now(),dd=RO.dr===1?Math.min(1,(now-RO.drT)/1300):RO.dr===2?1:0;
    for(let i=0;i<4;i++)mattonella(i,RO.accesi.includes(i));
    /* fascio di luce: appena cade il drappo entra dal rosone verso sinistra */
    if(dd>0){const lt=Math.max(0,dd*1.6-.6),al=(.22+.05*Math.sin(now/200))*lt;
      if(!RO.pos){fascio(RO_R,RO_LT,2.4,al);ell(RO_LT[0],RO_LT[1],5,2,'#e8f4ff',.45*lt)}
      else{const sp=spot();fascio(RO_R,RO_PT,2.4,al);fascio(RO_PT,RO_M,1.6,al);fascio(RO_M,sp,1.6,al+.12);
        
        ell(sp[0],sp[1],5+RO.flash*8,2.4+RO.flash*4,'#ffffff',.4+RO.flash*.4)}}
    /* lampi di luce sulla vaschetta (piatto) e sullo specchio, che sono nello sfondo */
    if(dd>=1){const k=.5+.25*Math.sin(now/180);ell(RO_PT[0],RO_PT[1]-1,6,2.2,'#e8f4ff',RO.pos?.5:k*.8);
      if(RO.pos)ell(RO_M[0]+(RO.l-1)*1.2,RO_M[1],2.2,3.2,'#ffffff',.55+.2*Math.sin(now/150))}
    /* il drappo che copre il rosone (cade quando si tira la fune) */
    if(dd<1){const dm=emb('fo_drappo_rosone_r4');if(ok(dm)){g.save();g.imageSmoothingEnabled=false;g.globalAlpha=1-dd*.85;
      g.drawImage(dm,120-dm.naturalWidth/8,15+dd*dd*46,dm.naturalWidth/4,dm.naturalHeight/4);g.restore()}}
    },
  aggiorna(s,dt){if(RO.flash>0)RO.flash=Math.max(0,RO.flash-dt*2);
    if(RO.dr===1&&performance.now()-RO.drT>1300){RO.dr=2;St().drappoGiu=1}
    },
  indietro:s=>vai(s,'f-chiesa',{x:120,y:106,dir:'S'}),
  entra(s){St().rosVisto=1;RO.toccato=false;RO.p=1;RO.l=1;RO.accesi=[];RO.flash=0;RO.aperta=false;RO.dr=0;RO.pos=false;RO.drag=null;RO.qI=-1;RO.lock=false;RO.err=0;
    scn('fin-chiesa-botola_r3');fadeTo(0,1.6);RO.dr=St().drappoGiu?2:0},
  premi(s,x,y){   /* la vaschetta sulla colonna si trascina verso sinistra tenendo premuto */
    if(RO.aperta||RO.dr!==2||RO.pos)return false;
    if(dentro(x,y,[52,82,30,26])){RO.pos=true;RO.drag=[x,y];RO.toccato=true;sfx.clic();RO.qI=-1;RO.qT=performance.now();return true}return false},   // (21 dic) basta premere la vaschetta (o trascinarla): si orienta subito verso lo specchio
  muovi(s,x,y){if(RO.drag&&x<RO.drag[0]-6&&!RO.pos){RO.pos=true;RO.drag=null;sfx.clic();RO.qI=-1;RO.qT=performance.now()}},
  su(s,x,y){RO.drag=null},
  async tocco(s,x,y){if(RO.aperta)return;
    if(RO.dr===0){if(dentro(x,y,[108,40,24,30])){RO.toccato=true;RO.dr=1;RO.drT=performance.now();suono('botola',.4);
        await pausa(1.5);await parla(s,'NICK','La luce cade in basso a sinistra.')}
      return}
    if(RO.dr!==2||!RO.pos)return;
    if(dentro(x,y,[52,82,30,26])){RO.p=(RO.p+1)%3;sfx.clic();await roControlla(s);return}
    if(dentro(x,y,[164,70,24,30])){RO.l=(RO.l+1)%3;sfx.clic();await roControlla(s);return}}});

/* ================= 23. LA CRIPTA ================= */
luogo({id:'f-cripta',tema:'fin-cripta',alChiuso:true,sfondo:'img/scene/hacker-cripta.png',
  partenza:{x:60,y:116,dir:'E'},attori:[GEO(46,113,'E')],area:[[44,108],[196,108],[204,119],[34,119]],rif:[114,1.9],
  punti:[{nome:'SCHERMI',rect:[100,30,84,56],cammina:{x:140,y:110,dir:'N'},usa:async s=>{if(St().schermi)vai(s,'f-trasf');else vai(s,'f-schermi')}},
    {nome:'SCALA',rect:[30,50,36,46],cammina:{x:50,y:110,dir:'W'},usa:async s=>parla(s,'NICK','Indietro non si torna. Non adesso.')}],
  parla:{donna:async s=>parla(s,'LARA','Stanno aspettando che li tocchiamo.')},
  entra(s){fadeTo(0,1.2);if(!St().criptaVista){St().criptaVista=1;s.sequenza(async()=>{await pausa(.8);await dialogo(s,[['NICK','Schermi. Vecchi calcolatori. Qualcuno li tiene accesi.'],['LARA','Guarda cosa mostrano, Nick. Quelli siamo noi.']])})}}});

/* ================= 24. GLI SCHERMI (l'enigma piu' difficile, 4 fasi salvate) ================= */
const SC=[
  {img:'giorno-baita-salotto',nome:'LA BAITA',let:'R',r:[84,95,56,22],falso(){og4('tappeto_tp',84,95)},detto:'Quel tappeto a zigzag, in baita, non c\'era.'},
  {img:'tram-novoli-interno-pioggia',nome:'IL TRAM',let:'O',r:[112,8,18,24],falso(){R(120,4,1,6,'#2a1c10');ell(120,18,10,10,'#ffc850',.18);og('lanterna',115,9)},detto:'Una lanterna da baita, su un tram.'},
  {img:'firenze-palazzo-vecchio',nome:'PALAZZO VECCHIO',let:'X',r:[92,16,24,32],falso(){og4('antenna_grande',92,18)},detto:'Un\'antenna parabolica sul tetto di Palazzo Vecchio.'},
  {vero:'biblioteca-interno',img:'biblioteca-interno-tv_r1',nome:'LA BIBLIOTECA',let:'V',r:[21,70,26,22],falso(){},detto:'Un televisore in sala di lettura.'},
  {img:'giorno-torre-vicolo',nome:'LA TORRE',let:'E',r:[56,82,42,28],falso(){og4('capra_palo',56,83)},detto:'Una capra legata a un palo. Nel vicolo non c\'era.'},
  {vero:'treno-interno',img:'treno-interno-giorno_r1',nome:'IL TRENO',let:'T',r:[8,20,44,58],altri:[[66,34,34,38],[104,40,34,26],[176,38,30,30],[214,14,26,62]],falso(){},detto:'Fuori pioveva da quando siamo saliti.'}];
const SHUF=[3,0,5,2,4,1],PAROLA='VORTEX';
const SH={seq:[],err:0,metti:[],g:0};
const posM=k=>[8+(k%3)*76,14+Math.floor(k/3)*46];
function monitor(k,i,num){const [x,y]=posM(k),hx=x+5,hy=y+2.5;   // (19 dic) cornice illustrata (Gemini) al posto dei rettangoli tracciati; lo schermo e' il buco 62x31
  const im=scn(SC[i].vero||SC[i].img);if(ok(im))g.drawImage(im,hx,hy,62,31);
  g.save();g.globalAlpha=.2;for(let j=hy;j<hy+31;j+=2)R(hx,j,62,1,'#001a0c');g.restore();
  const bz=emb('fin_monitor_r4');if(ok(bz)){g.save();g.imageSmoothingEnabled=false;g.drawImage(bz,x-.12,y-3.06,bz.naturalWidth/4,bz.naturalHeight/4);g.restore()}else{R(x-3,y-3,78,41,'#2a2e34');R(hx,hy,62,31,'#11151a')}
  og('monitor',x-3,y-3,78,43);
  if(num){R(hx,hy,9,9,'#000');txt(String(num),hx+3,hy+2,'#70f0a0')}}
const SLOT=h=>{const a=h*Math.PI/3;return [120+Math.sin(a)*40,52-Math.cos(a)*32]};
function casella(x,y,l,acc){const im=emb(acc?'fin_casella_on_r4':'fin_casella_off_r4');   // (19 dic) tasto illustrato (Gemini)
  if(ok(im)){g.save();g.imageSmoothingEnabled=false;g.drawImage(im,x-7.5,y-7.5,15,15);g.restore()}else{R(x-7,y-7,15,15,acc?'#70f0a0':'#3a7a58');R(x-6,y-6,13,13,'#04120a')}
  if(l){const lt=emb('fin_lettere_r4'),ix='VORTEX'.indexOf(l);   // (19 dic) lettera illustrata, ben leggibile
    if(ok(lt)&&ix>=0){g.save();g.imageSmoothingEnabled=false;g.globalAlpha=acc?1:.9;g.drawImage(lt,ix*40,0,40,40,x-5.5,y-5.5,11,11);g.restore()}else txt(l,x-2,y-4,'#a8ffc8',2)}}
const faseSch=()=>St().fase||1;
primo({id:'f-schermi',tema:'fin-cripta',
  disegna(){const f=St(),F=faseSch();
    if(F===1){bg('hacker-cripta');velo(.72);SHUF.forEach((i,k)=>{const n=SH.seq.indexOf(i);monitor(k,i,n>=0?n+1:0)});txt('IN CHE ORDINE LI AVETE VISSUTI?',60,3,'#70f0a0')}
    else if(F===2){const d=Math.min(5,f.det||0),s=SC[d];bg(s.img);s.falso();R(0,0,W,8,'rgba(2,10,6,.85)');txt('SCHERMO '+(d+1)+' DI 6 - COSA NON VA?',4,2,'#70f0a0');
      for(let k=0;k<6;k++)casella(150+k*15,110,k<d?SC[k].let:'',k<d);
      if(SH.err>=3&&Math.sin(performance.now()/160)>0){g.save();g.strokeStyle='#70f0a0';g.strokeRect(s.r[0]+.5,s.r[1]+.5,s.r[2],s.r[3]);g.restore()}}
    else{bg('hacker-cripta');velo(.76);ell(120,52,58,48,'#08160e',.95);txt('IL QUADRANTE DI SAVERIO',76,2,'#70f0a0');
      for(let h=0;h<6;h++){const [x,y]=SLOT((h+1)%6);casella(Math.round(x),Math.round(y),SH.metti[h]!==undefined?SC[SH.metti[h]].let:'',h===SH.metti.length);txt(['I','II','III','IV','V','VI'][h],Math.round(x-2-(h===2?4:h===1||h===3||h===5?2:0)),Math.round(y+10),'#5ac088')}
      SC.forEach((s,i)=>{if(!SH.metti.includes(i))casella(70+i*20,108,s.let,true)})}},
  sopra(){if(SH.g>0)glitch(SH.g)},
  aggiorna(s,dt){if(SH.g>0)SH.g=Math.max(0,SH.g-dt)},
  indietro:s=>vai(s,'f-cripta',{x:140,y:112,dir:'S'}),
  entra(s){SC.forEach(v=>{scn(v.img);if(v.vero)scn(v.vero)});SH.seq=[];SH.err=0;SH.metti=[];SH.g=0;fadeTo(0,1.6);
    if(faseSch()===1)s.sequenza(async()=>{await pausa(.6);await parla(s,'NICK','Sei schermi, sei posti dove siamo stati. Li tocco nell\'ordine in cui li abbiamo vissuti.')})},
  async tocco(s,x,y){const f=St(),F=faseSch();
    if(F===1){const k=[0,1,2,3,4,5].find(k=>{const [mx,my]=posM(k);return dentro(x,y,[mx-3,my-3,78,41])});if(k===undefined)return;const i=SHUF[k];if(SH.seq.includes(i))return;
      if(i!==SH.seq.length){SH.seq=[];SH.err++;SH.g=.5;sfx.no();await parla(s,'NICK','Gli schermi ronzano e ripartono da capo.');
        if(SH.err>=3)await parla(s,'LARA','Comincia da dove ci siamo svegliati: la baita. Poi il tram, Palazzo Vecchio, la biblioteca, la torre, il treno.');return}
      SH.seq.push(i);sfx.clic();
      if(SH.seq.length===6){f.fase=2;f.det=0;SH.err=0;A.sting('scoperta');await pausa(1);SH.g=1;await pausa(1);
        await dialogo(s,[['NICK','Si sono accesi tutti. Ma non sono esattamente come erano.'],['LARA','In ognuno c\'è qualcosa di falso. Trovalo.']])}
      return}
    if(F===2){const d=f.det||0,sc=SC[d];
      if(!dentro(x,y,sc.r)&&!(sc.altri||[]).some(q=>dentro(x,y,q))){sfx.no();SH.err++;if(SH.err===3)await parla(s,'LARA','Aspetta. Guarda lì, dove lampeggia.');return}
      A.sting('scoperta',.5);SH.err=0;SH.g=.6;await parla(s,'NICK',sc.detto);await parla(s,'LARA','Si è accesa una lettera: '+sc.let+'.');f.det=d+1;
      if(f.det===6){f.fase=3;SH.metti=[];await dialogo(s,[['NICK','Sei lettere. E un quadrante con sei posti.'],['LARA','Si leggono come le ore: dalla prima alla sesta.']])}
      return}
    for(let i=0;i<6;i++)if(!SH.metti.includes(i)&&dentro(x,y,[70+i*20-8,100,17,17])){SH.metti.push(i);sfx.clic();
      if(SH.metti.length===6){const w=SH.metti.map(k=>SC[k].let).join('');
        if(w===PAROLA){f.schermi=1;A.sting('simbolo');SH.g=1.4;await pausa(2);await parla(s,'NICK','Vortex.');vai(s,'f-trasf')}
        else{SH.err++;sfx.no();await pausa(.8);SH.metti=[];
          if(SH.err===2)await parla(s,'LARA','Comincia per V.');else if(SH.err===4)await parla(s,'LARA','V, O, R... È il nome di una cosa che gira e tira dentro.');else if(SH.err>=6)await parla(s,'LARA','Vortex, Nick. Scrivi Vortex.');else await parla(s,'NICK','Non dice niente.')}}
      return}
    for(let h=0;h<SH.metti.length;h++){const [sx,sy]=SLOT((h+1)%6);if(Math.hypot(x-sx,y-sy)<10){SH.metti.length=h;sfx.thud();return}}}});

/* ================= 25. IL PRETE, E NEO ================= */
const TF={spenti:0,primo:false,lampi:0,fumo:0,ombra:0,flash:null,facce:false,g:0,t:0};
/* il vetro di ogni schermo acceso di hacker-cripta, misurato dentro la cornice */
const MONITOR=[[106.3,37,12,9],[123,39.4,17,10.7],[144.5,36.6,12,10],[107.5,50.3,11.8,8.6],[123.5,52.6,11,6.9],[136,52.6,5.4,6.9],[145.2,51.2,10.8,8],[159.6,49,17.8,11.4],[134,65,12,7.4],[151.4,64.6,9.8,5.4],[165.2,65,10.2,8.4],[90.6,55.6,6,3.3],[28.4,66,9.6,10.6]];
function spento(x,y,w,h,k){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();R(x,y,w,h,'#0b1311');R(x+1,y+1,w-2,h-2,'#0e1916');
  R(x+1,y+1,w*.4,.5,'#31443e');R(x+1,y+1,.5,h*.35,'#31443e');
  if(k<1){const a=1-k;R(x+w*(1-a)/2,y+h/2-.5,w*a,1,'#baf8d0')}g.restore()}
scena({id:'f-trasf',tema:'fin-rivelazione',alChiuso:true,
  giocatore:'protagonista-esterno',nomeGiocatore:'NICK',partenza:{x:92,y:117,dir:'N'},
  attori:[GEO(70,117,'N'),{nome:'prete',etichetta:'PRETE',x:150,y:112,dir:'N',k:1.04},{nome:'neo',etichetta:'NEO',x:150,y:112,dir:'S',k:1.04}],
  area:[[34,108],[204,108],[204,119],[34,119]],rif:[114,1.9],
  disegnaSfondo(){bg(TF.flash||'hacker-cripta');if(TF.flash)return;
    MONITOR.forEach(([x,y,w,h],i)=>{if(i<TF.spenti)spento(x,y,w,h,(TF.t-(TF.quando[i]||0))/.35);else if(TF.facce){const v=emb('nick_primo_piano_r1');if(ok(v)){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.drawImage(v,x,y-1,w,w*v.naturalHeight/v.naturalWidth);g.globalAlpha=.3;R(x,y,w,h,'#20e070');g.restore()}}})},
  sotto(){if(TF.ombra>0&&!TF.flash){const k=TF.ombra;ell(150,112-34*k,13+4*Math.sin(TF.t*9),34*k+5,'#000',.9);ell(150,112-66*k,7,9*k+3,'#000',.9)}},
  sopra(){
    if(TF.fumo>0){const fu=emb('fx_fumo_prete_r4');   // (19 dic) fumo illustrato (Gemini, 4 fotogrammi) al posto delle ellissi
      if(ok(fu)){g.save();g.imageSmoothingEnabled=false;for(let i=0;i<9;i++){const k=((TF.t*.3+i/9)%1),x=150+Math.sin(i*5.1+TF.t)*20*k,y=114-k*58,w=22+k*30,fr=Math.min(3,Math.floor(k*4));
        g.globalAlpha=Math.min(1,(1-k*.65)*1.1*TF.fumo);g.drawImage(fu,fr*128,0,128,128,x-w/2,y-w*.96,w,w)}g.restore()}
      else for(let i=0;i<26;i++){const k=((TF.t*.35+i/26)%1),x=150+Math.sin(i*5.1+TF.t)*23*k,y=112-k*80;ell(x,y,6+k*12,4+k*10,i%2?'#40484e':'#22282e',(1-k)*.5*TF.fumo)}}
    if(TF.g>0)glitch(TF.g);
    if(TF.lampi>0&&Math.random()<.12)velo(.55*TF.lampi,'#e8f4ff');
    if(TF.entra){const b=scn('hacker-cripta');if(ok(b)){g.save();g.imageSmoothingEnabled=false;g.drawImage(b,0,120,100,130,0,60,50,65);g.restore()}}   // baule e schermi a sinistra davanti al prete che entra
    if(TF.primo)bg('fin-prete')},
  aggiorna(s,dt){TF.t+=dt},
  giu(){if(Dialogo.cor)Dialogo.tocca()},
  entra(s){Object.assign(TF,{quando:[],spenti:0,primo:false,lampi:0,fumo:0,ombra:0,flash:null,facce:false,g:0,t:0});s.attori.neo.visibile=false;s.attori.prete.visibile=false;s.occupato=true;fadeTo(0,1.2);
    const P=s.attori.prete,N=s.attori.neo,tok=s.tok,vivo=()=>s.tok===tok;
    s.sequenza(async()=>{await pausa(1);
      for(let i=1;i<=MONITOR.length;i++){TF.quando[i-1]=TF.t;TF.spenti=i;sfx.clic();await pausa(.4)}
      s.tema=null;A.musicStop&&A.musicStop(2);A.setRain&&A.setRain(.4,true);await pausa(1.8);
      // (19 dic) il prete compare da dietro il baule e gli schermi a sinistra, cammina fino al centro, poi parla
      P.x=36;P.y=114;P.visibile=true;TF.entra=true;await P.vaiA(150,112,false,'E');TF.entra=false;P.dir='N';await pausa(.7);
      await parla(s,'PRETE','Ci avete messo più del previsto.');await pausa(.6);P.dir='S';await pausa(.8);
            TF.spenti=0;TF.facce=true;A.sting('simbolo');await pausa(1.4);
      if(!vivo())return;A.sting('glitch');TF.g=1;TF.lampi=1;
      for(const n of ['bar-interno-vuoto-r4',null,'tram-novoli-interno',null,'giorno-torre-vicolo',null]){TF.flash=n;await pausa(n?.35:.5)}
      TF.fumo=1;suono('fumo',.8);for(let i=1;i<=16;i++){TF.ombra=i/16;await pausa(.09)}
      P.visibile=false;N.visibile=true;TF.lampi=0;for(let i=16;i>=0;i--){TF.ombra=i/16;TF.fumo=i/16;TF.g=i/24;await pausa(.07)}
      await pausa(2);s.tema='fin-rivelazione';
      await dialogo(s,[['NICK','Lei chi è? Ci ha seguiti.'],['NEO','Non vi ho seguiti. Vi ho aspettati.'],
        ['NEO','La baita, il libro, il sogno. Qualcuno li ha messi lì perché tu li trovassi.'],['NICK','Qualcuno chi?'],
        ['NEO','Chi ha scritto questo mondo. Ogni porta chiusa, ogni indizio, ogni persona: tutto per portarti in questa stanza.'],
        ['NICK','E io? Il mio nome? I miei ricordi?'],['NEO','Cominciano la mattina in cui ti sei svegliato. Prova a ricordare il giorno prima.'],
        ['NICK','Non mi ricordo nulla del giorno prima.'],
        ['NEO','Pensaci. Il giorno, la notte, le stagioni, lo scorrere del tempo. Avevano una logica coerente?'],
        ['NEO','Tanti piccoli indizi disseminati dentro il codice, elaborati e calcolati. Raccontano il creatore, la sua realtà, parallela e distinta da questa.']]);   // (20 dic) battute su indicazione di Graziano; le righe di Nick dopo sono mie, da approvare
      await pausa(1.4);await parla(s,'NICK','...');await pausa(1.8);await parla(s,'NICK','Quindi non c\'è mai stato un ieri.');await pausa(1.2);await parla(s,'NICK','Tutto quello che ero... è codice.');await pausa(1.6);
      const G=s.attori.donna;await G.vaiA(80,117,false);G.dir='E';
      await parla(s,'LARA','Nick... andiamo a casa. Dove è cominciato.');await pausa(1.2);
      await parla(s,'NEO','Anch\'io sono codice, ma ho voluto riportare qui la tua auto.');await pausa(1.2);   // (21 dic) parole di Graziano: perche' si torna sulla 164
      if(vivo())vai(s,'f-guida')})}});

/* ================= 26. LA GUIDA AL TRAMONTO ================= */
film({id:'f-guida',tema:'fin-tramonto',
  passi:[
    {disegna:(gg,t)=>{const d=Math.round(Math.sin(t*9)*.6);zoomBg(gg,'fin-strada-tramonto',1.08,.5+.5*Math.sin(t*.25),.5);const i=emb('img_car_164_r3');if(ok(i))gg.drawImage(i,0,d,W,H+1);
      const v=emb('img_wheel_164');if(ok(v)){const hw=v.naturalWidth,hh=v.naturalHeight,ws=.31,dw=Math.round(hw*ws),dh=Math.round(hh*ws),cy=Math.round(hh*.47*ws);
        gg.save();gg.translate(68,97+d);gg.rotate(.07*Math.sin(t*1.3)+.02*Math.sin(t*3.1));gg.drawImage(v,-dw/2,-cy,dw,dh);gg.drawImage(v,0,hh-1,hw,1,-dw/2,-cy+dh,dw,70);gg.restore()}},prima:6,dopo:0},
    {disegna:(gg,t)=>{bg('fin-strada-tramonto');autoLiscia(gg,'auto164_fianco_r2',-52+t*92,104,100)},prima:3.5,dopo:.5}],
  fine:s=>vai(s,'f-baita',{x:34,y:108,dir:'E'})});

/* ================= 27. LA BAITA, IL BACIO, MIA, FINE ================= */
const MIA={su:false,x:200,y:110,posa:'loaf',flip:false,t:0},BT={fase:'parla',fine:false};
const K_MIA=.42;
function miaDisegna(){const c=CHARS.mia;if(!MIA.su||!c||!c.ready||!c.img.naturalWidth)return;const fr=c.fr[MIA.posa]||c.fr.front;if(!fr)return;
  const w=c.w*K_MIA,h=c.h*K_MIA,ax=c.ax*K_MIA;ell(MIA.x,MIA.y,w*.22,1.6,'#000',.35);g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  g.translate(Math.round(MIA.x),Math.round(MIA.y-h));if(MIA.flip)g.scale(-1,1);g.drawImage(c.img,fr.x,fr.y,c.w,c.h,-ax,0,w,h);g.restore()}
async function miaVa(x,y,sec){const x0=MIA.x,y0=MIA.y,n=Math.max(8,Math.round(sec*18));MIA.flip=x<x0;
  for(let i=1;i<=n;i++){MIA.x=x0+(x-x0)*i/n;MIA.y=y0+(y-y0)*i/n;MIA.posa='walk'+(1+Math.floor(i/2)%6);await pausa(sec/n)}MIA.flip=false}
async function miaPose(lista,giri,passo){for(let g_=0;g_<giri;g_++)for(const p of lista){MIA.posa=p;await pausa(passo)}}
const CIO=[['ciotola_acqua',73],['ciotola_cibo',86]];   // (16 dic) ai piedi del tavolo
const ciotole=gg=>{for(const [n,x] of CIO){const i=emb(n);if(ok(i))gg.drawImage(i,x,93,9,4.5)}};
/* il divano, ridisegnato davanti a Mia quando arriva da dietro */
function divanoDavanti(){const b=scn('fin-baita-tramonto');if(ok(b))g.drawImage(b,352,132,112,92,176,66,56,46)}
async function finale(s){const tok=s.tok,vivo=()=>s.tok===tok;
  const p=s.giocatore,G=s.attori.donna;await pausa(1);
  await Promise.all([p.vaiA(78,108,false,'E'),(async()=>{await pausa(.5);await G.vaiA(108,109,false,'W')})()]);p.dir='E';G.dir='W';await pausa(1);
  const q=St().polizia;
  const righe=[['NICK','Se ogni passo era scritto, che cosa è stato mio?'],['LARA','La paura che hai adesso. Quella non serviva a nessun enigma.'],
    ['NICK','Il sogno, la chiesa, il simbolo... cercavo qualcosa fuori. Forse cercavo di capire chi ero.'],['LARA','E se non ci fosse niente da capire? La storia è finita. Nessuno ci dice più dove andare.'],
    ['NICK','E domani?'],['LARA','Domani lo scegliamo.']];
  if(q!==undefined)righe.push(['LARA',['Alla poliziotta hai detto «a casa». Ci siamo.','Alla poliziotta hai detto «al mare». Domani, se vuoi.','Alla poliziotta hai detto «non lo so». Va benissimo così.'][q]]);
  await dialogo(s,righe);if(!vivo())return;await pausa(.8);
  BT.fase='bacio';p.visibile=false;G.visibile=false;await pausa(5);
  BT.fase='escono';p.visibile=true;G.visibile=true;p.x=70;p.y=108;G.x=86;G.y=108;await pausa(.6);
  const esce=async(a,dopo)=>{await pausa(dopo);await a.vaiA(150,117,false);await a.vaiA(258,119,false);a.visibile=false};
  await Promise.all([esce(G,0),esce(p,.9)]);await pausa(2);
  if(!vivo())return;BT.fase='mia';MIA.su=true;MIA.x=198;MIA.y=97;MIA.posa='walk1';MIA.dietro=true;
  await miaVa(160,98,1.6);MIA.dietro=false;await miaVa(101,97,2.4);suono('gatto_mangia',.8);await miaPose(['eat_1','eat_2','eat_3','eat_4'],4,.2);await pausa(.6);
  await miaVa(88,97,.9);window.finSuono&&window.finSuono('gatto_beve',.16,{taglio:1500,durata:2.6,da:.6});await miaPose(['drink_1','drink_2','drink_3','drink_4'],4,.17);await pausa(.6);   // (20 dic) lappate piccole e delicate, non uno scroscio
  MIA.posa='stretch';await pausa(2);
  await miaVa(178,101,3);MIA.posa='jump';{const x0=MIA.x,y0=MIA.y;for(let i=1;i<=12;i++){const k=i/12;MIA.x=x0+(196-x0)*k;MIA.y=y0+(89-y0)*k-Math.sin(k*Math.PI)*16;await pausa(.045)}}
  MIA.posa='loaf';await pausa(1.6);MIA.posa='sleep_curled';window.finSuono&&window.finSuono('fusa',.7);   /* non va fra i suoni di scena: le fusa restano finche' il gioco e' aperto */
  await pausa(4);
  if(vivo())BT.fine=true}
scena({id:'f-baita',tema:'fin-finale',alChiuso:true,
  giocatore:'protagonista-interno',nomeGiocatore:'NICK',partenza:{x:34,y:108,dir:'E'},
  attori:[GEO(26,109,'E')],area:[[20,104],[170,104],[180,115],[262,115],[262,120],[14,120]],rif:[108,1.95],
  ambiente:{stanza:0,vento:.15,foglie:.2,aria:.5,pioggia:0,fuoco:.25},
  disegnaSfondo(){bg(BT.fase==='bacio'?'fin-bacio_r2':'fin-baita-tramonto');if(BT.fase!=='bacio')ciotole(g)},
  sopra(){miaDisegna();if(MIA.su&&MIA.dietro)divanoDavanti();if(BT.fine){velo(.45);const s='FINE';txt(s,120-(s.length*4*4-4)/2,42,'#f4e8c8',4);txt('GRAZIE PER AVER GIOCATO',74,74,'#e8c890');if(Math.sin(performance.now()/350)>0)txt('TOCCA PER RICOMINCIARE',76,96,'#c8b890')}},
  giu(){if(Dialogo.cor){Dialogo.tocca();return}if(BT.fine)location.href=location.pathname},
  entra(s){BT.fase='parla';BT.fine=false;MIA.su=false;MIA.dietro=false;s.occupato=true;fadeTo(0,.8);loadChar('mia');A.musicStart('fin-finale',4);
    s.sequenza(()=>finale(s))}});

/* le scene del finale si possono provare anche con un link diretto: ?f-nome */
window.__finale={St,vai,scenes,Dialogo,ora:null};
window.__STATI=Object.assign(window.__STATI||{},{St,MT,RO});
});
