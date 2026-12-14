/* ============================================================================================
   IL FINALE (dal tram a FINE), secondo storia/traccia-principale.md (14 dic).
   Firenze: f-tramvia -> f-piazza (la Poliziotta) -> f-chiostro (Marty) <-> f-scale <-> f-salarossa -> f-arazzo
            f-segnatura -> f-bibl-fuori -> f-biblioteca (MacGyver) -> f-contrappeso -> f-libro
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
const COL={NICK:'#e8dfc0',GEORGIA:'#9fd6d0',NEO:'#70f0a0',MARTY:'#f0a070',MACGYVER:'#a8d890',INDIANA:'#d8a860',CONTROLLORE:'#c8b0d8',PRETE:'#d9b98a'};
const CHI={NICK:s=>s.giocatore,GEORGIA:s=>s.attori.donna,NEO:s=>s.attori.neo,PRETE:s=>s.attori.prete,MARTY:s=>s.attori['marty-mcfly-ritorno-al-futuro'],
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

const freccetta=(x,y)=>{for(let i=0;i<3;i++)R(x-2+i,y-i,1,i*2+1,'#e8dfc0')};
/* registrazione di una scena del finale: musica, libro, pulizia */
function scena(cfg){
  const e=cfg.entra,u=cfg.aggiorna;
  cfg.suggerimento='';cfg.senzaEtichette=true;
  if(!cfg.ambiente)cfg.ambiente={stanza:.2,vento:0,foglie:0,aria:0,pioggia:cfg.pioggia||0,fuoco:0};
  cfg.entra=function(s){window.__finale.ora=cfg.id;zittisci();libro();s.tok=(s.tok||0)+1;s.uscendo=false;s.tema=cfg.tema;s.t0=0;
    document.getElementById('bHint').style.display='none';A.setRain&&A.setRain(cfg.pioggia||0,!!cfg.alChiuso);
    return e&&e(s)};
  cfg.aggiorna=function(s,dt){if(s.tema)A.musicStart(s.tema,3);u&&u(s,dt)};
  return registraScena(cfg)}
/* primo piano / enigma: niente camminata, si tocca */
function primo(c){
  return scena({id:c.id,tema:c.tema,pioggia:c.pioggia,alChiuso:true,attori:c.attori,rif:c.rif,area:[[0,0],[2,0],[2,2],[0,2]],
    disegnaSfondo(gg,s){c.disegna(gg,s);},
    sopra(gg,s){c.sopra&&c.sopra(gg,s);if(c.indietro){R(2,H-11,44,9,'rgba(5,7,12,.78)');freccetta(7,H-7);txt('INDIETRO',12,H-9,'#e8dfc0')}},
    giu(s,x,y){if(Dialogo.cor){Dialogo.tocca();return}if(s.occupato||s.uscendo||Dialogo.scelteEl)return;
      if(c.indietro&&x<48&&y>H-14){sfx.clic();c.indietro(s);return}
      if(c.tocco)s.sequenza(async()=>{await c.tocco(s,x,y)})},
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
          for(const [chi,t] of p.righe||[]){if(!vivo())return;await parla(s,chi,t);await pausa(.3)}
          await pausa(p.dopo===undefined?1.5:p.dopo)}
        if(!vivo())return;F.run=false;c.fine(s)})()}});
  return sc}
/* Georgia segue Nick a qualche passo */
function segui(s){const G=s.attori.donna,p=s.giocatore;if(!G||!p||s.occupato||G.visibile===false||G.state==='walk'||p.state==='walk')return;
  if(Math.hypot(G.x-p.x,G.y-p.y)>46){const pt=s.mappa.vicina(p.x+(G.x>p.x?22:-22),p.y+1);G.vaiA(pt[0],pt[1],false)}}
/* scena camminabile del finale */
function luogo(c){const u=c.aggiorna,e=c.entra;
  return scena(Object.assign({},c,{inventario:true,giocatore:c.giocatore||'protagonista-esterno',nomeGiocatore:'NICK',audioPassi:true,superficie:c.superficie||'pietra',
    aggiorna(s,dt){segui(s);u&&u(s,dt)},entra:e}))}
const GEO=(x,y,dir='S')=>({nome:'donna',etichetta:'GEORGIA',x,y,dir,k:.9});

/* ---------------- oggetti nuovi dell'inventario ---------------- */
const CV={};
const tela=(k,w,h,f)=>{if(CV[k])return CV[k];const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return CV[k]=c};
const rr=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
A.ITEMS.scheda={name:'Scheda di inventario',spr:()=>'SCHEDA',zoom:2,
  ico:()=>({t:tela('scheda',11,13,c=>{rr(c,0,0,11,13,'#1c130d');rr(c,1,1,9,11,'#e8dcb4');for(const y of [3,5,7,9])rr(c,2,y,7,1,'#6a5434')}),sc:2}),
  paint:()=>{R(56,18,128,82,'#1c130d');R(58,20,124,78,'#e8dcb4');txt('COMUNE DI FIRENZE',86,26,'#4a3418');txt('ARAZZO - SALA ROSSA',82,38,'#4a3418');R(70,46,100,1,'#8a6c40');
    txt('AUTORE IGNOTO.',92,53,'#2a1c0c');txt('VEDI LE CARTE ALLA',84,62,'#2a1c0c');txt('NAZIONALE.',100,70,'#2a1c0c');txt('SEGNATURA - TORRI',86,82,'#6a3418');txt('TORCE E COLOMBE',90,90,'#6a3418');return true},
  text:()=>"La scheda dell'arazzo: autore ignoto, vedi le carte alla Biblioteca Nazionale."};
A.ITEMS.ruota={name:'Ruota col simbolo',spr:()=>'RUOTA',zoom:1,
  ico:()=>{const i=emb('fin_ruota');return {t:ok(i)?tela('ruota',14,14,c=>{c.imageSmoothingEnabled=false;c.drawImage(i,0,0,14,14)}):tela('ruota0',14,14,c=>rr(c,2,2,10,10,'#b08030')),sc:2}},
  paint:()=>{const i=emb('fin_ruota');if(ok(i))g.drawImage(i,88,28,64,64);return true},
  text:()=>"La ruota mancante dell'orologio. Al centro, il nodo del libro."};
A.ITEMS.manoscritto={name:'Manoscritto',spr:()=>'MANO',zoom:1,
  ico:()=>({t:tela('mano',13,12,c=>{rr(c,0,1,13,10,'#3a2414');rr(c,1,2,5,8,'#efe0b8');rr(c,7,2,5,8,'#efe0b8');for(const y of [4,6,8]){rr(c,2,y,3,1,'#7a6038');rr(c,8,y,3,1,'#7a6038')}}),sc:2}),
  paint:()=>{bg('fin-manoscritto');return true},
  text:()=>"Il manoscritto di Ilario: indica San Pietro a Casaglia, ed è la chiave per leggere il libro blu."};

/* ================= 1. LA TRAMVIA ================= */
film({id:'f-tramvia',tema:'fin-piazza',pioggia:.12,
  passi:[
    {disegna:(gg,t)=>{const k=1.02+t*.012;zoomBg(gg,'firenze-via-di-novoli-pioggia',k);zoomBg2(gg,'tram-novoli-tram-pioggia',k)},prima:1,
     righe:[['GEORGIA','Scendiamo al capolinea. Da lì sono due passi.'],['NICK','Cupola, campanile... Conosco il disegno, non ricordo di esserci stato.']],dopo:1},
    {disegna:(gg,t)=>zoomBg(gg,'firenze-palazzo-vecchio',1.28-Math.min(.28,t*.03),.55,.2),prima:2,
     righe:[['GEORGIA','Palazzo Vecchio. Se quel nodo ha una storia, qualcuno lì dentro la conosce.'],['NICK','Come fai a esserne sicura?'],['GEORGIA','Sono di qui. Certe cose le so.']],dopo:1}],
  fine:s=>vai(s,'f-piazza',{x:26,y:116,dir:'E'})});

/* ================= 2. LA PIAZZA E LA POLIZIOTTA ================= */
async function poliziotta(s,a,p){const f=St();
  if(f.polizia===undefined){
    await s.dici(a,'Un momento. Prima di entrare, una domanda.',{frontale:false});
    await s.dici(a,'Dove andreste, se nessuno vi ci mandasse?',{frontale:false});
    const i=await s.scegli(['A casa.','Al mare.','Non lo so.']);f.polizia=i;
    await parla(s,'NICK',['A casa.','Al mare.','Non lo so.'][i]);
    await s.dici(a,'Va bene. Qui vanno bene tutte.',{frontale:false})}
  else await s.dici(a,'Prego. Il portone è aperto.',{frontale:false});
  if((await s.scegli(['E lei che ci fa qui?','Arrivederci.']))===0){
    await parla(s,'NICK','E lei che ci fa qui?');
    await s.dici(a,'Sono di turno. Da quando, non saprei.',{frontale:false})}}
luogo({id:'f-piazza',tema:'fin-piazza',sfondo:'img/scene/firenze-palazzo-vecchio.png',
  partenza:{x:26,y:116,dir:'E'},attori:[GEO(14,113,'E'),{nome:'poliziotta',etichetta:'POLIZIOTTA',x:170,y:111,dir:'S'}],
  area:[[22,108],[222,108],[238,119],[2,119]],rif:[114,1.25],
  uscite:[{nome:'PALAZZO VECCHIO',rect:[126,82,22,24],cammina:{x:136,y:109,dir:'N'},verso:'f-chiostro',arrivo:{x:16,y:112,dir:'E'},
    chiusa:()=>St().polizia===undefined,testoChiusa:'La poliziotta mi sta guardando. Prima sentiamo che cosa vuole.'}],
  punti:[{nome:'LOGGIA',rect:[158,70,48,34],cammina:{x:188,y:109,dir:'N'},usa:async s=>parla(s,'NICK','Statue ferme da secoli. Loro non hanno nessuno da raggiungere.')},
    {nome:'TORRE',rect:[108,6,28,48],cammina:{x:120,y:112,dir:'N'},usa:async s=>parla(s,'NICK','Un orologio con due lancette. Il mio, quello del sogno, ne aveva una sola.')}],
  parla:{poliziotta:poliziotta,donna:async s=>parla(s,'GEORGIA',St().polizia===undefined?'Non l\'ho mai vista, quella. E qui conosco tutti.':'Entriamo. È di qua.')},
  entra(s){fadeTo(0,1.2);const f=St();if(!f.arrivoPiazza){f.arrivoPiazza=1;s.sequenza(async()=>{await pausa(.6);await dialogo(s,[['NICK','Il nodo del libro... qui qualcuno deve sapere che cos\'è.'],['GEORGIA','Palazzo Vecchio. È di qua, seguimi.']])})}}});

/* ================= 3. IL CHIOSTRO E MARTY ================= */
async function marty(s,a,p){const f=St();
  if(!f.scheda){
    await dialogo(s,[['MARTY','Ehi. Lavoro in Comune, archivio delle opere. Cercate qualcuno?'],['NICK','L\'arazzo della Sala Rossa. C\'è un nodo, nell\'angolo.'],
      ['MARTY','Un nodo? Mai notato. Aspettate, l\'inventario ce l\'ho qui.'],['MARTY','Ecco la scheda: «Autore ignoto. Vedi le carte alla Nazionale».'],
      ['MARTY','Per averle serve la segnatura. Quelli di allora la nascondevano nell\'opera: torri, torce e colombe. In quest\'ordine.']]);
    f.scheda=1;dai('scheda');
    const P=s.attori.prete;if(P&&P.visibile!==false){P.visibile=false;f.preteVia=1;await dialogo(s,[['NICK','In quell\'angolo c\'era un uomo. Seduto di spalle.'],['GEORGIA','Non c\'era nessuno, Nick.']])}}
  await parla(s,'MARTY','Allora, questa segnatura?');
  if((await s.scegli(['La scrivo.','Torno a guardare l\'arazzo.']))===0)vai(s,'f-segnatura')}
luogo({id:'f-chiostro',tema:'fin-palazzo',alChiuso:true,sfondo:'img/scene/firenze-chiostro.png',
  partenza:{x:16,y:112,dir:'E'},attori:[GEO(30,104,'E'),{nome:'marty-mcfly-ritorno-al-futuro',etichetta:'MARTY',x:62,y:107,dir:'S'},{nome:'prete',etichetta:'UN UOMO',x:224,y:103,dir:'N',k:.95}],
  area:[[4,101],[236,101],[238,119],[2,119]],ostacoli:[[[84,106],[142,106],[142,120],[84,120]]],rif:[112,1.35],
  uscite:[{nome:'PIAZZA',rect:[0,62,11,56],cammina:{x:6,y:112,dir:'W'},verso:'f-piazza',arrivo:{x:136,y:111,dir:'S'}}],
  punti:[{nome:'SCALE',rect:[26,48,32,52],cammina:{x:44,y:102,dir:'N'},usa:async s=>{St().su=1;vai(s,'f-scale')}},
    {nome:'FONTANA',rect:[96,60,36,44],cammina:{x:78,y:112,dir:'E'},usa:async s=>parla(s,'NICK','L\'acqua gira e torna sempre nella stessa vasca.')}],
  parla:{'marty-mcfly-ritorno-al-futuro':marty,
    prete:async s=>parla(s,'NICK','Non si volta. Sta lì come se aspettasse.'),
    donna:async s=>parla(s,'GEORGIA',St().arazzo?'Quel ragazzo lavora in Comune. Chiediamo a lui.':'La Sala Rossa è in cima alle scale.')},
  entra(s){fadeTo(0,1.2);const f=St();
    s.attori['marty-mcfly-ritorno-al-futuro'].visibile=!!f.arazzo;s.attori.prete.visibile=!!f.arazzo&&!f.preteVia;
    if(!f.chiostroVisto){f.chiostroVisto=1;s.sequenza(async()=>{await pausa(.5);await parla(s,'GEORGIA','Le scale sono lì a sinistra. La Sala Rossa è al piano di sopra.')})}}});

/* ================= 4. LE SCALE ================= */
luogo({id:'f-scale',tema:'fin-palazzo',alChiuso:true,sfondo:'img/scene/firenze-scalinata.png',
  partenza:{x:110,y:117,dir:'N'},attori:[GEO(134,116,'N')],area:[[60,119],[180,119],[142,89],[98,89]],orizzonte:50,rif:[115,1.4],
  entra(s){fadeTo(0,1.4);const su=!!St().su,p=s.giocatore,G=s.attori.donna;
    if(!su){p.x=112;p.y=91;p.dir='S';G.x=130;G.y=90;G.dir='S'}
    s.sequenza(async()=>{await Promise.all([p.vaiA(su?114:104,su?91:117,false),G.vaiA(su?128:136,su?90:116,false)]);await pausa(.2);
      vai(s,su?'f-salarossa':'f-chiostro',su?{x:220,y:113,dir:'W'}:{x:44,y:103,dir:'S'})})}});

/* ================= 5. LA SALA ROSSA ================= */
function cartoline(gg){for(const [x,y,m] of [[193,101,0],[201,99,1]]){R(x+1,y+8,11,1,'rgba(0,0,0,.4)');R(x,y,12,8,'#b8a888');R(x,y,11,7,'#f0ead8');
  R(x+1,y+1,6,5,m?'#2a7aa8':'#3a9ac8');R(x+1,y+4,6,2,m?'#c8b070':'#e0c890');R(x+2,y+2,2,1,'#fff');R(x+8,y+1,2,2,'#c04830');R(x+8,y+4,2,1,'#8a8070');R(x+8,y+5,2,1,'#8a8070')}}
function disco(gg){R(130,102,17,2,'rgba(0,0,0,.4)');R(128,87,16,16,'#e4dcc8');R(129,88,14,14,'#161a2a');R(129,88,14,2,'#262c44');
  ell(134,98,3.6,3,'#b8bccc',1);ell(134,98,2.2,1.8,'#8a8ea0',1);R(137,90,1,6,'#c8ccd8');R(136,89,3,2,'#e8ecf4');ell(134,98,1,.9,'#161a2a',1);R(130,100,5,1,'#e0b040')}
luogo({id:'f-salarossa',tema:'fin-palazzo',alChiuso:true,sfondo:'img/scene/firenze-sala-rossa.png',superficie:'tappeto',
  partenza:{x:220,y:113,dir:'W'},attori:[GEO(230,111,'W')],area:[[118,103],[200,102],[236,108],[238,118],[110,118],[98,109]],rif:[102,1.4],
  oggetti:[{baseY:103,disegna(gg){disco(gg)}},{baseY:104,disegna(gg){cartoline(gg)}}],
  punti:[{nome:'ARAZZO',rect:[14,6,90,66],cammina:{x:110,y:110,dir:'W'},usa:async s=>vai(s,'f-arazzo')},
    {nome:'CARTOLINE',rect:[190,94,28,18],cammina:{x:190,y:112,dir:'E'},usa:async s=>{await dialogo(s,[['NICK','Strano, due cartoline della Sardegna. Che ci fanno qui?'],['GEORGIA','Qualcuno le avrà dimenticate.']])}},
    {nome:'DISCO',rect:[124,84,24,20],cammina:{x:138,y:108,dir:'N'},usa:async s=>{await dialogo(s,[['NICK','Un disco, con una chitarra d\'argento in copertina.'],['NICK','È quello che cercava il tipo del tram.']])}},
    {nome:'USCITA',rect:[226,52,14,56],cammina:{x:232,y:110,dir:'E'},usa:async s=>{St().su=0;vai(s,'f-scale')}}],
  parla:{donna:async s=>parla(s,'GEORGIA',St().arazzo?'Giù al chiostro. Lì passa sempre qualcuno del Comune.':'L\'arazzo grande, quello a sinistra. Guardalo da vicino.')},
  entra(s){fadeTo(0,1.2);const f=St();if(!f.salaVista){f.salaVista=1;s.sequenza(async()=>{await pausa(.5);await dialogo(s,[['GEORGIA','Eccola. Da bambina mi ci perdevo, in quell\'arazzo.'],['NICK','Avviciniamoci.']])})}}});

/* ================= 6. L'ARAZZO ================= */
const AZ={g:0};
primo({id:'f-arazzo',tema:'fin-palazzo',
  disegna(gg){bg('fin-arazzo');},
  sopra(){if(AZ.g>0)glitch(AZ.g)},
  aggiorna(s,dt){if(AZ.g>0)AZ.g=Math.max(0,AZ.g-dt*.55)},
  indietro:s=>vai(s,'f-salarossa',{x:120,y:110,dir:'W'}),
  entra(s){AZ.g=0;fadeTo(0,1.6)},
  async tocco(s,x,y){const f=St();
    if(dentro(x,y,[202,86,22,20])){
      if(!f.arazzo){AZ.g=1.4;A.sting('glitch');await pausa(1.6);A.sting('simbolo');
        await dialogo(s,[['NICK','Il nodo. Quello del libro.'],['NICK','Hai visto? Si è mosso tutto.'],['GEORGIA','Tranquillo. Poi passa.'],['NICK','Non ti sei spaventata?'],['GEORGIA','...Avrei dovuto?']]);
        f.arazzo=1;await parla(s,'GEORGIA','Scendiamo. Al chiostro qualcuno del Comune saprà chi l\'ha fatto.')}
      else await parla(s,'NICK','Lo stesso nodo. Senza inizio e senza fine.');return}
    if([[46,22,24,18],[78,36,24,18],[134,36,24,18],[148,24,24,18]].some(r=>dentro(x,y,r)))return parla(s,'NICK','Colombe. Messe in alto, una per una: si fanno contare.');
    if([[104,20,30,34],[134,62,28,40],[166,36,26,40]].some(r=>dentro(x,y,r)))return parla(s,'NICK','Una torre coi merli. Il campanile col tetto a punta è un\'altra cosa.');
    if(dentro(x,y,[34,60,150,44]))return parla(s,'NICK','Le torce. Qualcuna è quasi spenta, ma fa numero.');
    return parla(s,'NICK','Un borgo murato. Mi pare di conoscerlo.')}});

/* ================= 7. LA SEGNATURA ================= */
const SEG={n:[0,0,0]};
const SEGM=[[1,1,1,0,1,1,1],[0,0,1,0,0,1,0],[1,0,1,1,1,0,1],[1,0,1,1,0,1,1],[0,1,1,1,0,1,0],[1,1,0,1,0,1,1],[1,1,0,1,1,1,1],[1,0,1,0,0,1,0],[1,1,1,1,1,1,1],[1,1,1,1,0,1,1]];
function cifra(x,y,n,c){const m=SEGM[n],r=[[x,y,10,2],[x,y,2,9],[x+8,y,2,9],[x,y+8,10,2],[x,y+9,2,9],[x+8,y+9,2,9],[x,y+16,10,2]];m.forEach((v,i)=>{if(v)R(...r[i],c)})}
function freccia(cx,y,su){for(let i=0;i<4;i++)R(cx-i,su?y+i:y+3-i,i*2+1,1,'#e8c870')}
function icona(k,x,y){if(k===0){R(x+3,y+3,8,11,'#c8a878');for(let i=0;i<3;i++)R(x+2+i*4,y,2,3,'#c8a878');R(x+6,y+9,2,5,'#4a3018')}
  else if(k===1){R(x+6,y+7,2,7,'#7a5028');R(x+4,y+6,6,2,'#5a3818');ell(x+7,y+3,2.6,3.4,'#f09020',1);ell(x+7,y+4,1.2,1.8,'#fff0a0',1)}
  else{ell(x+7,y+8,4,2.6,'#f4f4f0',1);ell(x+11,y+6,1.8,1.8,'#f4f4f0',1);R(x+2,y+3,5,2,'#e0e0da');R(x+4,y+5,5,2,'#e0e0da');R(x+1,y+8,3,2,'#e0e0da');R(x+13,y+6,2,1,'#d08030')}}
primo({id:'f-segnatura',tema:'fin-palazzo',
  disegna(){bg('firenze-chiostro');velo(.62);R(44,12,152,100,'#3a2414');R(47,15,146,94,'#1c130d');txt('LA SEGNATURA',96,19,'#e8dcb4');
    for(let i=0;i<3;i++){const cx=80+i*40;icona(i,cx-7,28);freccia(cx,47,true);R(cx-9,54,18,24,'#0a0705');cifra(cx-5,57,SEG.n[i],'#f0c860');freccia(cx,81,false)}
    R(82,91,76,14,'#6a4420');R(83,92,74,12,'#8a5c2c');txt('CONSEGNA',105,96,'#fff0cc')},
  indietro:s=>vai(s,'f-chiostro',{x:44,y:108,dir:'E'}),
  entra(s){fadeTo(0,1.6)},
  async tocco(s,x,y){
    for(let i=0;i<3;i++){const cx=80+i*40;if(x>=cx-12&&x<cx+12){if(y>=43&&y<55){SEG.n[i]=(SEG.n[i]+1)%10;sfx.clic();return}
      if(y>=78&&y<90){SEG.n[i]=(SEG.n[i]+9)%10;sfx.clic();return}}}
    if(dentro(x,y,[82,91,76,14])){
      if(SEG.n[0]===3&&SEG.n[1]===5&&SEG.n[2]===4){St().segnatura=1;A.sting('scoperta');
        await dialogo(s,[['MARTY','Tre, cinque, quattro. Il catalogo la riconosce: le carte sono alla Nazionale.'],['MARTY','Andate. E se vedete il montacarichi fermo, non mi stupisco.'],['GEORGIA','La Nazionale è sull\'Arno. Andiamo.']]);
        vai(s,'f-bibl-fuori',{x:16,y:116,dir:'E'})}
      else{sfx.no();await parla(s,'MARTY','Il catalogo non risponde. Ricontate bene l\'arazzo.')}
      return}
    if(y<45&&x>60&&x<180)return parla(s,'NICK','Torri, torce, colombe. Quante ce ne sono sull\'arazzo?')}});

/* ================= 8. LA BIBLIOTECA ================= */
luogo({id:'f-bibl-fuori',tema:'fin-biblioteca',sfondo:'img/scene/biblioteca-esterno.png',
  partenza:{x:16,y:116,dir:'E'},attori:[GEO(4,115,'E')],area:[[6,111],[234,111],[238,119],[2,119]],rif:[115,1.2],
  uscite:[{nome:'BIBLIOTECA',rect:[108,78,24,34],cammina:{x:120,y:112,dir:'N'},verso:'f-biblioteca',arrivo:{x:112,y:117,dir:'N'}}],
  parla:{donna:async s=>parla(s,'GEORGIA','Il portone è quello sotto le tre arcate.')},
  entra(s){fadeTo(0,1.2);if(!St().biblVista){St().biblVista=1;s.sequenza(async()=>{await pausa(.5);await parla(s,'GEORGIA','La Nazionale. Qui dentro c\'è tutto, se sai come chiederlo.')})}}});
async function mac(s){const f=St();
  if(f.libro){await parla(s,'MACGYVER','Visto? Un po\' di fisica e un piatto. Il motore era di troppo.');vai(s,'f-viaggio');return}
  if(!f.mac){f.mac=1;await dialogo(s,[['MACGYVER','Il volume che cercate è nel deposito. E il montacarichi è rotto.'],['NICK','Si può aggiustare?'],
    ['MACGYVER','Il motore è andato. Ma c\'è il piatto del contrappeso: diciannove libbre, né una di più, e la cabina sale da sola.'],['MACGYVER','Il piatto ne regge tre alla volta. Usate quei libri sul tavolo.']])}
  else await parla(s,'MACGYVER','Diciannove libbre, tre libri al massimo. Pronti?');
  if((await s.scegli(['Proviamo.','Un momento.']))===0)vai(s,'f-contrappeso')}
luogo({id:'f-biblioteca',tema:'fin-biblioteca',alChiuso:true,sfondo:'img/scene/biblioteca-interno.png',superficie:'legno',
  partenza:{x:112,y:117,dir:'N'},attori:[GEO(132,118,'N'),{nome:'macgyver',etichetta:'MACGYVER',x:146,y:105,dir:'S'}],
  area:[[80,100],[162,100],[176,119],[64,119]],rif:[105,1.35],
  uscite:[{nome:'USCITA',rect:[60,116,120,4],cammina:{x:112,y:119,dir:'S'},verso:'f-bibl-fuori',arrivo:{x:120,y:113,dir:'S'}}],
  punti:[{nome:'MONTACARICHI',rect:[104,64,32,30],cammina:{x:116,y:101,dir:'N'},usa:async s=>mac(s)},
    {nome:'SCAFFALI',rect:[170,30,60,50],cammina:{x:158,y:108,dir:'E'},usa:async s=>parla(s,'NICK','Milioni di pagine. E a me ne serve una.')}],
  parla:{macgyver:async s=>mac(s),donna:async s=>parla(s,'GEORGIA','Parliamo con quello del giubbotto. Ha l\'aria di chi aggiusta le cose.')},
  entra(s){fadeTo(0,1.2)}});

/* ================= 9. IL CONTRAPPESO ================= */
const PESI=[9,8,6,5,3,2],COLORI=['#7a2a20','#2a4a68','#3a6a34','#6a4a20','#5a2a58','#285858'],POSTI=[[166,62],[190,62],[214,62],[166,80],[190,80],[214,80]],PIATTO={su:[],fatto:false};
function libretto(x,y,w,i){const c=COLORI[i];R(x+1,y+10,w,2,'rgba(0,0,0,.35)');R(x,y,w,10,'#120a06');R(x+1,y+1,w-2,8,c);R(x+1,y+1,w-2,2,'rgba(255,255,255,.16)');R(x+1,y+7,w-2,2,'rgba(0,0,0,.28)');
  R(x+2,y+1,1,8,'#d8b868');R(x+w-3,y+1,1,8,'#d8b868');R(x+w-2,y+2,1,6,'#e8dcb4');R(x+1,y+9,w-2,1,'#e8dcb4');R(x+5,y+1,w-10,8,'#d8b868');R(x+6,y+2,w-12,6,'#1a1008');txt(String(PESI[i]),x+Math.floor(w/2)-2,y+2,'#fff4d0')}
primo({id:'f-contrappeso',tema:'fin-biblioteca',
  disegna(){bg('fin-montacarichi');R(130,10,56,11,'#1c130d');R(131,11,54,9,'#b08a40');txt('PORTATA 19',139,13,'#241608');
    const tot=PIATTO.su.reduce((a,i)=>a+PESI[i],0);
    PESI.forEach((p,i)=>{if(!PIATTO.su.includes(i))libretto(POSTI[i][0],POSTI[i][1],20,i)});
    PIATTO.su.forEach((i,k)=>libretto(62,75-k*9,22,i));
    R(48,8,50,13,'#1c130d');R(50,13,46,3,'#3a2c18');R(50,13,Math.round(46*Math.min(1,tot/25)),3,tot===19?'#60e060':tot>19?'#e05040':'#e0b040');R(50+Math.round(46*19/25),10,1,9,'#fff')},
  indietro:s=>vai(s,'f-biblioteca',{x:116,y:104,dir:'S'}),
  entra(s){PIATTO.su=[];PIATTO.fatto=false;fadeTo(0,1.6)},
  async tocco(s,x,y){if(PIATTO.fatto)return;
    if(dentro(x,y,[52,48,44,44])&&PIATTO.su.length){PIATTO.su.pop();sfx.thud();return}
    for(let i=0;i<6;i++)if(!PIATTO.su.includes(i)&&dentro(x,y,[POSTI[i][0]-1,POSTI[i][1]-3,23,16])){
      if(PIATTO.su.length>=3){sfx.no();await parla(s,'MACGYVER','Il piatto ne regge tre. Toglietene uno.');return}
      PIATTO.su.push(i);sfx.thud();
      const tot=PIATTO.su.reduce((a,k)=>a+PESI[k],0);
      if(tot===19){PIATTO.fatto=true;await pausa(.5);suono('montacarichi',.8);A.sting('scoperta');await pausa(2.6);vai(s,'f-libro')}
      else if(PIATTO.su.length===3){await parla(s,'NICK',tot>19?'Troppo: la catena tira e la cabina non si muove.':'Troppo poco: il piatto non scende abbastanza.')}
      return}}});

/* ================= 10. IL LIBRO ================= */
primo({id:'f-libro',tema:'fin-torre',
  disegna(){bg('f-libro-torre')},
  entra(s){fadeTo(0,1.4);s.sequenza(async()=>{await pausa(1.2);
    await dialogo(s,[['NICK','È quella. La torre del mio sogno.'],['GEORGIA','C\'è una nota: «Maestro Ilario, orologiaio di Castel San Niccolò. Tessé l\'arazzo e fece l\'orologio».'],
      ['GEORGIA','«Il mio giorno ha quattro petali, ogni petalo sei ore, e una sola lancetta li percorre.»'],['NICK','Castel San Niccolò. In Casentino.'],['GEORGIA','Ho la macchina. Andiamo.']]);
    St().libro=1;vai(s,'f-viaggio')})}});

/* ================= 11. IL VIAGGIO IN PANDA ================= */
const lungo=(P,k)=>{k=Math.max(0,Math.min(1,k));const n=P.length-1,i=Math.min(n-1,Math.floor(k*n)),f=k*n-i;return P[i].map((v,j)=>v+(P[i+1][j]-v)*f)};
function auto(gg,nome,x,yb,w,dondola){const i=emb(nome);if(!ok(i))return;const h=w*i.naturalHeight/i.naturalWidth,d=dondola?Math.round(Math.sin(performance.now()/80)*.6):0;
  ell(x,yb-1,w*.46,Math.max(1,w*.05),'#05060a',.45);gg.save();gg.imageSmoothingEnabled=w<i.naturalWidth*.5;gg.imageSmoothingQuality='high';gg.drawImage(i,Math.round(x-w/2),Math.round(yb-h+d),Math.round(w),Math.round(h));gg.restore()}
film({id:'f-viaggio',tema:'fin-torre',
  passi:[
    {disegna:(gg,t)=>{bg('strada-autunno');const [x,y,w]=lungo([[176,125,56],[182,108,36],[142,98,20],[136,90,11],[148,86,7]],t/6.5);auto(gg,'panda_retro_hd',x,y,w,true)},prima:5.5,dopo:.6},
    {disegna:(gg,t)=>{bg('strada-castel-san-niccolo');const [x,y,w]=lungo([[104,92,7],[108,100,14],[112,108,28],[108,122,54]],t/5.5);auto(gg,'panda_fronte_hd',x,y,w,true)},prima:1,
     righe:[['NICK','Non sono mai stato da queste parti.'],['GEORGIA','Lo dici di ogni posto.']],dopo:1},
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
  parla:{'indiana-jones':indyFuori,donna:async s=>parla(s,'GEORGIA','Quello col cappello ci sta osservando.')},
  entra(s){fadeTo(0,1.2)}});

/* ================= 13. IL MECCANISMO ================= */
async function ruotaPosto(s){const f=St();
  if(!f.sagoma){await dialogo(s,[['NICK','Qui manca una ruota. La sagoma è il nodo del libro.'],['INDIANA','La cerco da mesi. Il registro parrocchiale dice che cadde nel cimitero sotto la torre, e che qualcuno la nascose.'],['GEORGIA','Allora andiamo al cimitero.']]);
    f.sagoma=1;vai(s,'f-cimitero',{x:24,y:116,dir:'E'});return}
  if(f.montata){if(!f.ora)vai(s,'f-ora');else await parla(s,'NICK','Gira. Dopo anni, gira.');return}
  if(!f.ruota){await parla(s,'NICK','Senza la ruota non si muove niente.');return}
  togli('ruota');f.montata=1;suono('ingranaggi',.5);await pausa(1.2);await parla(s,'NICK','Entra al millimetro.');vai(s,'f-ora')}
luogo({id:'f-meccanismo',tema:'fin-torre',alChiuso:true,sfondo:'img/scene/fin-meccanismo-vuoto.png',
  disegnaSfondo(){const f=St();bg(f.montata?'meccanismo-orologio':'fin-meccanismo-vuoto')},
  partenza:{x:30,y:115,dir:'E'},attori:[GEO(20,111,'E'),{nome:'indiana-jones',etichetta:'INDIANA',x:74,y:108,dir:'S'}],
  area:[[8,108],[232,108],[238,119],[2,119]],rif:[112,1.5],
  punti:[{nome:'MECCANISMO',rect:[122,10,70,88],cammina:{x:146,y:110,dir:'N'},usa:async s=>ruotaPosto(s)},
    {nome:'CAMPANA',rect:[64,16,30,32],cammina:{x:80,y:114,dir:'N'},usa:async s=>parla(s,'NICK',St().ora?'Adesso ha di nuovo un\'ora da suonare.':'Muta. Aspetta che qualcuno le dica che ora è.')},
    {nome:'SCALA',rect:[0,50,12,68],cammina:{x:8,y:114,dir:'W'},usa:async s=>{const f=St();if(f.sagoma&&!f.ruota)vai(s,'f-cimitero',{x:24,y:116,dir:'E'});else vai(s,'f-borgo',{x:72,y:110,dir:'S'})}}],
  dropItem(s,id){if(id==='ruota')s.sequenza(()=>ruotaPosto(s));else sfx.no()},
  parla:{'indiana-jones':async s=>parla(s,'INDIANA',St().montata?'L\'ora. Serve quella vera, o si riferma.':St().ruota?'Quella! Mettetela al suo posto.':'Guardate il meccanismo. Poi ne parliamo.'),
    donna:async s=>parla(s,'GEORGIA','Sa di ferro e di polvere. E di tempo fermo.')},
  entra(s){fadeTo(0,1.2)}});

/* ================= 14. IL CIMITERO ================= */
luogo({id:'f-cimitero',tema:'fin-cimitero',sfondo:'img/scene/cimitero-tombe.png',superficie:'erba',
  ambiente:{stanza:0,vento:.35,foglie:.5,aria:.5,pioggia:0,fuoco:0},
  partenza:{x:24,y:116,dir:'E'},attori:[GEO(12,113,'E'),{nome:'prete',etichetta:'UN UOMO',x:106,y:94,dir:'S'}],
  area:[[6,108],[232,108],[238,119],[2,119]],rif:[114,1.45],
  punti:[{nome:'LAPIDI',rect:[100,56,76,48],cammina:{x:140,y:110,dir:'N'},usa:async s=>{if(St().lapidi)await parla(s,'NICK','Le quattro lapidi le ho già toccate nell\'ordine giusto.');else vai(s,'f-lapidi')}},
    {nome:'BUSTI',rect:[194,62,44,42],cammina:{x:208,y:110,dir:'N'},usa:async s=>{const f=St();
      if(!f.lapidi)await parla(s,'GEORGIA','Ci sono due busti, là in fondo. Ma prima le lapidi: hanno qualcosa da dire.');else if(!f.ruota)vai(s,'f-busti');else await parla(s,'NICK','I due busti si guardano. Il loro segreto l\'hanno dato.')}},
    {nome:'TORRE',rect:[0,60,12,58],cammina:{x:8,y:114,dir:'W'},usa:async s=>vai(s,'f-meccanismo',{x:30,y:115,dir:'E'})}],
  parla:{prete:async s=>parla(s,'NICK','È troppo lontano. Ma sta guardando me.'),donna:async s=>parla(s,'GEORGIA',St().ruota?'Riportiamola su.':St().lapidi?'I busti. Si è sbloccato qualcosa là dietro.':'Quattro lapidi col petalo inciso. Uno diverso per ciascuna.')},
  entra(s){fadeTo(0,1.2);const f=St();s.attori.prete.visibile=!f.ruota;
    if(!f.cimVisto){f.cimVisto=1;s.sequenza(async()=>{await pausa(.5);await dialogo(s,[['NICK','Dietro quella tomba c\'è qualcuno.'],['GEORGIA','Guarda le lapidi, piuttosto. Quattro hanno il nodo, con un petalo diverso.']])})}}});

/* ================= 15. LE LAPIDI ================= */
const LAP=[{r:[18,62,34,52],c:[34,80],t:'«Quando tutto tace e si accende la lanterna.»'},{r:[74,56,38,58],c:[93,68],t:'«Il sole è a picco e l\'ombra si nasconde sotto i piedi.»'},
  {r:[132,56,38,58],c:[150,68],t:'«Il gallo ha appena cantato.»'},{r:[188,58,40,56],c:[207,68],t:'«Il cielo brucia e le campane chiamano a casa.»'}],ORDL=[2,1,3,0],LP={seq:[],err:0};
primo({id:'f-lapidi',tema:'fin-cimitero',
  disegna(){bg('fin-lapidi');const f=St();LAP.forEach((l,i)=>{if(f.lapidi||LP.seq.includes(i)){const k=.55+.25*Math.sin(performance.now()/220+i);ell(l.c[0],l.c[1],11,11,'#ffd860',.22*k+.1);ell(l.c[0],l.c[1],6,6,'#fff0b0',.25*k)}})},
  indietro:s=>vai(s,'f-cimitero',{x:140,y:112,dir:'S'}),
  entra(s){LP.seq=[];fadeTo(0,1.6)},
  async tocco(s,x,y){const f=St();if(f.lapidi)return;const i=LAP.findIndex(l=>dentro(x,y,l.r));if(i<0)return;
    if(LP.seq.includes(i)){await parla(s,'NICK',LAP[i].t);return}
    sfx.thud();await parla(s,'NICK',LAP[i].t);
    if(ORDL[LP.seq.length]!==i){LP.seq=[];sfx.no();LP.err++;
      await parla(s,'NICK','Le incisioni si sono spente. Ho sbagliato l\'ordine.');
      if(LP.err>=2)await parla(s,'GEORGIA','Come passa un giorno: prima il gallo, poi il sole alto, poi le campane, poi la lanterna.');return}
    LP.seq.push(i);
    if(LP.seq.length===4){f.lapidi=1;A.sting('scoperta');await pausa(1);
      await parla(s,'GEORGIA','Hai sentito? Qualcosa si è sbloccato là in fondo, ai due busti.');vai(s,'f-cimitero',{x:160,y:112,dir:'E'})}}});

/* ================= 16. I DUE BUSTI ================= */
const BU={l:2,r:0,fatto:false,t:0},TESTE=[[54,29],[187,26]];
function sguardo(i,d){const [x,y]=TESTE[i];
  if(d===1||d===3){const s=d===1?1:-1;g.save();const gr=g.createLinearGradient(x+s*6,y,x+s*92,y);gr.addColorStop(0,'rgba(255,230,140,.55)');gr.addColorStop(1,'rgba(255,230,140,0)');g.fillStyle=gr;
    g.beginPath();g.moveTo(x+s*6,y-3);g.lineTo(x+s*92,y-10);g.lineTo(x+s*92,y+6);g.lineTo(x+s*6,y-1);g.closePath();g.fill();g.restore();R(x+s*4-1,y-3,2,2,'#fff4b0')}
  else if(d===0){R(x-4,y-3,2,2,'#fff4b0');R(x+2,y-3,2,2,'#fff4b0');ell(x,y+8,7,3,'#ffe68c',.22)}
  else ell(x,y-1,8,10,'#45463c',.86)}
primo({id:'f-busti',tema:'fin-cimitero',
  disegna(){bg('cimitero-busti');sguardo(0,BU.l);sguardo(1,BU.r);
    if(BU.fatto){R(43,68,22,22,'#0b0806');R(44,69,20,20,'#171008');const i=emb('fin_ruota');if(ok(i))g.drawImage(i,45,70,18,18)}},
  indietro:s=>vai(s,'f-cimitero',{x:196,y:112,dir:'S'}),
  entra(s){BU.l=2;BU.r=0;BU.fatto=false;fadeTo(0,1.6);s.sequenza(async()=>{await pausa(.8);await parla(s,'GEORGIA','Girano sul piedistallo. Forse vogliono guardarsi.')})},
  async tocco(s,x,y){if(BU.fatto)return;
    if(dentro(x,y,[36,12,38,90])){BU.l=(BU.l+1)%4;sfx.thud()}
    else if(dentro(x,y,[168,8,40,94])){BU.r=(BU.r+1)%4;BU.l=(BU.l+3)%4;sfx.thud();if(!St().bustiDetto){St().bustiDetto=1;await parla(s,'NICK','Girando quello di destra si muove anche l\'altro.')}}
    else return;
    if(BU.l===1&&BU.r===3){await pausa(.8);BU.fatto=true;suono('botola',.7);A.sting('scoperta');await pausa(1.6);
      St().ruota=1;dai('ruota');await dialogo(s,[['NICK','La ruota!'],['GEORGIA','E quell\'uomo non c\'è più.']]);vai(s,'f-meccanismo',{x:30,y:115,dir:'E'})}}});

/* ================= 17. L'ORA GIUSTA ================= */
const ROM=['VI','I','II','III','IV','V'],OR={h:2,via:false,g:0,err:0};
const posOra=(h,r)=>[120+Math.sin(h*Math.PI/3)*r,56-Math.cos(h*Math.PI/3)*r];
function lancetta(a,len,col){g.save();g.strokeStyle=col;g.lineWidth=2.2;g.lineCap='round';g.beginPath();g.moveTo(120-Math.sin(a)*7,56+Math.cos(a)*7);g.lineTo(120+Math.sin(a)*len,56-Math.cos(a)*len);g.stroke();g.restore()}
primo({id:'f-ora',tema:'fin-torre',
  disegna(){bg('meccanismo-orologio');velo(.45);ell(120,56,47,47,'#4a3018',1);ell(120,56,44,44,'#b08a40',1);ell(120,56,41,41,'#efe6cc',1);
    for(let h=0;h<6;h++){const [x,y]=posOra(h,32);txt(ROM[h],Math.round(x-ROM[h].length*2+.5),Math.round(y-2),'#241608')}
    for(let k=0;k<24;k++){const a=k*Math.PI/12;R(120+Math.sin(a)*38,56-Math.cos(a)*38,1,1,'#5a4020')}
    lancetta(OR.h*Math.PI/3,25,'#181008');ell(120,56,3,3,'#8a2a20',1);
    R(178,96,56,14,'#1c130d');R(179,97,54,12,'#8a5c2c');txt('CATENA',194,101,'#fff0cc')},
  sopra(){if(OR.g>0)glitch(OR.g)},
  aggiorna(s,dt){if(OR.g>0)OR.g=Math.max(0,OR.g-dt*.6)},
  indietro:s=>vai(s,'f-meccanismo',{x:146,y:112,dir:'S'}),
  entra(s){OR.h=2;OR.via=false;OR.g=0;fadeTo(0,1.6);s.sequenza(async()=>{await pausa(.6);await dialogo(s,[['INDIANA','Si rimette sull\'ora vera, se no non riparte.'],['GEORGIA','Adesso sono le sedici spaccate.'],['NICK','Su un quadrante di sei ore... Tocco il numero, poi tiro la catena.']])})},
  async tocco(s,x,y){if(OR.via)return;
    for(let h=0;h<6;h++){const [px,py]=posOra(h,32);if(Math.hypot(x-px,y-py)<10){OR.h=h;sfx.clic();return}}
    if(dentro(x,y,[178,96,56,14])){
      if(OR.h!==4){OR.err++;sfx.thud();suono('ingranaggi',.25);await pausa(.9);zittisci();sfx.no();
        await parla(s,'NICK','Due giri e si riferma. Non è l\'ora vera.');if(OR.err>=2)await parla(s,'GEORGIA','Ogni petalo sei ore. Contale: sei, dodici... e ne avanzano quattro.');return}
      OR.via=true;St().ora=1;suono('ingranaggi',.5);await pausa(1.2);suono('campana',.8);await pausa(1.8);suono('campana',.8);await pausa(1.6);OR.g=1.3;A.sting('glitch');await pausa(1.8);
      await dialogo(s,[['INDIANA','Ha ripreso a camminare.'],['NICK','Sotto il quadrante si è aperto un vano.']]);vai(s,'f-manoscritto')}}});

/* ================= 18. IL MANOSCRITTO ================= */
primo({id:'f-manoscritto',tema:'fin-torre',
  disegna(){bg('fin-manoscritto')},
  entra(s){fadeTo(0,1.4);s.sequenza(async()=>{await pausa(1.2);
    await dialogo(s,[['NICK','Una chiesa. La chiesa nera.'],['GEORGIA','«San Pietro a Casaglia, in Mugello.»'],['NICK','E qui, in fondo, un alfabeto. Con questo si legge il libro blu.'],
      ['INDIANA','Casaglia sta sulla ferrovia faentina. Prendete il treno: fa tre gallerie.']]);
    St().mano=1;dai('manoscritto');vai(s,'f-stazione',{x:30,y:116,dir:'E'})})}});

/* ================= 19. LA STAZIONE ================= */
luogo({id:'f-stazione',tema:'fin-treno',pioggia:.45,sfondo:'img/scene/treno-stazione-partenza.png',superficie:'piastrelle',
  ambiente:{stanza:0,vento:.2,foglie:0,aria:0,pioggia:.45,fuoco:0},
  partenza:{x:30,y:117,dir:'E'},attori:[GEO(16,114,'E'),{nome:'controllore-del-treno',etichetta:'CONTROLLORE',x:82,y:105,dir:'S'}],
  area:[[24,110],[66,98],[94,98],[134,119],[8,119]],rif:[112,1.4],
  punti:[{nome:'TRENO',rect:[128,48,102,60],cammina:{x:112,y:114,dir:'E'},usa:async s=>{await parla(s,'CONTROLLORE','In carrozza. Si parte.');vai(s,'f-treno')}},
    {nome:'OROLOGIO',rect:[84,26,26,26],cammina:{x:70,y:110,dir:'N'},usa:async s=>parla(s,'NICK','Un orologio di stazione. Con due lancette, per fortuna.')}],
  parla:{'controllore-del-treno':async s=>{await dialogo(s,[['NICK','Fino a Casaglia.'],['CONTROLLORE','Biglietti timbrati sul tram? Oggi vanno bene. Salite quando volete.']])},
    donna:async s=>parla(s,'GEORGIA','Piove anche qui. Saliamo.')},
  entra(s){fadeTo(0,1.2);suono('treno',.25)}});

/* ================= 20. IL TRENO: COSA E' CAMBIATO ================= */
const TR={giro:0,fase:'guarda',buio:0,err:0};
function valigia(x,y,c){R(x,y,17,11,'#140c08');R(x+1,y+1,15,9,c);R(x+6,y-2,5,3,'#140c08');R(x+4,y+1,1,9,'#d8b060');R(x+12,y+1,1,9,'#d8b060')}
function ombrello(x,y){   // chiuso, appoggiato al sedile: manico curvo, telo rosso, puntale
  R(x+2,y-4,2,5,'#d8b060');R(x-1,y-5,5,2,'#d8b060');R(x-1,y-4,2,3,'#d8b060');
  for(let i=0;i<16;i++){const w=i<11?3+Math.floor(i/3):8-(i-10);R(x+3+i*.3-w/2,y+i,Math.max(1,w),1,'#a02830');if(w>2)R(x+3+i*.3,y+i,1,1,'#d85860')}
  R(x+7,y+16,1,4,'#c8c8d0')}
function cappello(x,y){ell(x+7,y+7,11,2.8,'#140c08',1);ell(x+7,y+6,10,2.2,'#8a8478',1);R(x+2,y,11,6,'#9a9488');R(x+3,y-1,9,1,'#9a9488');R(x+2,y+4,11,2,'#7a2028')}
function mela(x,y){ell(x,y,3,3,'#c83028',1);R(x,y-5,1,2,'#4a3018');R(x-2,y-2,1,1,'#ff9080')}
const SCOMPARTO={prop(giro,dopo){
  valigia(184,22,(giro===0&&dopo)||giro>0?'#8a2a24':'#6a4a24');
  if(giro>1||(giro===1&&dopo))ombrello(196,66);else ombrello(40,66);
  cappello(16,88);mela(92,79);
  if(giro===2&&dopo){const i=scn('fin-baita-tramonto');g.save();g.beginPath();g.rect(17,25,34,45);g.clip();if(ok(i))g.drawImage(i,-4,6,130,65);g.restore();R(17,25,34,1,'#2a1810');R(17,69,34,1,'#2a1810')}}};
const BERSAGLI=[[[180,18,26,20]],[[190,60,30,34],[34,60,30,34]],[[16,24,36,48]]];
const COMMENTI=['La valigia era marrone. Adesso è rossa.','L\'ombrello ha cambiato sedile. E non l\'ha toccato nessuno.','Fuori dal finestrino... quella è la mia baita. Di giorno non era così.'];
async function galleria(s){TR.fase='buio';const stop=suono('galleria',.8);for(let i=0;i<=12;i++){TR.buio=i/12;await pausa(.05)}await pausa(1.7);TR.fase='cerca';for(let i=12;i>=0;i--){TR.buio=i/12;await pausa(.05)}}
primo({id:'f-treno',tema:'fin-treno',pioggia:.3,
  disegna(){bg('treno-interno');SCOMPARTO.prop(TR.giro,TR.fase==='cerca'||TR.fase==='fatto')},
  attori:[{nome:'controllore-del-treno',etichetta:'CONTROLLORE',x:128,y:100,dir:'S'}],rif:[100,1.5],
  sopra(){velo(TR.buio);if(TR.fase==='guarda'&&TR.buio===0){R(92,104,56,13,'#1c130d');R(93,105,54,11,'#8a5c2c');txt('GALLERIA',104,108,'#fff0cc')}},
  entra(s){const f=St();TR.giro=f.giro||0;if(TR.giro>2)TR.giro=0;TR.fase='guarda';TR.buio=0;TR.err=0;fadeTo(0,1.4);suono('treno',.3);
    s.sequenza(async()=>{await pausa(.7);if(TR.giro===0)await dialogo(s,[['CONTROLLORE','Tre gallerie, signori. Guardate bene lo scompartimento.'],['CONTROLLORE','All\'uscita di ognuna, toccate quello che è cambiato. Quando siete pronti, toccate «galleria».']])})},
  async tocco(s,x,y){
    if(TR.fase==='guarda'){if(dentro(x,y,[92,104,56,13])){await galleria(s)}else await parla(s,'NICK','Valigia, ombrello, cappello, una mela, i finestrini. Me li devo ricordare.');return}
    if(TR.fase!=='cerca')return;
    if(BERSAGLI[TR.giro].some(r=>dentro(x,y,r))){TR.fase='fatto';A.sting('scoperta',.6);TR.err=0;
      await parla(s,'NICK',COMMENTI[TR.giro]);
      if(TR.giro<2){await parla(s,'CONTROLLORE',TR.giro===0?'Bene. Seconda galleria.':'Occhio di chi guarda. Terza, e ultima.');TR.giro++;St().giro=TR.giro;TR.fase='guarda'}
      else{await dialogo(s,[['CONTROLLORE','Quello non può succedere.'],['CONTROLLORE','Eppure siete arrivati.']]);St().giro=0;St().treno=1;vai(s,'f-arrivo-treno')}
      return}
    sfx.no();if(++TR.err>=3){TR.err=0;await parla(s,'CONTROLLORE','Vi rimando indietro di una galleria. Guardate meglio.');TR.fase='guarda'}}});

film({id:'f-arrivo-treno',tema:'fin-treno',pioggia:.4,
  passi:[{disegna:(gg,t)=>zoomBg(gg,'treno-ponte',1+t*.015,.3,.5),entra:()=>suono('treno',.5),prima:4,dopo:0},
    {disegna:(gg,t)=>zoomBg(gg,'treno-arrivo',1+t*.01,.6,.5),prima:1.5,righe:[['GEORGIA','Casaglia. Scendiamo solo noi.']],dopo:1.2}],
  fine:s=>vai(s,'f-chiesa-fuori',{x:28,y:117,dir:'E'})});

/* ================= 21. LA CHIESA NERA ================= */
luogo({id:'f-chiesa-fuori',tema:'fin-chiesa',pioggia:.5,sfondo:'img/scene/chiesa-nera.png',
  ambiente:{stanza:0,vento:.5,foglie:.4,aria:0,pioggia:.5,fuoco:0},
  partenza:{x:28,y:117,dir:'E'},attori:[GEO(14,115,'E')],area:[[20,108],[220,108],[238,119],[2,119]],rif:[114,1.25],
  uscite:[{nome:'PORTONE',rect:[106,62,26,46],cammina:{x:119,y:109,dir:'N'},verso:'f-chiesa',arrivo:{x:120,y:118,dir:'N'}}],
  punti:[{nome:'IL NODO',rect:[134,90,18,18],cammina:{x:146,y:110,dir:'N'},usa:async s=>parla(s,'NICK','Lo stesso nodo. Qui non si nasconde più.')}],
  parla:{donna:async s=>parla(s,'GEORGIA','Il portone è socchiuso. Ci aspettano.')},
  entra(s){fadeTo(0,1.2);if(!St().chiesaVista){St().chiesaVista=1;s.sequenza(async()=>{await pausa(.6);A.sting('simbolo');await dialogo(s,[['NICK','La chiesa del sogno.'],['GEORGIA','Entriamo, prima di ripensarci.']])})}}});
luogo({id:'f-chiesa',tema:'fin-chiesa',alChiuso:true,sfondo:'img/scene/fin-chiesa-interno.png',
  partenza:{x:120,y:118,dir:'N'},attori:[GEO(140,117,'N')],area:[[94,103],[148,103],[196,119],[44,119]],rif:[108,1.3],
  uscite:[{nome:'PORTONE',rect:[60,117,120,3],cammina:{x:120,y:119,dir:'S'},verso:'f-chiesa-fuori',arrivo:{x:119,y:112,dir:'S'}}],
  punti:[{nome:'ROSONE',rect:[104,22,34,32],cammina:{x:118,y:105,dir:'N'},usa:async s=>{if(St().botola)vai(s,'f-cripta',{x:60,y:116,dir:'E'});else vai(s,'f-rosone')}},
    {nome:'ALTARE',rect:[102,70,36,28],cammina:{x:120,y:104,dir:'N'},usa:async s=>{if(St().botola)vai(s,'f-cripta',{x:60,y:116,dir:'E'});else vai(s,'f-rosone')}},
    {nome:'PANCHE',rect:[150,82,44,22],cammina:{x:156,y:114,dir:'E'},usa:async s=>parla(s,'NICK','Panche vuote. Non c\'è polvere: qualcuno le usa.')}],
  parla:{donna:async s=>parla(s,'GEORGIA',St().botola?'La botola è aperta. Scendiamo.':'La luce entra dal rosone. Cominciamo da lì.')},
  entra(s){fadeTo(0,1.2);suono('organo',.35);if(!St().navata){St().navata=1;s.sequenza(async()=>{await pausa(.6);await dialogo(s,[['NICK','Una patena, un leggio, una lampada. Tre cose che riflettono.'],['GEORGIA','E per terra un disegno a quattro petali.']])})}}});

/* ================= 22. IL ROSONE E I TRE SPECCHI ================= */
const RO={p:1,l:1,accesi:[],err:0,flash:0,aperta:false};
const ORDR=[[0,1],[1,0],[2,1],[1,2]];
const spot=()=>[120+(RO.p-1)*17,108+(RO.l-1)*7];
function petaloR(i,acc){const [p,l]=ORDR[i],x=120+(p-1)*17,y=108+(l-1)*7;ell(x,y,9,4,'#0a0c10',.8);ell(x,y,7.6,3,acc?'#ffe070':'#4a5058',1)}
function fascio(a,b,w,al){g.save();g.globalAlpha=al;g.strokeStyle='#cfe8ff';g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();g.restore()}
primo({id:'f-rosone',tema:'fin-chiesa',
  disegna(){bg('fin-chiesa-interno');
    for(let i=0;i<4;i++)petaloR(i,RO.accesi.includes(i));ell(120,108,6,3,'#6a7078',1);
    const P=[58+RO.p*5,88],L=[182,88+RO.l*2],sp=spot(),al=.3+.05*Math.sin(performance.now()/200);
    fascio([121,40],P,3,al);fascio(P,L,2,al);fascio(L,sp,2,al+.1);ell(sp[0],sp[1],7+RO.flash*8,3+RO.flash*4,'#ffffff',.45+RO.flash*.4);
    /* patena sull'altare di sinistra, leggio a destra, lampada davanti */
    R(P[0]-1,P[1]+6,3,12,'#6a4a18');ell(P[0],P[1],7,7,'#c89a30',1);ell(P[0],P[1],4.6,4.6,'#f0d070',1);R(P[0]-3+RO.p*2,P[1]-3,2,2,'#fff8d0');
    R(181,L[1]+4,2,16,'#4a3018');R(176,101,12,2,'#4a3018');R(174,L[1]-5,17,10,'#2a1c10');R(175,L[1]-4,15,8,'#d8c890');R(182,L[1]-4,1,8,'#7a5a30');
    R(116,94,8,3,'#8a6a20');R(117,88,6,6,'#3a2c10');ell(120,91,2.4,3,RO.flash>0?'#fff6c0':'#e08a20',1);
    txt('PATENA',P[0]-12,110,'#e8dfc0');txt('LEGGIO',170,108,'#e8dfc0');txt('LAMPADA',106,80,'#e8dfc0');
    if(RO.aperta){R(100,100,40,17,'#000');for(let k=0;k<5;k++)R(104+k*2,103+k*3,32-k*4,1,'#4a4438')}},
  aggiorna(s,dt){if(RO.flash>0)RO.flash=Math.max(0,RO.flash-dt*2)},
  indietro:s=>vai(s,'f-chiesa',{x:120,y:106,dir:'S'}),
  entra(s){RO.p=1;RO.l=1;RO.accesi=[];RO.flash=0;RO.aperta=false;fadeTo(0,1.6);s.sequenza(async()=>{await pausa(.8);
    await dialogo(s,[['NICK','Muovo gli specchi e porto la luce su un petalo. Poi soffio sulla lampada per fissarlo.'],['GEORGIA','Sul pavimento c\'è scritto: «Segui il giorno».']])})},
  async tocco(s,x,y){if(RO.aperta)return;
    if(dentro(x,y,[50,76,30,44])){RO.p=(RO.p+1)%3;sfx.clic();return}
    if(dentro(x,y,[168,76,30,42])){RO.l=(RO.l+1)%3;sfx.clic();return}
    if(dentro(x,y,[104,76,32,21])){RO.flash=1;sfx.thud();const [p,l]=ORDR[RO.accesi.length];
      if(RO.p===p&&RO.l===l){RO.accesi.push(RO.accesi.length);A.sting('scoperta',.5);
        if(RO.accesi.length===4){await pausa(1.2);suono('botola',.9);RO.aperta=true;St().botola=1;A.sting('simbolo');await pausa(2.4);
          await parla(s,'GEORGIA','Si è aperta. C\'è una scala.');vai(s,'f-cripta',{x:60,y:116,dir:'E'})}}
      else{RO.accesi=[];RO.err++;sfx.no();await parla(s,'NICK','Si è spento tutto.');
        if(RO.err>=2)await parla(s,'GEORGIA','Come sulle lapidi: il gallo, il sole alto, le campane, la lanterna. A sinistra, in cima, a destra, in basso.')}
      return}}});

/* ================= 23. LA CRIPTA ================= */
luogo({id:'f-cripta',tema:'fin-cripta',alChiuso:true,sfondo:'img/scene/hacker-cripta.png',
  partenza:{x:60,y:116,dir:'E'},attori:[GEO(46,113,'E')],area:[[44,108],[196,108],[204,119],[34,119]],rif:[114,1.4],
  punti:[{nome:'SCHERMI',rect:[100,30,84,56],cammina:{x:140,y:110,dir:'N'},usa:async s=>{if(St().schermi)vai(s,'f-trasf');else vai(s,'f-schermi')}},
    {nome:'SCALA',rect:[30,50,36,46],cammina:{x:50,y:110,dir:'W'},usa:async s=>parla(s,'NICK','Indietro non si torna. Non adesso.')}],
  parla:{donna:async s=>parla(s,'GEORGIA','Stanno aspettando che li tocchiamo.')},
  entra(s){fadeTo(0,1.2);if(!St().criptaVista){St().criptaVista=1;s.sequenza(async()=>{await pausa(.8);await dialogo(s,[['NICK','Schermi. Vecchi calcolatori. Qualcuno li tiene accesi.'],['GEORGIA','Guarda cosa mostrano, Nick. Quelli siamo noi.']])})}}});

/* ================= 24. GLI SCHERMI (l'enigma piu' difficile, 4 fasi salvate) ================= */
const SC=[
  {img:'giorno-baita-salotto',nome:'LA BAITA',let:'R',r:[73,35,26,32],falso(){R(75,37,22,28,'#0c1636');ell(89,45,4,4,'#f4f0d0',1);ell(91,43,3.4,3.4,'#0c1636',1);for(const [x,y] of [[79,42],[83,55],[93,58],[78,61]])R(x,y,1,1,'#fff');R(86,37,1,28,'#5a3018');R(75,50,22,1,'#5a3018')},detto:'In baita era giorno. Quella è la luna.'},
  {img:'tram-novoli-interno-pioggia',nome:'IL TRAM',let:'O',r:[112,8,18,24],falso(){R(120,6,1,9,'#2a1c10');R(115,15,11,2,'#20140a');R(116,17,9,10,'#3a2a14');R(117,18,7,8,'#ffc850');R(120,18,1,8,'#3a2a14');R(115,27,11,2,'#20140a');ell(120,22,10,9,'#ffc850',.18)},detto:'Una lanterna da baita, su un tram.'},
  {img:'firenze-palazzo-vecchio',nome:'PALAZZO VECCHIO',let:'X',r:[110,0,22,16],falso(){R(120,0,2,11,'#10141c');for(const [y,w] of [[1,11],[4,9],[7,7]])R(121-Math.floor(w/2),y,w,1,'#10141c')},detto:'Un\'antenna sulla torre di Arnolfo.'},
  {img:'biblioteca-interno',nome:'LA BIBLIOTECA',let:'V',r:[18,76,26,20],falso(){R(22,79,18,14,'#20242c');R(24,81,12,10,'#40d0c0');R(25,83,8,1,'#d0fff4');R(25,86,10,1,'#d0fff4');R(37,82,2,2,'#a0a8b0');R(37,87,2,2,'#a0a8b0');R(27,93,8,2,'#20242c')},detto:'Un televisore in sala di lettura.'},
  {img:'giorno-torre-vicolo',nome:'LA TORRE',let:'E',r:[46,10,40,40],falso(){g.save();g.strokeStyle='#8a1c18';g.lineWidth=1.6;g.beginPath();g.moveTo(66,30);g.lineTo(58,15);g.stroke();g.restore();ell(66,30,2,2,'#8a1c18',1)},detto:'Due lancette. L\'orologio di Ilario ne ha una sola.'},
  {img:'treno-interno',nome:'IL TRENO',let:'T',r:[6,22,46,52],falso(){R(17,25,34,45,'#6ac0f0');R(17,56,34,14,'#4a9a50');ell(40,35,5,5,'#ffe860',1);ell(25,44,6,2.4,'#fff',1);ell(29,42,4,2.4,'#fff',1);R(33,25,1,45,'#3a2014')},detto:'Fuori pioveva da quando siamo saliti.'}];
const SHUF=[3,0,5,2,4,1],PAROLA='VORTEX';
const SH={seq:[],err:0,metti:[],g:0};
const posM=k=>[8+(k%3)*76,14+Math.floor(k/3)*46];
function monitor(k,i,num){const [x,y]=posM(k);R(x-3,y-3,78,41,'#2a2e34');R(x-2,y-2,76,39,'#11151a');const im=scn(SC[i].img);if(ok(im))g.drawImage(im,x,y,72,36);
  g.save();g.globalAlpha=.2;for(let j=y;j<y+36;j+=2)R(x,j,72,1,'#001a0c');g.restore();R(x+68,y+36,3,1,'#40e070');
  if(num){R(x,y,9,9,'#000');txt(String(num),x+3,y+2,'#70f0a0')}}
const SLOT=h=>{const a=h*Math.PI/3;return [120+Math.sin(a)*40,52-Math.cos(a)*32]};
function casella(x,y,l,acc){R(x-7,y-7,15,15,acc?'#70f0a0':'#3a7a58');R(x-6,y-6,13,13,'#04120a');if(l)txt(l,x-2,y-4,'#a8ffc8',2)}
const faseSch=()=>St().fase||1;
primo({id:'f-schermi',tema:'fin-cripta',
  disegna(){const f=St(),F=faseSch();
    if(F===1){bg('hacker-cripta');velo(.72);SHUF.forEach((i,k)=>{const n=SH.seq.indexOf(i);monitor(k,i,n>=0?n+1:0)});txt('IN CHE ORDINE LI AVETE VISSUTI?',60,3,'#70f0a0')}
    else if(F===2){const d=Math.min(5,f.det||0),s=SC[d];bg(s.img);s.falso();R(0,0,W,8,'rgba(2,10,6,.85)');txt('SCHERMO '+(d+1)+' DI 6 - COSA NON VA?',4,2,'#70f0a0');
      for(let k=0;k<6;k++)casella(150+k*15,110,k<d?SC[k].let:'',k<d);
      if(SH.err>=3&&Math.sin(performance.now()/160)>0){g.save();g.strokeStyle='#70f0a0';g.strokeRect(s.r[0]+.5,s.r[1]+.5,s.r[2],s.r[3]);g.restore()}}
    else{bg('hacker-cripta');velo(.76);ell(120,52,58,48,'#08160e',.95);txt('IL QUADRANTE DI ILARIO',76,2,'#70f0a0');
      for(let h=0;h<6;h++){const [x,y]=SLOT((h+1)%6);casella(Math.round(x),Math.round(y),SH.metti[h]!==undefined?SC[SH.metti[h]].let:'',h===SH.metti.length);txt(['I','II','III','IV','V','VI'][h],Math.round(x-2-(h===2?4:h===1||h===3||h===5?2:0)),Math.round(y+10),'#5ac088')}
      SC.forEach((s,i)=>{if(!SH.metti.includes(i))casella(70+i*20,108,s.let,true)})}},
  sopra(){if(SH.g>0)glitch(SH.g)},
  aggiorna(s,dt){if(SH.g>0)SH.g=Math.max(0,SH.g-dt)},
  indietro:s=>vai(s,'f-cripta',{x:140,y:112,dir:'S'}),
  entra(s){SH.seq=[];SH.err=0;SH.metti=[];SH.g=0;fadeTo(0,1.6);
    if(faseSch()===1)s.sequenza(async()=>{await pausa(.6);await parla(s,'NICK','Sei schermi, sei posti dove siamo stati. Li tocco nell\'ordine in cui li abbiamo vissuti.')})},
  async tocco(s,x,y){const f=St(),F=faseSch();
    if(F===1){const k=[0,1,2,3,4,5].find(k=>{const [mx,my]=posM(k);return dentro(x,y,[mx-3,my-3,78,41])});if(k===undefined)return;const i=SHUF[k];if(SH.seq.includes(i))return;
      if(i!==SH.seq.length){SH.seq=[];SH.err++;SH.g=.5;sfx.no();await parla(s,'NICK','Gli schermi ronzano e ripartono da capo.');
        if(SH.err>=3)await parla(s,'GEORGIA','Comincia da dove ci siamo svegliati: la baita. Poi il tram, Palazzo Vecchio, la biblioteca, la torre, il treno.');return}
      SH.seq.push(i);sfx.clic();
      if(SH.seq.length===6){f.fase=2;f.det=0;SH.err=0;A.sting('scoperta');await pausa(1);SH.g=1;await pausa(1);
        await dialogo(s,[['NICK','Si sono accesi tutti. Ma non sono esattamente come erano.'],['GEORGIA','In ognuno c\'è qualcosa di falso. Trovalo.']])}
      return}
    if(F===2){const d=f.det||0,sc=SC[d];
      if(!dentro(x,y,sc.r)){sfx.no();SH.err++;if(SH.err===3)await parla(s,'GEORGIA','Aspetta. Guarda lì, dove lampeggia.');return}
      A.sting('scoperta',.5);SH.err=0;SH.g=.6;await parla(s,'NICK',sc.detto);await parla(s,'GEORGIA','Si è accesa una lettera: '+sc.let+'.');f.det=d+1;
      if(f.det===6){f.fase=3;SH.metti=[];await dialogo(s,[['NICK','Sei lettere. E un quadrante con sei posti.'],['GEORGIA','Si leggono come le ore: dalla prima alla sesta.']])}
      return}
    for(let i=0;i<6;i++)if(!SH.metti.includes(i)&&dentro(x,y,[70+i*20-8,100,17,17])){SH.metti.push(i);sfx.clic();
      if(SH.metti.length===6){const w=SH.metti.map(k=>SC[k].let).join('');
        if(w===PAROLA){f.schermi=1;A.sting('simbolo');SH.g=1.4;await pausa(2);await parla(s,'NICK','Vortex.');vai(s,'f-trasf')}
        else{SH.err++;sfx.no();await pausa(.8);SH.metti=[];
          if(SH.err===2)await parla(s,'GEORGIA','Comincia per V.');else if(SH.err===4)await parla(s,'GEORGIA','V, O, R... È il nome di una cosa che gira e tira dentro.');else if(SH.err>=6)await parla(s,'GEORGIA','Vortex, Nick. Scrivi Vortex.');else await parla(s,'NICK','Non dice niente.')}}
      return}
    for(let h=0;h<SH.metti.length;h++){const [sx,sy]=SLOT((h+1)%6);if(Math.hypot(x-sx,y-sy)<10){SH.metti.length=h;sfx.thud();return}}}});

/* ================= 25. IL PRETE, E NEO ================= */
const TF={spenti:0,primo:false,lampi:0,fumo:0,ombra:0,flash:null,facce:false,g:0,t:0};
const MONITOR=[[106,37,16,12],[123,38,19,18],[144,36,15,12],[108,51,14,11],[123,54,23,11],[158,50,18,15],[132,70,17,12],[150,70,13,10],[164,70,13,11],[28,70,14,15]];
scena({id:'f-trasf',tema:'fin-rivelazione',alChiuso:true,
  giocatore:'protagonista-esterno',nomeGiocatore:'NICK',partenza:{x:92,y:117,dir:'N'},
  attori:[GEO(70,116,'N'),{nome:'prete',etichetta:'PRETE',x:150,y:108,dir:'N'},{nome:'neo',etichetta:'NEO',x:150,y:108,dir:'S'}],
  area:[[34,108],[204,108],[204,119],[34,119]],rif:[114,1.1],
  disegnaSfondo(){bg(TF.flash||'hacker-cripta');if(TF.flash)return;
    MONITOR.forEach(([x,y,w,h],i)=>{if(i<TF.spenti)R(x,y,w,h,'#05070a');else if(TF.facce){const v=emb('nick_primo_piano_r1');if(ok(v)){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.drawImage(v,x,y-1,w,w*v.naturalHeight/v.naturalWidth);g.globalAlpha=.3;R(x,y,w,h,'#20e070');g.restore()}}})},
  sotto(){if(TF.ombra>0&&!TF.flash){const k=TF.ombra;ell(150,108-24*k,9+3*Math.sin(TF.t*9),24*k+4,'#000',.9);ell(150,108-48*k,5,6*k+2,'#000',.9)}},
  sopra(){
    if(TF.fumo>0)for(let i=0;i<26;i++){const k=((TF.t*.35+i/26)%1),x=150+Math.sin(i*5.1+TF.t)*16*k,y=108-k*56;ell(x,y,4+k*9,3+k*7,i%2?'#40484e':'#22282e',(1-k)*.5*TF.fumo)}
    if(TF.g>0)glitch(TF.g);
    if(TF.lampi>0&&Math.random()<.12)velo(.55*TF.lampi,'#e8f4ff');
    if(TF.primo)bg('fin-prete')},
  aggiorna(s,dt){TF.t+=dt},
  giu(){if(Dialogo.cor)Dialogo.tocca()},
  entra(s){Object.assign(TF,{spenti:0,primo:false,lampi:0,fumo:0,ombra:0,flash:null,facce:false,g:0,t:0});s.attori.neo.visibile=false;s.occupato=true;fadeTo(0,1.2);
    const P=s.attori.prete,N=s.attori.neo,tok=s.tok,vivo=()=>s.tok===tok;
    s.sequenza(async()=>{await pausa(1);
      for(let i=1;i<=MONITOR.length;i++){TF.spenti=i;sfx.clic();await pausa(.4)}
      s.tema=null;A.musicStop&&A.musicStop(2);A.setRain&&A.setRain(.4,true);await pausa(1.8);
      await parla(s,'PRETE','Ci avete messo più del previsto.');await pausa(.6);P.dir='S';await pausa(.8);
      TF.primo=true;await pausa(2.6);TF.primo=false;
      TF.spenti=0;TF.facce=true;A.sting('simbolo');await pausa(1.4);
      if(!vivo())return;A.sting('glitch');TF.g=1;TF.lampi=1;
      for(const n of ['bar-interno-vuoto-r4',null,'tram-novoli-interno',null,'giorno-torre-vicolo',null]){TF.flash=n;await pausa(n?.35:.5)}
      TF.fumo=1;suono('fumo',.8);for(let i=1;i<=16;i++){TF.ombra=i/16;await pausa(.09)}
      P.visibile=false;N.visibile=true;TF.lampi=0;for(let i=16;i>=0;i--){TF.ombra=i/16;TF.fumo=i/16;TF.g=i/24;await pausa(.07)}
      await pausa(2);s.tema='fin-rivelazione';
      await dialogo(s,[['NICK','Lei chi è? Ci ha seguiti.'],['NEO','Non vi ho seguiti. Vi ho aspettati.'],
        ['NEO','La baita, il libro, il sogno. Qualcuno li ha messi lì perché tu li trovassi.'],['NICK','Qualcuno chi?'],
        ['NEO','Chi ha scritto questo mondo. Ogni porta chiusa, ogni indizio, ogni persona: tutto per portarti in questa stanza.'],
        ['NICK','E io? Il mio nome? I miei ricordi?'],['NEO','Cominciano la mattina in cui ti sei svegliato. Prova a ricordare il giorno prima.']]);
      await pausa(1.2);await parla(s,'NICK','...');await pausa(1.6);await parla(s,'NICK','Niente. Non c\'è niente.');await pausa(1.4);
      const G=s.attori.donna;await G.vaiA(80,117,false);G.dir='E';
      await parla(s,'GEORGIA','Nick... andiamo a casa. Dove è cominciato.');await pausa(1.2);
      if(vivo())vai(s,'f-guida')})}});

/* ================= 26. LA GUIDA AL TRAMONTO ================= */
film({id:'f-guida',tema:'fin-tramonto',
  passi:[
    {disegna:(gg,t)=>{const d=Math.round(Math.sin(t*9)*.6);zoomBg(gg,'fin-strada-tramonto',1.08,.5+.5*Math.sin(t*.25),.5);const i=emb('img_car_164');if(ok(i))gg.drawImage(i,0,d,W,H+1)},prima:6,dopo:0},
    {disegna:(gg,t)=>{bg('fin-strada-tramonto');auto(gg,'auto164_34retro_hd',-40+t*34,117,86,true)},prima:7,dopo:.5}],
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
const CIO=[['ciotola_acqua',140],['ciotola_cibo',154]];   // (14 dic) piu' piccole e di lato, tra divano e libreria
const ciotole=gg=>{for(const [n,x] of CIO){const i=emb(n);if(ok(i))gg.drawImage(i,x,102,10,5)}};
async function finale(s){const tok=s.tok,vivo=()=>s.tok===tok;
  const p=s.giocatore,G=s.attori.donna;await pausa(1);
  await Promise.all([p.vaiA(78,108,false,'E'),(async()=>{await pausa(.5);await G.vaiA(108,109,false,'W')})()]);p.dir='E';G.dir='W';await pausa(1);
  const q=St().polizia;
  const righe=[['NICK','Se ogni passo era scritto, che cosa è stato mio?'],['GEORGIA','La paura che hai adesso. Quella non serviva a nessun enigma.'],
    ['NICK','Il sogno, la chiesa, il simbolo... cercavo qualcosa fuori. Forse cercavo di capire chi ero.'],['GEORGIA','E se non ci fosse niente da capire? La storia è finita. Nessuno ci dice più dove andare.'],
    ['NICK','E domani?'],['GEORGIA','Domani lo scegliamo.']];
  if(q!==undefined)righe.push(['GEORGIA',['Alla poliziotta hai detto «a casa». Ci siamo.','Alla poliziotta hai detto «al mare». Domani, se vuoi.','Alla poliziotta hai detto «non lo so». Va benissimo così.'][q]]);
  await dialogo(s,righe);if(!vivo())return;await pausa(.8);
  BT.fase='bacio';p.visibile=false;G.visibile=false;await pausa(5);
  BT.fase='escono';p.visibile=true;G.visibile=true;p.x=70;p.y=108;G.x=86;G.y=108;await pausa(.6);
  await Promise.all([p.vaiA(24,108,false,'W'),(async()=>{await pausa(.4);await G.vaiA(26,108,false,'W')})()]);sfx.portaApre();await pausa(.6);p.visibile=false;G.visibile=false;await pausa(2.2);
  if(!vivo())return;BT.fase='mia';MIA.su=true;MIA.x=176;MIA.y=95;MIA.posa='stretch';await pausa(1.2);
  await miaVa(153,105,2);MIA.flip=false;suono('gatto_beve',.8);await miaPose(['drink_1','drink_2','drink_3','drink_4'],4,.17);await pausa(.6);
  await miaVa(167,105,.8);suono('gatto_mangia',.8);await miaPose(['eat_1','eat_2','eat_3','eat_4'],4,.2);await pausa(.6);
  MIA.posa='stretch';await pausa(2);
  await miaVa(178,100,1.2);MIA.posa='jump';{const x0=MIA.x,y0=MIA.y;for(let i=1;i<=12;i++){const k=i/12;MIA.x=x0+(196-x0)*k;MIA.y=y0+(89-y0)*k-Math.sin(k*Math.PI)*16;await pausa(.045)}}
  MIA.posa='loaf';await pausa(1.6);MIA.posa='sleep_curled';suono('fusa',.7);await pausa(4);
  if(vivo())BT.fine=true}
scena({id:'f-baita',tema:'fin-finale',alChiuso:true,
  giocatore:'protagonista-interno',nomeGiocatore:'NICK',partenza:{x:34,y:108,dir:'E'},
  attori:[GEO(26,109,'E')],area:[[20,104],[180,104],[190,116],[14,116]],rif:[108,1.95],
  ambiente:{stanza:0,vento:.15,foglie:.2,aria:.5,pioggia:0,fuoco:.25},
  disegnaSfondo(){bg(BT.fase==='bacio'?'fin-bacio':'fin-baita-tramonto');if(BT.fase!=='bacio')ciotole(g)},
  sopra(){miaDisegna();if(BT.fine){velo(.45);const s='FINE';txt(s,120-(s.length*4*4-4)/2,42,'#f4e8c8',4);txt('GRAZIE PER AVER GIOCATO',74,74,'#e8c890');if(Math.sin(performance.now()/350)>0)txt('TOCCA PER RICOMINCIARE',76,96,'#c8b890')}},
  giu(){if(Dialogo.cor){Dialogo.tocca();return}if(BT.fine)location.href=location.pathname},
  entra(s){BT.fase='parla';BT.fine=false;MIA.su=false;s.occupato=true;fadeTo(0,.8);loadChar('mia');A.musicStart('fin-finale',4);
    s.sequenza(()=>finale(s))}});

/* le scene del finale si possono provare anche con un link diretto: ?f-nome */
window.__finale={St,vai,scenes,Dialogo,ora:null};
});
