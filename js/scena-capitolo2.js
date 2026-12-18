/* ============================================================================================
   CAPITOLO 2 — prima parte (storia di Graziano, 12 nov):
   Nick si sveglia di giorno seduto sul divano (il libro e' nell'inventario), stordito. Ripensa al sogno
   (dialogo interiore) e decide di partire. Esterno: cerca le chiavi
   nelle tasche dell'impermeabile, le vede luccicare nel fango di una pozzanghera, prende l'ascia
   dal ceppo e smuove la terra per recuperarle. Poi la scena passa dentro l'auto (per ora si ferma li').
   Scene: capitolo2 (salotto: risveglio e dialogo interiore) -> c2-esterno -> c2-auto. (Il bagno e' stato tolto dalla storia il 12 nov.)  Prova: ?capitolo2
   ============================================================================================ */
(window.__ext=window.__ext||[]).push(function(A){
"use strict";
const M=A.motore;if(!M)return;
const {registraScena,sfx}=M,{g,W,H,RS,R,ell,clamp,lerp,hash,mkImg,CHARS,setHint,fadeTo,setScene,scenes}=A;
window.__C2=null;const C2={ritorno:false,ponteDetto:false,ponteVisto:false,sveglio:false,specchio:false,pensato:false,visto:false,ascia:0,scavo:0,chiavi:false,tw:0};   // stato del capitolo 2
window.__C2=C2;const sm=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const CUI={};const cuImg=n=>CUI[n]||(CUI[n]=mkImg('img/emb/'+n+'.png'));   // (27 nov) originali ad alta risoluzione per le inquadrature con zoom (window.CUP, vedi present() in index.html)
const cuNick=(a,t)=>'cu_nick_profsx';   // Nick di profilo (guarda a sinistra), dal foglio pose originale   // Nick originale (foglio espressioni): fermo / bocca che si muove
for(const n of ['nick','graziano','leonardo','anna','georgia'])for(let i=0;i<8;i++)cuImg('cu_'+n+'_t'+i);   // (17 dic) anche Anna e Lara: prima, alla prima posa nuova, sparivano per un istante
//   // precarica TUTTE le pose: se un'immagine non e' ancora pronta il personaggio sparirebbe per un istante
for(const n of ['cu_graziano','cu_leonardo_palla','cu_leonardo_pensa0','cu_leonardo_pensa1','cu_leonardo_pensa2','cu_nickc_profsx','cu_nickc_point','cu_nickc_front'])cuImg(n);
let CUAX={};fetch('img/emb/cu_ax.json?v='+Date.now()).then(r=>r.ok?r.json():{}).then(j=>{CUAX=j}).catch(()=>{});
const cuQ=(nome,x,y,h,flip)=>({img:cuImg(nome),x,y,h,flip:!!flip,ax:CUAX[nome]===undefined?.5:CUAX[nome],dy:0});   // un personaggio ORIGINALE hi-res per l'inquadratura con zoom
/* (28 nov) Graziano a fine dialogo (inquadratura frontale con zoom): solo la scintilla sul sorriso, sprite originale intatto; bocca a (140,82) su sprite 241x760, ancora .5166 */
const triSorriso=(c,OX,ox,oy,k,gz,t)=>{const h=gz.altezza()*.97*k,X=OX+(gz.x-ox)*k,Y=(gz.y-oy)*k,mx=X+(127-.5166*241)/760*h,my=Y-h+81/760*h,w=.026*h;
  const u=(t-.9)/.8;if(u>0&&u<1){const sx=mx+w*.4,sy=my+.008*h,r=(1-Math.abs(u*2-1))*.03*h;c.save();c.globalCompositeOperation='lighter';c.fillStyle='#fff';c.beginPath();
   c.moveTo(sx,sy-r);c.lineTo(sx+r*.18,sy-r*.18);c.lineTo(sx+r,sy);c.lineTo(sx+r*.18,sy+r*.18);c.lineTo(sx,sy+r);c.lineTo(sx-r*.18,sy+r*.18);c.lineTo(sx-r,sy);c.lineTo(sx-r*.18,sy-r*.18);c.closePath();c.fill();
   c.globalAlpha=.5;c.beginPath();c.arc(sx,sy,r*.35,0,7);c.fill();c.restore()}};
const cuHash=x=>{const v=Math.sin(x*127.1)*43758.5453;return v-Math.floor(v)};
/* (27 nov) fotogramma 'parla' (0 ascolta,1 bocca a meta',2 mano che spiega,3 mani aperte,4 indice,5 mano al petto,6 braccio teso,7 assenso): chi parla alterna bocca e gesti, chi ascolta sta fermo e ogni tanto annuisce */
function parlaF(att,t,seed){if(!att||!att.talking)return ((t+seed*7)%4.6<.4)?((att&&(att.nome==='marco'||att.nome==='piero'))?1:7):0;   // (16 dic) Marco e Piero da fermi: il 7 (lui che ride / mani sui fianchi) faceva saltare l'immagine, si usa l'1 (quasi uguale allo 0)
  const ph=Math.floor(t/1.15+seed*5),r=cuHash(ph+seed),g=r<.62?[2,3,4,6][Math.floor(cuHash(ph*3.1+seed)*4)]:5,sy=Math.floor(t/.17+seed*13);return cuHash(sy*1.7+seed)<.66?g:1}
const pausa=s=>new Promise(r=>{let t=s*1000/(window.__VEL||1),l=performance.now();const iv=setInterval(()=>{const n=performance.now();if(!window.__PAUSA)t-=n-l;l=n;if(t<=0){clearInterval(iv);r()}},30)});   // (27 nov) si ferma col tasto PAUSA
/* (13 nov) i testi di Nick stanno in basso, nello stesso riquadro del capitolo 1, con la sua voce (clip Kokoro, indice voci-r2) */
function dn(s,p,testo,opz={}){return A.sayP(testo,true)}   // (16 nov) i testi avanzano da soli, in fretta

/* ---------------- 1. salotto di giorno (risveglio) ---------------- */
const IMG_COAT=mkImg('img/emb/img_cappotto_sedia_r2.png'),IMG_HAT=mkImg('img/emb/img_cappello_sedia_r1.png');
const COAT={x:37,y:61,hx:54.5,hy:73.8};   // stessa posizione della notte (COAT_CH)
const SEAT_X=204,SEAT_Y=107,SEAT_K=.78,SC=2.05;   // come nel sogno: Nick seduto sul divano
function frameNick(c,name,x,yb,flip,alpha){   // disegna una posa dell'atlante del protagonista (interno) come nel sogno
  const ch=CHARS['protagonista-interno'],fr=ch&&ch.fr&&ch.fr[name];if(!fr||alpha<=0)return;
  const s=SC*SEAT_K/RS,dw=ch.w*s,dh=ch.h*s,ax=ch.ax*s;
  c.save();c.globalAlpha=alpha;c.translate(Math.round(x*RS)/RS,yb);c.scale(flip?-1:1,1);c.drawImage(ch.img,fr.x,fr.y,ch.w,ch.h,-ax,-dh,dw,dh);c.restore()}

/* ---------------- (15 nov) rumori ambiente di giorno: uccelli fuori, vento tra i tronchi, legno che scricchiola, stufa che si raffredda ---------------- */
const AMBG={tb:2,tc:9,ts:6,tl:10,tg:4,tp:20};
/* ---- (15 nov) AMBIENTE STEREO: ogni suono nasce in un punto del campo (pan -1..1), ha una distanza (piu' lontano = piu' cupo, piu' piano, piu' riverbero) e, per gli uccelli, un canto
   fatto con una piccola modulazione di frequenza (timbro vivo, non onda pura). Dentro la baita gli uccelli si sentono attraverso la parete (filtrati) dalle finestre a destra e a sinistra. */
const rnd=(a,b)=>a+Math.random()*(b-a);
function nota(f,d,vol,pan,dist,dentro,glide=1.1){const c=A.AU.ctx,t=c.currentTime,o=c.createOscillator(),m=c.createOscillator(),mg=c.createGain(),g2=c.createGain(),lp=c.createBiquadFilter();
  o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(200,f*glide),t+d);
  m.frequency.value=f*2.01;mg.gain.value=f*(.10+.12*Math.random());m.connect(mg);mg.connect(o.frequency);
  g2.gain.setValueAtTime(0,t);g2.gain.linearRampToValueAtTime(vol*(1-.65*dist)*(dentro?.45:1),t+.012);g2.gain.exponentialRampToValueAtTime(.0001,t+d);
  lp.type='lowpass';lp.frequency.value=(dentro?2600:9500)-6200*dist;o.connect(lp);lp.connect(g2);A.uscita(g2,pan,.18+.7*dist);
  o.start(t);m.start(t);o.stop(t+d+.03);m.stop(t+d+.03)}
const seq=(lista,pan,dist,dentro)=>{let t=0;for(const [f,d,v,gl,gap] of lista){const tt=t,pp=pan+rnd(-.03,.03);setTimeout(()=>nota(f,d,v,pp,dist,dentro,gl||1.1),tt*1000);t+=d+(gap??.04)}};
const SPECIE={
  cincia(pan,dist,dentro){const a=rnd(4300,5400),b=a*.82;seq([[a,.07,.034,.95],[b,.07,.034,1.05],[a,.07,.034,.95],[b,.07,.034,1.05],[a,.07,.03,.95],[b,.07,.03,1.05]],pan,dist,dentro)},
  fringuello(pan,dist,dentro){const l=[];let f=rnd(5000,5600);for(let i=0;i<13;i++){l.push([f,.045,.03-i*.0005,.96,.012]);f*=.975}l.push([3300,.09,.028,1.1,.05],[3900,.12,.026,.9,0]);seq(l,pan,dist,dentro)},
  merlo(pan,dist,dentro){const l=[];let f=rnd(1700,2300);for(let i=0;i<rnd(4,8);i++){f=Math.max(1400,Math.min(3200,f*rnd(.8,1.28)));l.push([f,rnd(.14,.32),.03,rnd(.8,1.25),rnd(.04,.16)])}seq(l,pan,dist,dentro)},
  cuculo(pan,dist,dentro){const l=[];for(let i=0;i<Math.floor(rnd(2,5));i++)l.push([790,.26,.036,.8,.1],[640,.3,.036,.9,.35]);seq(l,pan,Math.max(dist,.6),dentro)},
  picchio(pan,dist,dentro){for(let i=0;i<9;i++)setTimeout(()=>{A.nburst(1700,5,.012,.05*(1-dist*.6),'bandpass',pan,.4+.4*dist)},i*70+rnd(-6,6))}
};
function ambienteGiorno(dt,dentro){
  if(!A.AU.ctx||A.AU.muted||A.AU.ctx.state!=='running')return;
  AMBG.tb-=dt;if(AMBG.tb<=0){AMBG.tb=(dentro?3:1.6)+Math.random()*(dentro?6:3.5);
    const x=Math.random(),k=x<.34?'cincia':x<.6?'fringuello':x<.84?'merlo':x<.94?'cuculo':'picchio';
    const pan=dentro?(Math.random()<.5?-.55:.7)+rnd(-.15,.15):rnd(-.95,.95),dist=dentro?rnd(.3,.7):rnd(.05,.8);
    SPECIE[k](pan,dist,dentro);if(k==='cincia'&&Math.random()<.45)setTimeout(()=>SPECIE.cincia(-pan*.8,Math.min(1,dist+.25),dentro),rnd(500,1200))}   // un secondo uccello risponde dall'altra parte
  if(dentro){
    AMBG.tc-=dt;if(AMBG.tc<=0){AMBG.tc=rnd(16,36);const pan=rnd(-.8,.8),f=rnd(90,150);   // legno che scricchiola: sega lenta che scende, rumore stretto che la segue
      A.tone(f*1.25,rnd(.5,.9),'sawtooth',.012,f*.78,pan,.35);setTimeout(()=>A.tone(f*1.6,.25,'triangle',.008,f*1.2,pan,.35),rnd(120,300));A.nburst(rnd(300,520),7,.4,.012,'bandpass',pan,.3)}
    AMBG.ts-=dt;if(AMBG.ts<=0){AMBG.ts=rnd(6,15);const n=1+Math.floor(Math.random()*3);   // la stufa che si raffredda: tic metallici a destra
      for(let i=0;i<n;i++)setTimeout(()=>{A.nburst(rnd(1700,2600),8,.022,.04,'bandpass',.3,.25);A.tone(rnd(1200,1700),.05,'sine',.012,rnd(900,1200),.3,.3)},i*rnd(110,260))}
    AMBG.tl-=dt;if(AMBG.tl<=0){AMBG.tl=rnd(18,34);A.nburst(rnd(220,320),1.2,2.2,.012,'lowpass',rnd(.2,.5),.5)}   // soffio d'aria nel camino
    AMBG.tp-=dt;if(AMBG.tp<=0){AMBG.tp=rnd(25,50);const p0=rnd(-.9,.9);for(let i=0;i<3;i++)setTimeout(()=>A.nburst(rnd(900,1400),1.5,.18,.012,'bandpass',p0+i*.1,.3),i*rnd(180,360))}   // passi leggeri sul tetto, uno scoiattolo
  }else if(!(C2.ritorno||C2.finale||C2.corsaFinale)){   // (19 nov) dalla corsa sul ponte in poi niente "folate tra gli abeti" e fruscio di foglie: non c'entrano con il ponte di pietra
    AMBG.tg-=dt;if(AMBG.tg<=0){AMBG.tg=rnd(7,15);const p0=rnd(-1,1);A.nburst(rnd(700,1200),.7,rnd(1.4,2.4),.02,'bandpass',p0,.5);setTimeout(()=>A.nburst(rnd(2600,4200),.9,rnd(1,1.8),.012,'bandpass',-p0,.5),rnd(100,400))}   // folate tra gli abeti, da un lato all'altro
    AMBG.tl-=dt;if(AMBG.tl<=0){AMBG.tl=rnd(10,22);for(let i=0;i<4;i++)setTimeout(()=>A.nburst(rnd(2500,4500),2,.06,.012,'bandpass',rnd(-.9,.9),.4),i*rnd(60,220))}   // foglie che frusciano
  }}
const SAL={t0:1e9,seduto:1,posa:'seat_nb_sleep',posa2:null,mix:0};   // figura seduta disegnata a mano finche' Nick non si alza

registraScena({
  id:'capitolo2',inventario:true,sfondo:'img/scene/giorno-baita-salotto.png',
  giocatore:'protagonista-interno',nomeGiocatore:'NICK',
  partenza:{x:186,y:110,dir:'W'},
  area:[[6,97],[234,97],[238,118],[2,118]],
  ostacoli:[[[58,89],[104,89],[104,100],[58,100]],[[124,87],[160,87],[160,99],[124,99]],[[188,92],[238,92],[238,106],[188,106]]],
  rif:[110,SC],   // (15 nov) prospettiva: a y=110 Nick ha scala 2,05 (come da seduto); orizzonte = occhi di un uomo in piedi (PROSP)
  superficie:'legno',superfici:[{poly:[[150,108],[190,104],[238,108],[238,118],[150,118]],tipo:'tappeto'}],
  ambiente:{stanza:0,vento:.4,foglie:.5,aria:1,pioggia:0,fuoco:0},   // (15 nov) niente ronzio a 50 Hz: aria nei tronchi + uccelli, scricchiolii e tic della stufa (ambienteGiorno)
  aggiorna(s,dt){ambienteGiorno(dt,true)},
  suggerimento:'',senzaEtichette:true,
  oggetti:[{baseY:100,disegna(gg){for(const [n,x] of [['ciotola_acqua',73],['ciotola_cibo',86]]){const i=cuImg(n);if(i.complete&&i.naturalWidth)gg.drawImage(i,x,93,9,4.5)}}}],   // (14 dic) le ciotole di Mia: tornano nel finale
  sotto(gg){   // impermeabile e cappello sulla sedia, come la sera prima
    for(const [im,x,y] of [[IMG_COAT,COAT.x,COAT.y],[IMG_HAT,COAT.hx,COAT.hy]])if(im.complete&&im.naturalWidth)gg.drawImage(im,x,y,im.naturalWidth/RS,im.naturalHeight/RS)},
  sopra(gg,s){
    if(SAL.seduto>0){
      frameNick(gg,SAL.posa,SEAT_X,SEAT_Y,true,SAL.seduto*(1-SAL.mix));
      if(SAL.posa2)frameNick(gg,SAL.posa2,SEAT_X,SEAT_Y,true,SAL.seduto*SAL.mix)}
    },   // (14 nov) niente schiarita dal nero: al risveglio e' subito giorno pieno
  entra(s){   // (12 nov, seconda versione) niente bagno: si sveglia seduto sul divano, ripensa al sogno, si alza e si va fuori
    const p=s.giocatore;
    if(A.S&&A.refreshInv){A.S.inv=['book'];A.S.bookOpen=true;A.refreshInv()}   // il libro e' nell'inventario
    p.visibile=false;p.x=SEAT_X-6;p.y=SEAT_Y-1;p.dir='W';SAL.seduto=1;SAL.posa='seat_nb_sleep';SAL.posa2=null;SAL.mix=0;   // la nuvoletta parte dalla testa di Nick seduto
    SAL.t0=1e9;
    s.sequenza(async()=>{
      // (12 nov) su iPhone l'audio si sblocca solo con un tocco: se si arriva dal link diretto (?capitolo2) si aspetta il tocco
      while(!(A.AU.ctx&&A.AU.ctx.state==='running')){setHint('TOCCA PER INIZIARE',true);await pausa(.2)}
      setHint('');SAL.t0=s.t;A.sting('alba');setTimeout(()=>A.musicStart('mattino',7),6500);   // intermezzo: il mattino, poi il tema del mattino
            await pausa(3.2);
      for(const [a,b] of [['seat_nb_sleep','seat_nb_doze'],['seat_nb_doze','seat_nb_wake']]){SAL.posa=a;SAL.posa2=b;
        for(let k=0;k<=20;k++){SAL.mix=k/20;await pausa(.05)}SAL.posa=b;SAL.posa2=null;SAL.mix=0;await pausa(.6)}
      C2.sveglio=true;FIATO.suona('protagonista-interno','sospiro',1,.85);
      let kk=0;
      for(const t of ['Che sonno… Dove sono?… Ah, la baita.','Che sogno strano… Era tutto così confuso.','Cos\'erano quei posti?',
        'Quel ponte… l\'ho riconosciuto. Era il Ponte del Diavolo.','Che significato ha?','E quel simbolo? Cosa significa?',
        'E cos\'è Settimo?','E quella donna? Chi è?','Non capisco…','Devo capirlo. Mi metto in viaggio.'])
        {if(kk===3)A.sting('ponte');if(kk===5)A.sting('simbolo');if(kk===7)A.sting('donna');kk++;
        await dn(s,p,t,{frontale:false})}
      A.sting('scoperta',.7);await pausa(.4);sfx.alza();FIATO.suona('protagonista-interno','sforzo',1,.85);
      p.x=186;p.y=110;p.dir='W';p.visibile=true;
      for(let k=0;k<=12;k++){SAL.seduto=1-k/12;await pausa(.03)}
      SAL.seduto=0;C2.pensato=true;document.getElementById('bHint').style.display='none';await pausa(.8);
      s.vaiScena('c2-esterno',{x:152,y:98,dir:'S'})})}
});

/* ---------------- 3. esterno di giorno: le chiavi nella pozzanghera ---------------- */
const BG_EST=mkImg('img/scene/giorno-baita-esterno.png'),BG_EST2=mkImg('img/scene/giorno-baita-esterno-senza-ascia.png');
const IMG_ASCIA=mkImg('img/emb/ascia_r2.png');   // 18x14, dal foglio ascia-sola del 14 nov (prima 18x12 tolta dallo sfondo) (_strumenti/c2_ascia.py)
const POZ={x:166,y:107},CAR_X=6;
/* (15 nov) l'auto e' un oggetto reale (Alfa 164: alta 1,45 m, sprite 3/4 posteriore 69x30 = 20,7 px/m a quel disegno): la sua misura sullo schermo viene dai px/m del pavimento
   alla quota della base (112), con la STESSA prospettiva che scala Nick: orizzonte = occhi di un uomo in piedi */
const PR_EST={yr:107,sr:1.047},YH_EST=PROSP.orizzonte(PR_EST.yr,PR_EST.sr);   // orizzonte della scena = occhi di un uomo in piedi (PROSP)
/* (15 nov) AUTO IN PROSPETTIVA: l'Alfa 164 (4,55 x 1,83 x 1,43 m) e' una scatola in 3D proiettata con la stessa camera che scala Nick; lo sprite (3/4 posteriore, disegnato a 21,4 gradi dall'asse)
   e' scalato sulla scatola proiettata, e l'angolo dell'asse e' scelto perche' da quel punto si veda proprio sotto 21,4 gradi. Punti di fuga: asse dell'auto e perpendicolare (griglia con ?griglia). */
const IMG_AUTO34=mkImg('img/emb/auto164_34retro_hd.png');   // (18 nov) versione ad alta risoluzione (420 px), come gli sfondi a 480x240
const AUTO={xs:40,ys:107.3,sc:null};   // centro dell'impronta a terra, in px di schermo
function disegnaAscia(gg,hx,hy,ang,flip){   // l'ascia e' presa per il fondo del manico (in alto a destra nello sprite: 17,1)
  if(!(IMG_ASCIA.complete&&IMG_ASCIA.naturalWidth))return;
  gg.save();gg.translate(hx,hy);if(flip)gg.scale(-1,1);gg.rotate(ang);gg.drawImage(IMG_ASCIA,-17,-1);gg.restore()}
function stella(gg,x,y,k){   // luccichio: croce di luce che pulsa
  if(k<=0)return;const L=Math.round(1+k*3);gg.globalAlpha=Math.min(1,.35+k);
  R(x-L,y,L*2+1,1,'#fff6d0');R(x,y-L,1,L*2+1,'#fff6d0');R(x,y,1,1,'#ffffff');gg.globalAlpha=1}

/* ---------------- (16 nov) la gatta Mia: compare da destra, cammina tranquilla, si ferma al centro, si gira verso di noi, miagola, riprende e sparisce a sinistra ---------------- */
const MIA={fatto:false};
function vaiLibero(m,x,y){return new Promise(r=>{m.path=[[x,y]];m.arrivo=null;const iv=setInterval(()=>{if(!m.path.length){clearInterval(iv);r()}},60)})}
/* (17 nov) quando Mia miagola Nick si toglie il cappello e si gratta la testa (pose cap_1..5 dall'atlante) */
function gagCappello(s,muto){const p=s.giocatore;if(!p||!p.has||!p.has('cap_1'))return;
  p.fermaCamminata&&p.fermaCamminata(false);p.dir='S';p.axe=false;p.state='act';
  p.seq=[['cap_1',.55],['cap_2',.5],['cap_3',.42],['cap_4',.42],['cap_3',.42],['cap_2',.42],['cap_4',.42],['cap_5',.7],['#',0]];p.si=0;p.st=0;
  if(muto)return;   // con Mia Nick non emette versi: si sente solo il miagolio
  FIATO.suona('protagonista-esterno','sorpresa',1,1);setTimeout(()=>FIATO.suona('protagonista-esterno','dubbio',1,.9),1500)}
async function passaMia(s){
  const m=s.attori&&s.attori.mia;if(!m){MIA.fatto=true;return}
  m.x=262;m.y=116;m.dir='W';m.corsa=false;m.vel=22;m.visibile=true;
  await vaiLibero(m,122,116);                       // attraversa fino al centro
  m.dir='S';await pausa(.7);                        // si gira verso chi guarda
  try{A.motore.suonaClip('audio/versi/miao_mia_v4.mp3',1.2)}catch(e){}
  gagCappello(s,true);
  m.talking=true;const iv=setInterval(()=>{m.bocca=1+Math.floor(Math.random()*4)},120);await pausa(1.4);clearInterval(iv);m.talking=false;m.bocca=1;
  await pausa(.6);m.dir='W';
  await vaiLibero(m,-40,116);m.visibile=false;MIA.fatto=true}
const FANGO=[];   // schizzi di fango durante lo scavo

registraScena({
  id:'c2-esterno',inventario:true,
  giocatore:'protagonista-esterno',nomeGiocatore:'NICK',
  partenza:{x:152,y:98,dir:'S'},
  attori:[{nome:'mia',etichetta:'MIA',x:262,y:116,dir:'W'}],   // (16 nov) la gatta Mia attraversa la scena prima della partenza
  area:[[2,96],[238,96],[238,119],[2,119]],
  ostacoli:[[[2,99],[78,99],[78,114],[2,114]],[[204,96],[232,96],[232,101],[204,101]]],
  rif:[107,1.047],audioPassi:false,   // (15 nov) prospettiva: a y=107 Nick ha scala 1,047 (33 px) -> orizzonte y~75,8; la scala cresce scendendo, come l'auto   // (12 nov) fuori dalla baita i passi non fanno rumore
  superficie:'fango',superfici:[{poly:[[138,104],[186,104],[186,111],[138,111]],tipo:'pozzanghera'},{poly:[[78,96],[112,96],[112,101],[78,101]],tipo:'pozzanghera'}],
  ambiente:{stanza:0,vento:.5,foglie:1,aria:.35,pioggia:0,fuoco:0},
  aggiorna(s,dt){ambienteGiorno(dt,false)},
  suggerimento:'',
  disegnaSfondo(gg){const im=C2.ascia?BG_EST2:BG_EST;if(im.complete&&im.naturalWidth)gg.drawImage(im,0,0,W,H);else R(0,0,W,H,'#3a5a7a')},
  oggetti:[{baseY:112,disegna(gg){AUTO.sc=PROSP.disegnaAuto(gg,IMG_AUTO34,YH_EST,AUTO.xs,AUTO.ys,21.4)||AUTO.sc}}],
  scatolaAuto:()=>PROSP.scatola(YH_EST,AUTO.xs,AUTO.ys,21.4),
  sotto(gg,s){
    if(AUTO.sc)PROSP.ombraAuto(gg,AUTO.sc);   // ombra dell'auto (la stessa della scena di notte)
    if(!C2.chiavi&&C2.tw){const k=Math.max(0,Math.sin(s.t*2.6))**6;stella(gg,POZ.x,POZ.y,k)}},   // luccichio nel fango
  sopra(gg,s){
    const p=s.giocatore;if(!p)return;
    for(let i=FANGO.length-1;i>=0;i--){const f=FANGO[i];f.t+=1/60;f.x+=f.vx/60;f.y+=f.vy/60;f.vy+=90/60;if(f.t>.7){FANGO.splice(i,1);continue}R(Math.round(f.x),Math.round(f.y),1,1,f.c)}
    p.axe=C2.ascia>0;   // (15 nov) l'ascia e' nelle pose di Nick ('_axe'): camminata, fermo, ascia sollevata (crouch) e abbassata sul fango (reach)
    },
  senzaEtichette:true,   // (16 nov) niente scritte sugli oggetti ("la pozzanghera", "l'ascia"...)
  /* le chiavi (dopo lo scavo) stanno nell'inventario: si trascinano sull'auto */
  hintTargets:(s,id)=>id==='chiavi'&&AUTO.sc?[[Math.round(AUTO.sc.x0),Math.round(AUTO.sc.y0),Math.round(AUTO.sc.x1-AUTO.sc.x0),Math.round(AUTO.sc.y1-AUTO.sc.y0)]]:[],
  dropItem:(s,id,x,y)=>{
    const c=AUTO.sc;if(id!=='chiavi'||!c||s.occupato||!MIA.fatto||x<c.x0-3||x>c.x1+3||y<c.y0-3||y>c.y1+3){A.sfx.no();return}
    const p=s.giocatore;A.removeItem('chiavi');sfx.chiavi();
    s.sequenza(async()=>{await p.vaiA(Math.min(94,c.x1+10),110,false,'W');p.dir='W';await pausa(.35);sfx.portaApre&&sfx.portaApre();s.vaiScena('c2-auto')})},
  punti:[
    {nome:'LA POZZANGHERA',rect:[140,101,46,11],cammina:{x:156,y:110,dir:'E'},visibile:()=>C2.tw&&!C2.chiavi,usa:async(s,p)=>{
      if(!C2.ascia){A.say(C2.visto?"Come le recupero senza sporcarmi?":"Le chiavi dell'auto! Ma sono immerse nel fango. Come le recupero senza sporcarmi?");C2.visto=true}}},
    {nome:'ASCIA',rect:[204,70,32,22],cammina:{x:206,y:104,dir:'E'},visibile:()=>C2.visto&&!C2.ascia&&!C2.chiavi,usa:async(s,p)=>{   // (17 nov) l'ascia si puo' usare solo DOPO aver capito che le chiavi sono nella pozzanghera (C2.visto)
      /* (16 nov) un solo tocco: Nick va all'ascia, la prende, va alla pozzanghera e scava, senza pause ne' frasi da aspettare */
      C2.visto=true;A.say("L'ascia! È lo strumento ideale.");
      p.dir='E';p.pickUp();await pausa(.45);C2.ascia=1;sfx.raccogli();A.sting('tonfo');await pausa(.55);
      const ok=await p.vaiA(150,110,false,'E');if(!ok)return;p.dir='E';
      // smuove la terra: ascia sollevata (crouch) e abbassata sul fango (reach), con schizzi di fango
      C2.ascia=2;const N=4;p.state='act';p.seq=[];for(let i=0;i<N;i++)p.seq.push(['crouch',.32],['reach',.42]);p.seq.push(['crouch',.4],['#',0]);p.seq=p.seq.filter(a=>a[0]==='#'||p.has(a[0]));p.si=0;p.st=0;
      for(let i=0;i<N;i++){await pausa(.32+.12);sfx.passo('fango',1);A.nburst(rnd(380,560),1.0,.16,.05,'lowpass',.1,.15);FIATO.suona('protagonista-esterno','scavo',.9,1);for(let j=0;j<6;j++)FANGO.push({x:POZ.x-2+Math.random()*4,y:POZ.y,vx:(Math.random()-.3)*30,vy:-25-Math.random()*25,t:0,c:Math.random()<.5?'#4a3424':'#2e2016'});await pausa(.3)}
      C2.chiavi=true;sfx.chiavi();A.sting('scoperta');A.giveItem('chiavi');   // le chiavi finiscono nell'inventario
      await pausa(.6);C2.ascia=0;
      A.say("Le chiavi! Ora posso andare.");passaMia(s)}}],
  entra(s){
    const p=s.giocatore;FANGO.length=0;A.musicStop(4);MIA.fatto=false;if(s.attori&&s.attori.mia)s.attori.mia.visibile=false;
    s.sequenza(async()=>{
      await pausa(1.0);await p.vaiA(150,106,false,'S');p.dir='S';
      sfx.stoffa();await pausa(.5);sfx.stoffa();await pausa(.3);A.sting('scintilla');
      C2.tw=1;A.say("Le chiavi dell'auto… Non sono nelle tasche.")})}
});

/* ---------------- 4. dentro l'auto (per ora la scena si ferma qui) ---------------- */
const IMG_CAR=mkImg('img/emb/img_car_164.png'),IMG_WHEEL=mkImg('img/emb/img_wheel_164.png');
registraScena({
  id:'c2-auto',area:[[0,0],[2,0],[2,2],[0,2]],   // nessuna camminata
  disegnaSfondo(gg,s){
    // dal parabrezza: il bosco e i monti dello stesso sfondo di giorno, ingranditi
    if(BG_EST2.complete&&BG_EST2.naturalWidth)gg.drawImage(BG_EST2,0,26,120,60,0,0,W,H);else R(0,0,W,H,'#6a9ac8');
    if(IMG_CAR.complete&&IMG_CAR.naturalWidth)gg.drawImage(IMG_CAR,0,0,W,H);
    {const d=A.drive;if(d&&d.gauges){d.gauges(.9+.12*Math.sin(s.t*3.1));d.radio(s.t)}}   // (16 nov) quadro strumenti e autoradio accesi, come nella guida notturna
    if(IMG_WHEEL.complete&&IMG_WHEEL.naturalWidth){const hw=IMG_WHEEL.naturalWidth,hh=IMG_WHEEL.naturalHeight,ws=.31,dw=Math.round(hw*ws),dh=Math.round(hh*ws),cy=Math.round(hh*.47*ws);
      gg.save();gg.translate(68,97);const wx0=-Math.round(dw/2),wy0=-cy;gg.drawImage(IMG_WHEEL,wx0,wy0,dw,dh);gg.drawImage(IMG_WHEEL,0,hh-1,hw,1,wx0,wy0+dh,dw,70);gg.restore()}
    gg.globalAlpha=.10;R(0,0,W,H,'#ffe0a0');gg.globalAlpha=1},   // luce del giorno nell'abitacolo
  ambiente:{stanza:.4,vento:.05,pioggia:0,fuoco:0},
  suggerimento:'',
  entra(s){   // dentro l'auto: Nick dice «Partiamo!», parte il motore, dissolvenza al nero e si passa alle strade di montagna
    s.occupato=true;document.getElementById('bHint').style.display='none';setTimeout(()=>sfx.portaChiude(),300);filmEl().load();setTimeout(()=>sfx.chiavi(),1300);
    s.sequenza(async()=>{
      await pausa(2.2);
      const dit=A.sayP('Partiamo!');A.sting('partenza');await pausa(.9);
      for(let k=0;k<7;k++){A.tone(64+k*3,.2,'sawtooth',.05,80+k*4);await pausa(.17)}   // il motorino d'avviamento
      A.setEng&&A.setEng(.7,true);await pausa(.5);await dit;
      A.fadeTo(1,1.3,()=>{A.setScene('c2-strada');A.fadeTo(0,.9)});await pausa(2)})}
});

/* ---------------- 5. filmato della guida sulla strada alpina (14 nov) ----------------
   Non e' piu' una scena disegnata dal gioco: e' un filmato (video/guida-alpina_r6.mp4, 10 s, H.264) fatto con _strumenti/film_guida.py
   sul dipinto strada-alpi.png: l'auto percorre la strada, la camera la segue. Si sovrappone all'area di gioco con la riproduzione nativa
   del telefono (muto, inline); il motore si sente col Web Audio del gioco. Se il filmato non parte si passa subito a «CONTINUA…». */
const FILM_SRC='video/guida-alpina_r6.mp4',FILM_SRC2='video/guida-ponte_r5.mp4';   // (16 nov) secondo filmato: la strada lungo il fiume, verso il Ponte del Diavolo (stessa prospettiva e stesso moto, senza foglie)
const FILM_CURVE=[0.03, 0.09, 0.09, 0.09, 0.09, 0.09, 0.28, 0.3, 0.24, 0.36, 0.5, 0.48, 0.17, 0.3, 0.79, 1.21, 1.06, 0.34, 0.48, 1.2, 1.82, 1.96, 1.24, 0.23, 0.08, 0.86, 1.85, 0.83, 0.54, 2.08, 6.72, 23.71, 5.1, 4.03, 3.98, 3.98, 3.98, 3.98];   // quanto la strada gira, ogni 8 fotogrammi: guida il suono del motore
const FILM_CURVE2=[0.71,0.7,0.64,0.63,0.62,0.62,0.62,0.62,0.62,0.62,0.62,0.62,0.62,0.62,0.62,0.62,0.6,0.58,0.59,0.6,0.62,0.64,0.67,0.7,0.73,0.78,0.83,0.9,0.99,1.13,1.34,1.76,3.08,4.15,4.2,4.21,4.21,4.21];
const FILM={el:null,partito:false,finito:false,t0:0,i:0,curva:null};
const FILM_LISTA=[{src:FILM_SRC,curva:FILM_CURVE},{src:FILM_SRC2,curva:FILM_CURVE2}];
function filmAvvia(s,i){const v=filmEl();FILM.i=i;FILM.partito=false;FILM.finito=false;FILM.t0=performance.now();FILM.curva=FILM_LISTA[i].curva;
  v.onended=()=>filmFine(s);v.onerror=()=>filmFine(s);if(v.getAttribute('src')!==FILM_LISTA[i].src){v.src=FILM_LISTA[i].src;v.load()}
  filmPosiziona(v);v.style.display='block';try{v.currentTime=0}catch(e){}const p=v.play();if(p&&p.catch)p.catch(()=>filmFine(s))}
function filmEl(){
  if(FILM.el)return FILM.el;
  const v=document.createElement('video');v.src=FILM_SRC;v.muted=true;v.defaultMuted=true;v.playsInline=true;v.preload='auto';v.controls=false;
  v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');v.setAttribute('muted','');v.setAttribute('disablepictureinpicture','');
  v.style.cssText='position:absolute;display:none;z-index:4;background:#000;pointer-events:none;image-rendering:pixelated;object-fit:fill';
  A.wrap.appendChild(v);FILM.el=v;return v}
function filmPosiziona(v){   // lo stesso rettangolo in cui il gioco disegna la scena (240x120 logici)
  const r=A.cv.getBoundingClientRect(),w=A.wrap.getBoundingClientRect(),vw=A.view(),k=vw.k;
  v.style.left=(r.left-w.left+(r.width-vw.DW*k)/2+vw.OX*k)+'px';v.style.top=(r.top-w.top+(r.height-H*k)/2)+'px';v.style.width=(W*k)+'px';v.style.height=(H*k)+'px'}
function filmFine(s){if(FILM.finito)return;FILM.finito=true;if(FILM.i<FILM_LISTA.length-1){FILM.finito=false;filmAvvia(s,FILM.i+1);return}   // (16 nov) a fine del primo filmato parte il secondo, senza tocchi
  A.setEng&&A.setEng(0,false);A.musicStop(3);if(FILM.el)FILM.el.style.display='none';s.vaiScena('c2-ponte',{x:200,y:108,dir:'W'})}   // (17 nov) dopo i filmati: Nick e' fuori, al Ponte del Diavolo
registraScena({
  id:'c2-strada',canSkip:()=>!FILM.finito,skip:s=>{try{FILM.el&&FILM.el.pause()}catch(e){}FILM.i=FILM_LISTA.length-1;FILM.finito=false;filmFine(s)},area:[[0,0],[2,0],[2,2],[0,2]],suggerimento:'',
  ambiente:{stanza:0,vento:.3,pioggia:0,fuoco:0},
  disegnaSfondo(gg){R(0,0,W,H,'#000')},
  entra(s){
    A.say('');s.occupato=true;document.getElementById('bHint').style.display='none';filmAvvia(s,0);
    A.setEng&&A.setEng(.7,true);A.musicStart('viaggio',3)},   // (16 nov) musica di viaggio autunnale, anni '80, sotto il filmato
  aggiorna(s,dt){
    const v=FILM.el;if(!v||FILM.finito)return;filmPosiziona(v);
    if(v.currentTime>.05)FILM.partito=true;
    if(!FILM.partito&&performance.now()-FILM.t0>6000)return filmFine(s);   // non e' partito: si va avanti
    if(v.ended||(v.duration>0&&v.currentTime>=v.duration-.04))return filmFine(s);
    const cv_=FILM.curva||FILM_CURVE,c=cv_[Math.min(cv_.length-1,Math.floor(v.currentTime*30/8))]||0;
    A.engHz&&A.engHz(36+22*Math.min(1,c)+1.5*Math.sin(s.t*2.2))}   // (16 nov) il rombo segue la curva e non si ferma mai
});

/* ---------------- (17 nov) Ponte del Diavolo (var3): Nick e' fuori; a sinistra dei segnali, sulla strada, il furgone dei panini con Doc dentro ----------------
   Prospettiva: l'orizzonte si ricava dai segnali (palo con base y=95, cartello in alto y=40: ~3,2 m) -> orizzonte y=68; Nick a y=95 ha scala 0,907 (30 px).
   Il furgone (sprite 348x223 = 5 m di lunghezza, disegnato a 94 px con un uomo di 33 px) con la base a y=112 ha 27,5 px/m -> scala 1,46 = 137x88 px.
   Doc (atlante: figura alta 128 px) e' dietro il bancone dello sportello: 1,75 m a 27,5 px/m = 48 px; si vede dal petto in su (il bancone lo copre). */
const PONTE={furg:mkImg('img/emb/furgone_panini_hd.png'),YR:95,SR:.907,BASE:108,RUOTE:114,giu:0,df:-1,nf:-1,muto:false,docF:mkImg('img/emb/doc_fusibile_r1.png'),nickF:mkImg('img/emb/nick_fusibile_r1.png'),docA:mkImg('img/emb/doc_attrezzo_r1.png'),nickA:mkImg('img/emb/nick_attrezzo_r1.png'),radio:null,verso:0,tv:4};
PONTE.docF0=PONTE.docF;PONTE.nickF0=PONTE.nickF;window.__PONTE=PONTE;
function linea(gg,x0,y0,x1,y1,w,c){gg.strokeStyle=c;gg.lineWidth=w;gg.lineCap='square';gg.beginPath();gg.moveTo(Math.round(x0),Math.round(y0));gg.lineTo(Math.round(x1),Math.round(y1));gg.stroke()}
function disegnaFurgone(gg,s){
  const im=PONTE.furg;if(!(im.complete&&im.naturalWidth))return;
  const yh=PROSP.orizzonte(PONTE.YR,PONTE.SR),ppm=(PONTE.BASE-yh)/PROSP.HC,k=ppm*5/348,w=348*k,h=223*k,x0=0,y0=PONTE.RUOTE-212*k;
  gg.drawImage(im,x0,y0,w,h);
  const doc=A.CHARS['doc-ritorno-al-futuro'];if(!doc||!doc.ready||!doc.img.naturalWidth)return;
  const t=s.t,talk=PONTE.verso>0||!!(s.attori['doc-ritorno-al-futuro']&&s.attori['doc-ritorno-al-futuro'].talking),n=talk?'talk_S_'+(1+Math.floor(t*6)%4):'idle_S_'+(1+Math.floor(t*1.2)%4),fr=doc.fr[n]||doc.fr.front;if(!fr)return;
  const ds=ppm*1.75/128,dw=doc.w*ds,dh=doc.h*ds,cx=x0+235*k,top=y0+68*k,fy=top-2*ds+PONTE.giu*42;   // giu: 0 in piedi, 1 inginocchiato dietro il bancone
  if(PONTE.giu>=1)return;   // la testa (riga 2 del fotogramma) sta sotto la tenda
  gg.save();gg.beginPath();gg.rect(x0+190*k,y0+60*k,112*k,(138-60)*k);gg.clip();
  gg.imageSmoothingEnabled=false;
  if(PONTE.df>=0&&PONTE.docF.complete&&PONTE.docF.naturalWidth){const q=PONTE.df===1&&talk?2:PONTE.df;gg.drawImage(PONTE.docF,q*125,0,125,131,cx-69*ds,fy,125*ds,131*ds)}   // pose nuove: 0 fusibile al petto, 1 braccio teso, 2 braccio teso che parla
  else gg.drawImage(doc.img,fr.x,fr.y,doc.w,doc.h,cx-doc.ax*ds,fy,dw,dh);gg.restore()}
/* (18 nov) RUMORI DA OFFICINA / FERRAMENTA dietro il bancone, SENZA note musicali: tutto rumore filtrato, niente toni puliti.
   - colpo di martello su metallo: scoppio di rumore + risonanze strettissime (banda stretta, Q alto) che decadono in fretta = "clang" sordo e secco, piu' un tonfo grave
   - trapano: raffica rauca (rumore + onda quadra bassa modulata a scatti), come un trapano a percussione che morde
   - smerigliatrice: rumore largo e acuto con scintille; cricchetto: serie di scatti; lamiere e utensili che cadono
   forte=true: il primo, fragoroso. */
function rumoriAttrezzi(dur,forte){
  const T=A.tone,N=A.nburst,R_=Math.random,vf=forte?1.9:.5;   // (18 nov) forte = fragore caotico da officina
  const clang=(pan,v)=>{N(2500+R_()*2500,.6,.03,.8*v*vf,'highpass',pan,.2);for(const f of [680+R_()*400,1450+R_()*600,2900+R_()*900])N(f,22,.12+R_()*.1,.5*v*vf,'bandpass',pan,.25);T(70,.12,'sine',.35*v*vf,38,pan,.1)};
  const maglio=(pan)=>{clang(pan,1);if(forte)setTimeout(()=>clang(-pan,.5),70)};
  const trapano=(pan)=>{for(let i=0;i<10;i++)setTimeout(()=>{T(150+R_()*20,.07,'square',.1*vf,170,pan,.1);N(1800+R_()*900,1.2,.07,.28*vf,'bandpass',pan,.1)},i*70)};
  const smeriglio=(pan)=>{N(4200,.5,1.2,.3*vf,'bandpass',pan,.2);N(9000,.5,1.1,.14*vf,'highpass',pan,.2);for(let i=0;i<12;i++)setTimeout(()=>N(6000+R_()*4000,3,.02,.3*vf,'highpass',pan,.1),i*95)};
  const cricchetto=(pan)=>{for(let i=0;i<8;i++)setTimeout(()=>{N(3000+R_()*600,6,.015,.4*vf,'bandpass',pan,.05);N(900,4,.02,.25*vf,'bandpass',pan,.05)},i*60)};
  const lamiera=(pan)=>{N(1100,.7,.35,.35*vf,'bandpass',pan,.35);for(let i=0;i<7;i++)setTimeout(()=>N(1200+R_()*3000,12,.06,.4*vf,'bandpass',pan,.3),i*60+R_()*30)};
  const cadutaUtensile=(pan)=>{clang(pan,.6);setTimeout(()=>clang(pan,.35),130);setTimeout(()=>clang(pan,.2),250)};
  const fondo=()=>{for(let k=0;k<Math.ceil(dur/.45);k++)setTimeout(()=>{N(110+R_()*30,.7,.6,.22*vf,'lowpass',0,.1)},k*450)};fondo();   // brontolio di fondo dell'officina
  const corsia=(t0,r0)=>{let t=t0,ritmo=r0;
  while(t<dur){const r=R_(),pan=(R_()*2-1)*.35;
    if(r<.42){const n=forte?3+Math.floor(R_()*4):2+Math.floor(R_()*2);for(let q=0;q<n;q++)setTimeout(()=>maglio(pan),(t+q*ritmo*.6)*1000);t+=n*ritmo*.6+.2}
    else if(r<.6){setTimeout(()=>trapano(pan),t*1000);t+=.85}
    else if(r<.72){setTimeout(()=>smeriglio(pan),t*1000);t+=1.2}
    else if(r<.82){setTimeout(()=>cricchetto(pan),t*1000);t+=.6}
    else if(r<.92){setTimeout(()=>cadutaUtensile(pan),t*1000);t+=.6}
    else{setTimeout(()=>lamiera(pan),t*1000);t+=.6}
    ritmo=Math.max(.2,ritmo*.97)}};
  corsia(.1,forte?.32:.6);if(forte){corsia(.25,.27);corsia(.4,.37);setTimeout(()=>{for(let i=0;i<5;i++)setTimeout(()=>cadutaUtensile((R_()*2-1)*.5),i*220)},dur*500)}}
/* Nick di spalle che prende il fusibile (pose nuove nick_fusibile_r1: 0 fermo, 1 mano aperta, 2 con il fusibile): disegnato al posto dello sprite normale, stessa scala e stessi piedi */
function disegnaNickFusibile(gg,s){const p=s.giocatore,im=PONTE.nickF;if(!p||PONTE.nf<0||!(im.complete&&im.naturalWidth))return;
  const sc=p.scala()/RS,dw=124*sc,dh=130*sc;ell(p.x,p.y,dw*.2,Math.max(1,dh*.035),'#000',.38);
  gg.save();gg.imageSmoothingEnabled=false;gg.drawImage(im,PONTE.nf*124,0,124,130,Math.round((p.x-65*sc)*RS)/RS,Math.round((p.y-dh)*RS)/RS,dw,dh);gg.restore()}
async function giuDoc(a,b,dur){const n=Math.max(1,Math.round(dur/.04));for(let i=0;i<=n;i++){PONTE.giu=a+(b-a)*(i/n);await pausa(.04)}}
async function scenaPanino(s){
  const p=s.giocatore,d=s.attori['doc-ritorno-al-futuro'];PONTE.muto=true;
  await pausa(.6);await p.vaiA(54,118,false,'S');p.dir='S';await pausa(.7);
  if(!/[?&]consegna/.test(location.search)){   // link diretto ?c2-ponte&consegna: parte dalla consegna del fusibile
  await s.dici(p,'Ho fatto tutti quei chilometri per niente… Ma cosa mi è passato per la testa?',{});     // guarda verso il giocatore
  await pausa(.4);p.dir='N';await pausa(.6);
  await s.dici(p,'Ho anche una fame da lupi. Mi mangerò un panino.',{frontale:false});
  await pausa(.5);await s.dici(p,'Un hamburger triplo con formaggio e cetriolini, per favore.',{frontale:false});
  await s.dici(d,'Subito!',{});
  await giuDoc(0,1,.7);                              // si inginocchia dietro il bancone e sparisce
  rumoriAttrezzi(10,true);await pausa(2.2);
  p.dir='S';gagCappello(s);await pausa(5.2);          // Nick guarda il giocatore e si toglie il cappello, come con la gatta
  p.dir='N';await pausa(2.8);
  await giuDoc(1,0,.6);
  await s.dici(d,'Niente da fare, non arriva gas alla piastra. Il flusso canalizzatore sta facendo di nuovo le bizze.',{});
  await s.dici(p,'Flusso canalizzatore? Ma di che parli? Io voglio il mio panino!',{frontale:false});
  await s.dici(d,'È un macchinario di mia invenzione, serve a far arrivare il gas dall\'altra parte del ponte senza bisogno di tubi!',{});
  await s.dici(p,'Non facevi prima a parcheggiare il furgone dall\'altra parte del ponte?',{frontale:false});
  await s.dici(d,'Grande Giove! È un\'idea geniale! Ma così non avrei potuto testare il mio macchinario!',{});
  await s.dici(p,'Vabbè, io ho fame, che si fa?',{frontale:false});
  await s.dici(d,'Io non posso lasciare il furgone incustodito. Fammi un favore: vai dall\'altra parte del ponte, scendi le scale e…',{});
  await giuDoc(0,1,.5);rumoriAttrezzi(1.3,false);await pausa(1.4);await giuDoc(1,0,.5);   // sparisce un attimo (rovista) e ricompare con un fusibile in mano
  }
  else await giuDoc(0,1,.1),await giuDoc(1,0,.4);
  PONTE.df=0;await pausa(.5);PONTE.df=1;await pausa(.45);   // Doc tende il braccio con il fusibile in mano
  await s.dici(d,'Cambia questo fusibile al flusso canalizzatore, tutto riprenderà a funzionare come prima.',{});
  p.visibile=false;PONTE.nf=0;await pausa(.3);PONTE.nf=1;await pausa(.5);   // poi Nick, sempre di spalle, tende il braccio...
  PONTE.nf=2;PONTE.df=-1;await pausa(.9);                                      // ...e prende il fusibile in mano (Doc ritira il braccio)
  PONTE.nf=0;await pausa(.6);PONTE.nf=-1;p.visibile=true;p.dir='N';await pausa(.3);
  A.sting('scoperta',.7);A.giveItem('fusibile');C2.fusibile=true;PONTE.muto=false;PONTE.tv=4;
  await pausa(1.6);s.vaiScena('c2-ponte-film',{x:188,y:116,dir:'N'})}   // si avvia verso il ponte: filmato
/* (18 nov) I DUE BLUES BROTHERS davanti al furgone mangiano (solo nel finale, quando Nick ritorna dal ponte): l'ALTO un hot dog, il BASSO un toast.
   Strisce 8 pose (ChatGPT gventroni, _strumenti/bb_mangia.py): 0 panino in basso, 1 sale, 2 vicino alla bocca, 3 morso, 4 bocca piena, 5-6 mastica (guance gonfie), 7 ridiscende. Piedi sul fondo della cella. */
const BB={alto:{img:mkImg('img/emb/bb_alto_mangia_r1.png'),H:1.85,x:112,f:0},basso:{img:mkImg('img/emb/bb_basso_mangia_r1.png'),H:1.68,x:140,f:1.7}};
const BB_DUR=[1.0,.3,.3,.5,.55,.5,.5,.45],BB_TOT=BB_DUR.reduce((a,b)=>a+b,0);
function disegnaBB(gg,s){if(!C2.corsaFinale)return;const yh=PROSP.orizzonte(PONTE.YR,PONTE.SR),y=117,ppm=(y-yh)/PROSP.HC;
  for(const k of ['alto','basso']){const b=BB[k],im=b.img;if(!(im.complete&&im.naturalWidth))continue;
    if(k==='alto'&&(BBS.dbav||BBS.bigl>=0)){disegnaDanPair(gg,s,ppm);continue}   // (19 nov) Dan: Nick lo afferra / scrive il biglietto (coppia Nick+Dan)
    let t=(s.t+b.f)%BB_TOT,i=0;while(i<7&&t>=BB_DUR[i]){t-=BB_DUR[i];i++}
    const cw=im.naturalWidth/8,ch=im.naturalHeight,hh=b.H*ppm,dw=hh*cw/ch;ell(b.x,y+.4,dw*.4,1.5,'#000',.32);
    gg.save();gg.imageSmoothingEnabled=true;gg.imageSmoothingQuality='high';
    if(k==='basso'&&C2.bav){const g=bavGeom(ppm),j=Math.sin(s.t*38)*.5;ell(g.x0+g.dw*.5,y+.4,g.dw*.45,1.6,'#000',.32);   // Nick afferra John per il bavero (immagine speculare: Nick a destra)
      gg.imageSmoothingEnabled=false;gg.translate(g.x0+j,y-g.hh);gg.scale(-1,1);gg.drawImage(BAV,-g.dw,0,g.dw,g.hh)}
    else gg.drawImage(im,Math.floor(i)*cw,0,cw,ch,b.x-dw/2,y-hh,dw,hh);gg.restore()}}
/* (18 nov) SCONTRO: Nick afferra John per il bavero (ChatGPT gventroni, _strumenti/bb_bavero.py). Immagine originale: Nick a sinistra, John a destra; qui e' speculare (Nick a destra) perche' Nick arriva da destra */
const BAV=mkImg('img/emb/nick_john_bavero_r2.png');
function bavGeom(ppm){const hh=1.86*ppm,dw=hh*103/138,x0=BB.basso.x-dw*.22;return{hh,dw,x0,nx:x0+dw*.73}}
/* NOMI (correzione di Graziano, 19 nov): il basso e grasso e' JAKE (chiave interna 'john'), l'alto e' ELWOOD (chiave interna 'dan') */
const DAN={nome:'dan',etichetta:'ELWOOD',talking:false,bocca:1},JOHN={nome:'john',etichetta:'JAKE',talking:false,bocca:1};
/* (19 nov) RADIO DEL FURGONE: il brano di Graziano con effetto autoradio. Web Audio; se dopo 3 s non risulta caricato (decodifica fallita) si ripiega sul normale elemento audio. Si riavvia anche all'inizio della scena dei Blues Brothers se non sta suonando. */
function radioAvvia(){radioFerma();try{PONTE.radio=A.motore.suonaClip('audio/musica/rawhide_radio.mp3',.06)}catch(e){}
  setTimeout(()=>{const r=PONTE.radio;if(r&&!r.paused&&!(r.duration>0)&&!PONTE.radioEl){try{const au=new Audio('audio/musica/rawhide_radio.mp3');au.volume=.06;au.play().catch(()=>{});PONTE.radioEl=au}catch(e){}}},3000)}
function radioFerma(){try{if(PONTE.radio)PONTE.radio.pause()}catch(e){}PONTE.radio=null;try{if(PONTE.radioEl)PONTE.radioEl.pause()}catch(e){}PONTE.radioEl=null}
/* (20 nov) NOTE E LINEE DALLA RADIO: dal finestrino del furgone escono piccole note musicali vibranti e brevi linee dinamiche (onde) per far capire che la musica viene da la'. Tutto in funzione del tempo della scena (nessuno stato). */
const RADIO_FX={x:21,y:50};   // posizione del finestrino (punto di uscita), in px logici
function nota8(gg,x,y,c){const q=v=>Math.round(v*4)/4;gg.fillStyle=c;gg.fillRect(q(x),q(y+3),2,1.5);gg.fillRect(q(x+.5),q(y+2.5),1.5,1);gg.fillRect(q(x+1.5),q(y-2),.75,5);gg.fillRect(q(x+2.25),q(y-2),1.5,.75);gg.fillRect(q(x+3),q(y-1.25),.75,1.25)}
function radioFx(gg,s){if(!PONTE.radio&&!PONTE.radioEl)return;const t=s.t,P=.55,n0=Math.floor(t/P);
  gg.save();
  for(let n=n0;n>n0-6;n--){const age=t-n*P,L=2.6;if(age<0||age>L)continue;const h1=hash(n*3.1),h2=hash(n*7.7+1),u=age/L,
      x=RADIO_FX.x+(h1-.35)*6*age+Math.sin(age*13+n)*.6,y=RADIO_FX.y-age*(7+h2*4)+Math.sin(age*9+n*2)*.5,a=Math.min(1,age*4)*Math.pow(1-u,.8)*.9;
    gg.globalAlpha=a;nota8(gg,x,y,h2>.5?'#fff3c4':'#bfe7ff')}
  const m0=Math.floor(t/.8);   // linee dinamiche: tre archetti che si allargano dal finestrino, a ritmo
  for(let m=m0;m>m0-2;m--){const age=t-m*.8;if(age<0||age>1.1)continue;const u=age/1.1;
    for(let k=0;k<3;k++){const r=2.5+k*2.6+age*7,a=(1-u)*(1-k*.2);gg.globalAlpha=Math.max(0,a);gg.strokeStyle='#fff3c4';gg.lineWidth=.9;
      gg.beginPath();gg.arc(RADIO_FX.x,RADIO_FX.y,r,-2.55,-0.9+((k+m)%2)*.0);gg.stroke()}}
  gg.restore()}
async function scenaBB(s,p){const yh=PROSP.orizzonte(PONTE.YR,PONTE.SR),ppm=(117-yh)/PROSP.HC,g=bavGeom(ppm),F={frontale:false},Z={frontale:false,animale:true};   // Z = solo scritto (nessun borbottio): i Blues Brothers dicono a voce SOLO "Ehiiii"
  BB.basso.x=140;BBS.dbav=false;BBS.bigl=-1;if(!PONTE.radio||PONTE.radio.ended)radioAvvia();
  await s.dici(DAN,'Siamo in missione per conto di Dio, mi aspettavo di mangiare qualcosa di meglio.',Z);await pausa(.3);
  await s.dici(JOHN,"Questo toast alle cavallette non è male in fondo! Certo non è la frittura mista di Settimo ma mi accontento!",Z);
  A.sting('scoperta',.5);await pausa(.2);
  await p.vaiA(g.nx,117,true,'W');p.corsa=false;p.visibile=false;C2.bav=true;A.sting('simbolo',.5);   // Nick scatta e lo afferra
  await s.dici(p,"Settimo?! Cos'è Settimo?? Chi è? Rispondi!",F);
  C2.bav=false;p.x=g.nx;p.y=117;p.dir='W';p.visibile=true;await pausa(.4);   // lo rilascia
  await s.dici(JOHN,'Ehiiii…',{clip:'audio/versi/john_ehi_r3.mp3',frontale:false});
  await s.dici(JOHN,'amico, calma, che ti prende? Non ti agitare, ti fa male sai?',F);
  await s.dici(JOHN,"Chi è Settimo dici? Mio fratello qui ci ha lavorato l'anno scorso come lavapiatti.",F);
  await s.dici(JOHN,'In realtà non lavava nulla e i piatti li svuotava, ma sono dettagli.',F);
  await s.dici(p,'Dove si trova?! Che posto è?',F);
  await s.dici(DAN,'Ehiiii…',{clip:'audio/versi/dan_ehi_r3.mp3',frontale:false});
  await s.dici(DAN,'amico, sai, ci ho fatto il lavapiatti lì! Sta giù a Firenze.',F);await scenaDan(s,p,ppm,F,Z)}

/* (19 nov) DAN: Nick lo afferra per il bavero ("A Firenze dove?"), Dan scrive l'indirizzo su un bloc notes e gli da' il BIGLIETTO (finisce nell'inventario).
   Immagini ChatGPT gventroni (_strumenti/bb_dan.py): nick_dan_bavero_r1 (singola) e dan_biglietto_r1 (striscia di 8 coppie, Dan a sinistra, Nick a destra). */
const BBS={dbav:false,bigl:-1};window.__BBS=BBS;
const DANI={bav:mkImg('img/emb/nick_dan_bavero_r2.png'),big:mkImg('img/emb/dan_biglietto_r2.png')};
const DANM={bav:{w:103,h:137,dt:0,db:136,dc:25,nc:76.5},big:{w:119,h:139,dt:1,db:137,dc:26.5,nc:92}};   // cella, testa e piedi di Dan, centro di Dan e di Nick (px dell'immagine)
function danGeom(k,ppm){const m=DANM[k],sc=BB.alto.H*ppm/(m.db-m.dt);return{sc,m,x0:BB.alto.x-m.dc*sc,y0:117-m.db*sc,nx:BB.alto.x+(m.nc-m.dc)*sc}}
function disegnaDanPair(gg,s,ppm){const k=BBS.dbav?'bav':'big',im=DANI[k];if(!(im.complete&&im.naturalWidth))return;
  const g=danGeom(k,ppm),m=g.m,fr=BBS.dbav?0:Math.max(0,BBS.bigl),j=BBS.dbav?Math.sin(s.t*38)*.5:0;
  ell(BB.alto.x+(m.nc-m.dc)*g.sc*.5,117.4,m.w*g.sc*.4,1.6,'#000',.32);
  gg.save();gg.imageSmoothingEnabled=false;gg.drawImage(im,fr*m.w,0,m.w,m.h,g.x0+j,g.y0,m.w*g.sc,m.h*g.sc);gg.restore()}
async function scenaDan(s,p,ppm,F,Z){const gb=danGeom('bav',ppm),gs=danGeom('big',ppm),sm01=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
  await pausa(.3);
  const pr=p.vaiA(gb.nx,119,true,'W');   // Nick corre davanti a John (che si scansa a destra) fino a Dan
  for(let k=1;k<=20;k++){BB.basso.x=140+16*sm01(k/20);await pausa(.045)}
  await pr;p.corsa=false;p.visibile=false;BBS.dbav=true;A.sting('simbolo',.5);
  await s.dici(p,'A Firenze? A Firenze dove? Sii più preciso!',F);
  BBS.dbav=false;BBS.bigl=0;await pausa(.5);   // lo lascia: Dan si aggiusta la giacca
  await s.dici(DAN,'Ehiii.',{clip:'audio/versi/dan_ehi_r3.mp3',frontale:false});
  const DUR=[.7,.7,.7,.8,.9,.7,.9,1.3];   // 0 giacca, 1 mano in tasca, 2 estrae bloc notes e penna, 3-4 scrive, 5 strappa il foglio, 6 porge il biglietto, 7 Nick lo mette in tasca
  const an=(async()=>{for(let i=0;i<8;i++){BBS.bigl=i;if(i===7){A.sting('scoperta',.6);A.giveItem('biglietto')}await pausa(DUR[i])}})();
  await s.dici(DAN,"Stai calmo amico, ti scrivo l'indirizzo.",F);await an;
  BBS.bigl=-1;p.x=gs.nx;p.y=117;p.dir='W';p.visibile=true;await pausa(.6);
  await scenaDoc(s,p,F)}   // poi Doc chiama Nick: regalo dell'attrezzo; infine Nick sparisce a sinistra e parte il filmato
/* (19 nov) DOC: "Ehi, non vuoi il tuo panino?" -> "No, non c'e' tempo." -> sparisce sotto il banco e ricompare con l'ATTREZZO (torcia multiuso con cacciaviti), stesse pose e movimenti dello scambio del fusibile
   (strisce doc_attrezzo_r1 / nick_attrezzo_r1: stessa struttura di doc_fusibile_r1 / nick_fusibile_r1). L'attrezzo resta per sempre nell'inventario. La radio del furgone suona il Rawhide fino a che Nick non sparisce. */
async function scenaDoc(s,p,F){const d=s.attori['doc-ritorno-al-futuro'];PONTE.muto=true;
  await s.dici(d,"Ehi, non vuoi il tuo panino? È gratis per l'aiuto che mi hai dato!",{});
  await s.dici(p,"No, non c'è tempo.",F);
  await s.dici(d,'Va bene, allora ti devo fare un regalo perlomeno. Aspetta.',{});
  await giuDoc(0,1,.7);rumoriAttrezzi(1.6,false);await pausa(1.6);await giuDoc(1,0,.5);      // sparisce sotto il banco e ricompare con l'attrezzo in mano
  p.visibile=true;await p.vaiA(54,118,false,'N');p.dir='N';await pausa(.3);
  PONTE.docF=PONTE.docA;PONTE.nickF=PONTE.nickA;                                               // pose con l'attrezzo al posto del fusibile
  PONTE.df=0;await pausa(.5);PONTE.df=1;await pausa(.45);
  await s.dici(d,'Ecco, tieni.',{});
  p.visibile=false;PONTE.nf=0;await pausa(.3);PONTE.nf=1;await pausa(.5);
  PONTE.nf=2;PONTE.df=-1;A.sting('scoperta',.7);A.giveItem('attrezzo');await pausa(.9);
  PONTE.nf=0;await pausa(.6);PONTE.nf=-1;p.visibile=true;p.dir='N';await pausa(.3);
  await s.dici(p,"Ehm… che cos'è?",F);
  await s.dici(d,"Come che cos'è? È l'attrezzo!",{});
  await s.dici(p,'Ok, ok, grazie! Ora devo andare! Addio!',F);
  await s.dici(d,'Ci vediamo… in futuro!',{});
  await p.vaiA(236,118,true,'E');p.corsa=false;p.visibile=false;                                // Nick sparisce a DESTRA dello schermo (correzione 19 nov)
  radioFerma();
  PONTE.docF=PONTE.docF0;PONTE.nickF=PONTE.nickF0;
  s.vaiScena('c2-viaggio')}
registraScena({
  id:'c2-ponte',inventario:true,sfondo:'img/scene/ponte-diavolo-var3.png',
  giocatore:'protagonista-esterno',nomeGiocatore:'NICK',
  attori:[{nome:'doc-ritorno-al-futuro',etichetta:'DOC',x:-50,y:-50,dir:'S',visibile:false}],   // solo per caricare l'atlante: Doc e' disegnato dentro il furgone
  partenza:{x:200,y:108,dir:'W'},
  area:[[2,117],[146,117],[146,99],[238,99],[238,119],[2,119]],
  ostacoli:[],
  rif:[PONTE.YR,PONTE.SR],audioPassi:false,
  ambiente:{stanza:0,vento:.45,foglie:.4,aria:.35,pioggia:0,fuoco:0},
  aggiorna(s,dt){ambienteGiorno(dt,false);const d=s.attori['doc-ritorno-al-futuro'];if(d)d.visibile=false;
    // Doc non e' interagibile: fa solo dei versetti in sottofondo, con la sua voce
    PONTE.tn=(PONTE.tn??6)-dt;if(PONTE.tn<=0&&!C2.ponteDetto){PONTE.tn=7+Math.random()*6;FIATO.suona('protagonista-esterno',Math.random()<.5?'dubbio':'sospiro',1,.8)}
    if(PONTE.verso>0)PONTE.verso-=dt;PONTE.tv-=dt;if(PONTE.tv<=0&&!PONTE.muto){PONTE.tv=5+Math.random()*7;PONTE.verso=1.1;const t=['sforzo','sorpresa','dubbio','sospiro','sforzo'];FIATO.suona('doc-ritorno-al-futuro',t[Math.floor(Math.random()*t.length)],1,.55)}
    const p=s.giocatore;if(p&&C2.ponteDetto&&!C2.ponteVisto&&!s.occupato&&p.x<10){C2.ponteVisto=true;s.vaiScena('c2-ponte-vista',{x:226,y:112,dir:'W'})}},
  suggerimento:'',senzaEtichette:true,
  sopra(gg,s){disegnaNickFusibile(gg,s);radioFx(gg,s);if(C2.ponteDetto&&!C2.ponteVisto&&Math.floor(s.t*2.2)%2===0){   // freccia lampeggiante a sinistra: da li' si va al ponte
      const dx=Math.round(Math.sin(s.t*5)*1.5);gg.save();gg.translate(dx,0);
      for(const [c,o] of [['#05060a',1],['#ffd23a',0]]){gg.fillStyle=c;gg.beginPath();gg.moveTo(3-o,52);gg.lineTo(14,45-o);gg.lineTo(14,49);gg.lineTo(25+o,49);gg.lineTo(25+o,55);gg.lineTo(14,55);gg.lineTo(14,59+o);gg.closePath();gg.fill()}
      gg.restore()}},
  oggetti:[{baseY:PONTE.RUOTE,disegna(gg,s){disegnaFurgone(gg,s)}},{baseY:117,disegna(gg,s){disegnaBB(gg,s)}}],
  entra(s){fadeTo(0,2.5);const p=s.giocatore;
    if(/[?&]dan/.test(location.search)){C2.ritorno=true;C2.corsaFinale=true;C2.ponteVisto=true}   // (19 nov) link diretto ?c2-ponte&dan: salta alla scena dei Blues Brothers e di Dan
    if(C2.ritorno){   // (18 nov) ritorno dalle scale: Nick riattraversa il ponte e arriva davanti al furgone
      C2.ponteVisto=true;s.occupato=true;document.getElementById('bHint').style.display='none';PONTE.muto=false;
      if(C2.corsaFinale){A.musicStop&&A.musicStop(2.5);radioAvvia()}   // (19 nov) il Rawhide dall'autoradio del furgone, di sottofondo e gracchiante
      s.sequenza(async()=>{await p.vaiA(C2.corsaFinale?172:100,117,!!C2.corsaFinale,C2.corsaFinale?'W':'N');p.corsa=false;p.dir=C2.corsaFinale?'W':'N';await pausa(1.2);if(C2.corsaFinale)await scenaBB(s,p);A.setHint('CONTINUA…',true)});return}
    if(/[?&](panino|consegna)/.test(location.search)&&!C2.fusibile)C2.ponteVisto=true;   // link diretto ?c2-ponte&panino: salta alla scena del panino e del fusibile
    if(C2.ponteVisto&&!C2.fusibile){s.sequenza(()=>scenaPanino(s))}   // tornato dal ponte: la scena del panino
    else if(!C2.ponteVisto)s.sequenza(async()=>{await pausa(1.0);C2.ponteDetto=true;await dn(s,p,'Vediamo se il mio sogno aveva ragione.')})},   // subito: parla e compare la freccia
  punti:[{nome:'',rect:[0,36,56,46],cammina:{x:5,y:118,dir:'W'},visibile:()=>C2.ponteDetto&&!C2.ponteVisto,usa:async(s,p)=>{C2.ponteVisto=true;s.vaiScena('c2-ponte-vista',{x:226,y:112,dir:'W'})}}]
});


/* ---------------- (19 nov) VIAGGIO IN AUTO VERSO FIRENZE ----------------
   Dopo il biglietto di Dan Nick corre a destra e parte UN filmato (video/viaggio.mp4, sei spezzoni uniti da _strumenti/aggiorna_viaggio.py; ognuno fatto con
   _strumenti/film_auto.py, stesso motore dei filmati della guida): l'Alfa 164 esce dallo slargo sulla strada del ponte e svolta a sinistra verso il ponte,
   poi la strada E35 con FIRENZE sull'asfalto, la strada con il portale verde, il casello (stile retro), il piazzale e il casello al tramonto dove si ferma.
   Rombo del motore (Web Audio, segue velocita' e curve) e fischio delle gomme negli intervalli indicati. Poi scena c2-casello: Igor lavora nella cabina. */
const VIAGGIO=[{"t0":0.0,"v":[8.0,12.7,17.5,25.8,35.3,43.6,50.7,57.8,62.3,65.7,69.1,72.5],"c":[0.09,3.0,3.0,3.0,3.0,0.22,0.0,0.0,0.0,0.0,0.0,0.0],"sq":[[0.15000000000000002,1.2000000000000002,0.9]]},{"t0":3.0,"v":[40.0,40.9,41.9,42.8,43.8,44.7,45.7,46.6,47.6,48.5,49.5,50.4],"c":[0.0,0.0,0.0,0.78,1.06,0.28,0.99,0.56,0.0,0.0,0.0,0.0],"sq":[[0.75,1.7249999999999999,0.55]]},{"t0":6.0,"v":[40.0,40.9,41.9,42.8,43.8,44.7,45.7,46.6,47.6,48.5,49.5,50.4],"c":[0.0,0.0,0.19,1.87,0.07,1.82,1.85,0.43,1.78,0.38,0.0,0.0],"sq":[[0.675,1.4249999999999998,0.5],[1.6500000000000001,2.4749999999999996,0.55]]},{"t0":9.0,"v":[26.7,26.0,25.4,24.8,24.1,22.8,21.3,19.8,18.3,16.7,15.2,13.7],"c":[0.28,2.3,2.03,0.85,2.16,1.44,0.16,0.0,0.0,0.0,0.0,0.0],"sq":[[0.22499999999999998,1.275,0.6],[2.0250000000000004,2.8499999999999996,0.6]]},{"t0":12.0,"v":[20.0,19.5,19.1,18.6,18.1,17.6,17.2,16.7,16.2,15.7,15.3,14.8],"c":[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"sq":[[1.7999999999999998,2.7,0.45]]},{"t0":15.0,"v":[9.3,9.2,9.0,8.9,8.7,8.0,6.6,5.2,3.7,1.7,0.0,0.0],"c":[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"sq":[[1.4249999999999998,2.55,0.8]]}]; // VIAGGIO-DATI (generato da _strumenti/aggiorna_viaggio.py)
const VIAGGIO2=[{"t0":0.0,"v":[22.0,22.6,23.3,23.9,24.6,25.2,25.8,26.5,27.1,27.8],"c":[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"sq":[]},{"t0":2.5,"v":[8.7,8.5,8.4,8.2,8.1,7.9,7.6,7.0,6.5,5.9,5.3,4.8,4.2,3.7,3.1,2.6,2.1,1.5,1.1,0.7,0.3],"c":[0.57,2.71,3.0,2.62,1.55,0.64,0.14,0.9,1.66,2.38,2.74,2.43,1.68,0.83,0.36,0.08,0.0,0.0,0.0,0.0,0.0],"sq":[[3.0,4.3,0.5]]}]; // VIAGGIO2-DATI (generato da _strumenti/aggiorna_viaggio2.py)
const VIAGGIO3=[{"t0":0.0,"v":[6.0,7.4,8.8,10.3,11.7,13.1,14.5,16.0,17.4,18.8,20.2,21.6,22.5,23.2,24.0,24.7,25.4],"c":[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"sq":[]},{"t0":4.5,"v":[9.0,8.8,8.7,8.5,8.3,8.2,8.0,6.9,5.8,4.7,3.6,2.5,1.5,0.4],"c":[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],"sq":[[2.3,3.4,0.5]]}]; // VIAGGIO3-DATI (generato da _strumenti/aggiorna_viaggio3.py)
const VG={fin:false,partito:false,t0:0,sq:0};
let VGS={src:'video/viaggio.mp4',dati:VIAGGIO,next:'c2-casello'};   // quale filmato, con quali dati, e quale scena segue
function gommeSuono(dur,vol){const U=A.AU;if(!U||!U.ctx||U.muted||U.ctx.state!=='running')return;const c=U.ctx,t=c.currentTime+.01,f0=880+Math.random()*160;
  const o=c.createOscillator(),o2=c.createOscillator(),lf=c.createOscillator(),lg=c.createGain(),g=c.createGain(),f=c.createBiquadFilter();
  o.type='sawtooth';o2.type='square';
  o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f0*1.38,t+dur*.45);o.frequency.linearRampToValueAtTime(f0*1.12,t+dur);
  o2.frequency.setValueAtTime(f0*1.5,t);o2.frequency.linearRampToValueAtTime(f0*2.05,t+dur*.45);o2.frequency.linearRampToValueAtTime(f0*1.68,t+dur);
  f.type='bandpass';f.frequency.value=1750;f.Q.value=2.2;lf.frequency.value=22;lg.gain.value=.035*vol;lf.connect(lg);lg.connect(g.gain);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.075*vol,t+.14);g.gain.setValueAtTime(.075*vol,t+Math.max(.2,dur-.3));g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(f);o2.connect(f);f.connect(g);g.connect(U.master);
  if(U.buf){const n=c.createBufferSource(),nf=c.createBiquadFilter(),ng=c.createGain();n.buffer=U.buf;n.loop=true;nf.type='bandpass';nf.frequency.value=2600;nf.Q.value=.9;
    ng.gain.setValueAtTime(.0001,t);ng.gain.linearRampToValueAtTime(.05*vol,t+.12);ng.gain.setValueAtTime(.05*vol,t+Math.max(.2,dur-.3));ng.gain.exponentialRampToValueAtTime(.0001,t+dur);n.connect(nf);nf.connect(ng);ng.connect(U.master);n.start(t);n.stop(t+dur+.05)}
  for(const n of [o,o2,lf]){n.start(t);n.stop(t+dur+.05)}}
function viaggioAvvia(s,cfg){VGS=cfg||{src:'video/viaggio.mp4',dati:VIAGGIO,next:'c2-casello'};const v=filmEl();VG.fin=false;VG.off=false;VG.partito=false;VG.sq=0;VG.t0=performance.now();
  v.onended=()=>viaggioFine(s);v.onerror=()=>viaggioFine(s);if(v.getAttribute('src')!==VGS.src){v.src=VGS.src;v.load()}
  filmPosiziona(v);v.style.display='block';try{v.currentTime=0}catch(e){}const p=v.play();if(p&&p.catch)p.catch(()=>viaggioFine(s))}
function viaggioFine(s){if(VG.fin)return;VG.fin=true;A.setEng&&A.setEng(0,false);A.musicStop(3);if(FILM.el){try{FILM.el.pause()}catch(e){}FILM.el.style.display='none'}s.vaiScena(VGS.next)}
const viaggioScena=(id,cfg,musica)=>({
  id,canSkip:()=>!VG.fin,skip:s=>{viaggioFine(s)},area:[[0,0],[2,0],[2,2],[0,2]],suggerimento:'',
  ambiente:{stanza:0,vento:.3,pioggia:0,fuoco:0},
  disegnaSfondo(gg){R(0,0,W,H,'#000')},
  entra(s){A.say('');s.occupato=true;document.getElementById('bHint').style.display='none';viaggioAvvia(s,cfg());A.setEng&&A.setEng(.8,true);if(musica)A.musicStart('viaggio',3)},
  aggiorna(s,dt){const v=FILM.el;if(!v||VG.fin)return;filmPosiziona(v);
    if(v.currentTime>.05)VG.partito=true;
    if(!VG.partito&&performance.now()-VG.t0>6000)return viaggioFine(s);
    if(v.ended||(v.duration>0&&v.currentTime>=v.duration-.04))return viaggioFine(s);
    const D=VGS.dati,t=v.currentTime;let sg=D[0];for(const q of D)if(t>=q.t0)sg=q;if(!sg)return;
    const n=Math.min(sg.v.length-1,Math.max(0,Math.floor((t-sg.t0)*30/8))),vel=sg.v[n]||0,c=sg.c[n]||0;
    if(sg===D[D.length-1]&&vel<.4&&n>2){if(!VG.off){VG.off=true;A.setEng&&A.setEng(0,false);A.musicStop(1.5)}}   // l'auto e' ferma: niente piu' rumori
    else A.engHz&&A.engHz(31+.9*vel+7*Math.min(1,c)+1.4*Math.sin(s.t*2.2));
    for(const q of D)for(const x of q.sq){const t0=q.t0+x[0];if(t>=t0&&t<t0+.6&&!x.f){x.f=1;gommeSuono(x[1]-x[0],x[2])}}}
});
registraScena(viaggioScena('c2-viaggio',()=>{for(const q of VIAGGIO)for(const x of q.sq)x.f=0;return {src:'video/viaggio.mp4',dati:VIAGGIO,next:'c2-casello'}},true));
registraScena(viaggioScena('c2-viaggio2',()=>{for(const q of VIAGGIO2)for(const x of q.sq)x.f=0;return {src:'video/viaggio2.mp4',dati:VIAGGIO2,next:'c2-aiuola'}},false));   // ingresso a Firenze: cavalcavia con FIRENZE, poi il viale e l'aiuola
/* casello al tramonto: la scena finale del viaggio (sfondo = ultimo fotogramma del filmato, con l'auto ferma alla cabina); Igor lavora dietro il vetro della cabina */
registraScena({
  id:'c2-casello',inventario:true,sfondo:'img/scene/casello-tramonto-arrivo.png',
  attori:[{nome:'igor',etichetta:'IGOR',x:-50,y:-50,dir:'S',visibile:false}],   // solo per caricare l'atlante: Igor e' disegnato dietro il vetro
  area:[[0,0],[2,0],[2,2],[0,2]],suggerimento:'',senzaEtichette:true,
  ambiente:{stanza:0,vento:.2,pioggia:0,fuoco:0},
  aggiorna(s,dt){const a=s.attori.igor;if(a)a.visibile=false},
  sopra(gg,s){const ig=A.CHARS['igor'];if(!ig||!ig.ready||!ig.img.naturalWidth)return;const t=s.t,sc=IGOR_G.h/ig.h;
    // fase 0 (0-3,2 s): Igor lavora DENTRO la cabina, dietro il vetro, con l'auto ferma; fase 1: esce dal retro (da dietro l'armadietto grigio a sinistra), cammina fino alla cabina e resta in piedi, a figura intera
    if(t<IGOR_G.t1){const talk=Math.floor(t/1.6)%3===2,n=talk?'talk_S_'+(1+Math.floor(t*6)%4):'idle_S_'+(1+Math.floor(t*1.1)%4),fr=ig.fr[n]||ig.fr.front;if(!fr)return;
      gg.save();gg.beginPath();gg.rect(IGOR_G.rx,IGOR_G.ry,IGOR_G.rw,IGOR_G.rh);gg.clip();gg.imageSmoothingEnabled=false;
      gg.drawImage(ig.img,fr.x,fr.y,ig.w,ig.h,IGOR_G.x-ig.ax*sc,IGOR_G.fy-ig.h*sc,ig.w*sc,ig.h*sc);
      gg.globalAlpha=.3;gg.fillStyle='#1c3a3a';gg.fillRect(IGOR_G.rx,IGOR_G.ry,IGOR_G.rw,IGOR_G.rh);   // vetro: leggera tinta verde e riflesso
      gg.globalAlpha=.16;gg.fillStyle='#fff';gg.beginPath();gg.moveTo(IGOR_G.rx+2,IGOR_G.ry);gg.lineTo(IGOR_G.rx+5,IGOR_G.ry);gg.lineTo(IGOR_G.rx+1,IGOR_G.ry+IGOR_G.rh);gg.lineTo(IGOR_G.rx,IGOR_G.ry+IGOR_G.rh);gg.fill();gg.restore();return}
    if(t<IGOR_G.t1+.5)return;   // il vetro e' vuoto: Igor sbuca dalla FESSURA (x~203) camminando DI PROFILO; appena e' a figura intera si gira DI FRONTE e va verso l'auto; arrivato si ferma di nuovo DI PROFILO
    const u=Math.min(1,(t-IGOR_G.t1-.5)/IGOR_G.dur),ph=(t-IGOR_G.t1)*7,uA=IGOR_G.uA;let x,y,n;
    if(u<uA){const a=u/uA;x=IGOR_G.ex0+(IGOR_G.xm-IGOR_G.ex0)*a;y=IGOR_G.ey0+(IGOR_G.ym-IGOR_G.ey0)*a;n='walk'+(1+Math.floor(ph)%6)}                      // esce dalla fessura: profilo
    else if(u<1){const b=(u-uA)/(1-uA),e=b*b*(3-2*b);x=IGOR_G.xm+(IGOR_G.ex1-IGOR_G.xm)*e;y=IGOR_G.ym+(IGOR_G.ey1-IGOR_G.ym)*e;n='walk_S_'+(1+Math.floor(ph)%8)}   // a figura intera: di fronte
    else{x=IGOR_G.ex1+(IGOR_ATT.talking?Math.sin(t*34)*.35:0);y=IGOR_G.ey1+(IGOR_ATT.talking?-Math.abs(Math.sin(t*17))*.5:0);n='right'}                                                                                // fermo accanto all'auto: di profilo
    const fr=ig.fr[n]||ig.fr.front;if(!fr)return;
    const pxm=(y-62)/1.8,k=IGOR_G.alt*pxm/ig.h;   // prospettiva (orizzonte y=62, camera 1,8 m): alto 1,6 m, come l'auto accanto a lui
    ell(x,y+.4,pxm*.25,1.6,'#000',.3);
    const cl=0,cr=W;   // la fessura si "apre" man mano che esce: niente figura tagliata di colpo
    gg.save();gg.globalAlpha=Math.max(0,Math.min(1,(t-IGOR_G.t1-.5)/.6));   // compare dall'ombra della fessura con una breve dissolvenza: sempre intero, mai ritagliato
    gg.imageSmoothingEnabled=false;   // finche' e' nella fessura si vede solo cio' che passa fra i due elementi
    gg.drawImage(ig.img,fr.x,fr.y,ig.w,ig.h,x-ig.ax*k,y-ig.h*k,ig.w*k,ig.h*k);gg.restore()},
  entra(s){A.say('');s.occupato=true;fadeTo(0,.5);document.getElementById('bHint').style.display='none';setTimeout(()=>{try{sfx.portaApre&&sfx.portaApre()}catch(e){}},3150);s.sequenza(async()=>{await pausa(IGOR_G.t1+.5+IGOR_G.dur+.9);   // Igor e' arrivato accanto all'auto: il blocco al casello
      const F={frontale:false};
      await s.dici(IGOR_ATT,'Niente da fare, amico. Di qui non si passa.',F);
      await ridiIgor(IGOR_ATT,1);   // risatina isterica (voce vera, non scritta)
      await pausa(.4);await s.dici(NICK_ATT,'Perché? Che succede?',F);                                  // Nick parla da dentro l'auto
      await pausa(.3);await ridiIgor(IGOR_ATT,2);
      await pausa(1.2);s.vaiScena('c2-chiosco')})}
});
async function ridiIgor(att,n){let d=1.6;try{const c=A.motore.suonaClip('audio/versi/igor_risata_r'+n+'.mp3');if(c&&c.duration>0)d=c.duration}catch(e){}att.talking=true;await pausa(d+.15);att.talking=false}   // la risatina di Igor e' solo voce: niente testo
const IGOR_ATT={nome:'igor',etichetta:'IGOR',talking:false,bocca:1},NICK_ATT={nome:'protagonista-esterno',etichetta:'NICK',talking:false,bocca:1};   // Nick risponde da dentro l'auto (non si vede)
const IGOR_G={x:134,fy:97,h:46,rx:129,ry:46,rw:10,rh:26,t1:3.2,dur:4.0,ex0:206,xm:205.5,ex1:198,ey0:90.5,ym:93,ey1:113,cx0:199.5,cx1:205.5,r0:101,r1:109,alt:1.6,uA:.07};   // Igor nella cabina: centro, piedi, altezza (px logici) e riquadro del vetro


/* ---------------- (20 nov) CASELLO CHIOSCO: Nick e Igor uno di fronte all'altro (di profilo), davanti alla cabina e al pannello di controllo ----------------
   Igor: «Il pannello di controllo e' andato in tilt, e' tutto bloccato, la sbarra non si alza.» (borbottio). Per ora la scena si ferma qui (CONTINUA…). */
const CH={punta:false};
registraScena({
  id:'c2-chiosco',inventario:true,sfondo:'img/scene/casello-chiosco.png',
  giocatore:'protagonista-esterno',nomeGiocatore:'NICK',
  attori:[{nome:'igor',etichetta:'IGOR',x:178,y:150,dir:'W'}],
  partenza:{x:66,y:150,dir:'E'},
  area:[[10,150],[230,150],[230,149],[10,149]],ostacoli:[],
  scala:y=>3.6,rif:[112,1.7],audioPassi:false,
  ambiente:{stanza:0,vento:.15,pioggia:0,fuoco:0},
  suggerimento:'',senzaEtichette:true,
  aggiorna(s,dt){const ig=s.attori.igor;if(ig)ig.visibile=false},   // Igor e' disegnato a mano (speculare) in sopra(): il fotogramma 'left' dell'atlante guarda a destra
  sopra(gg,s){const c=A.CHARS['igor'];if(!c||!c.ready||!c.img.naturalWidth)return;const pt=CH.punta&&c.fr.point,fr=pt||c.fr.right;if(!fr)return;const a=s.attori.igor,sc=2.7/RS*(150/189)*(3.6/2.7),t=s.t,
      sh=a&&a.talking?Math.sin(t*30)*.3:0,bob=a&&a.talking?-Math.abs(Math.sin(t*15))*.6:0;
    if(pt){const q=.5+.5*Math.sin(t*7);gg.save();gg.globalAlpha=.35+.45*q;gg.strokeStyle='#ffd24a';gg.lineWidth=1.2;gg.strokeRect(126,4,84,62);gg.restore()}   // indica il pannello (a destra): il fotogramma 'point' guarda a destra, non va specchiato
    gg.save();gg.translate(178+sh,0);if(!pt)gg.scale(-1,1);gg.imageSmoothingEnabled=false;
    gg.drawImage(c.img,fr.x,fr.y,c.w,c.h,-c.ax*sc,150-c.h*sc+bob,c.w*sc,c.h*sc);gg.restore()},
  entra(s){fadeTo(0,.9);const p=s.giocatore,ig=s.attori.igor;s.occupato=true;document.getElementById('bHint').style.display='none';
    p.x=66;p.y=150;p.dir='E';p.state='idle';if(ig){ig.x=178;ig.y=150;ig.dir='W';ig.state='idle'}
    const F={frontale:false},rit=CH.ritorno||/[?&]ritorno/.test(location.search);CH.ritorno=false;CH.punta=false;
    s.sequenza(async()=>{await pausa(1.6);
      if(rit){   // ritorno dopo l'enigma
        await s.dici(ig,'Wow, bravo! Ce l\'hai fatta.',F);await ridiIgor(ig,1);
        await s.dici(ig,'L\'avrei fatto io se non fosse per…',F);
        await s.dici(p,'Per via della gobba, immagino.',F);
        await pausa(.3);await s.dici(ig,'Gobba? Quale gobba?',F);
        await pausa(.3);await s.dici(p,'Ehm… nulla nulla, posso andare ora?',F);
        await pausa(.4);await s.dici(ig,'Ceeeeerto.',F);await ridiIgor(ig,2);
        await pausa(.8);s.vaiScena('c2-partenza');return}
      await s.dici(ig,'Il pannello di controllo è andato in tilt, è tutto bloccato, la sbarra non si alza.',F);
      await pausa(.4);await s.dici(p,'Dov\'è il pannello di controllo?',F);
      await pausa(.3);CH.punta=true;await ridiIgor(ig,1);   // indica un punto del casello ridacchiando
      await pausa(.5);await s.dici(p,'Posso provare a vedere se riesco ad aggiustarlo?',F);
      await pausa(.3);CH.punta=false;await s.dici(ig,'Si può fare!',F);await ridiIgor(ig,2);await s.dici(ig,'Attento solo a non prendere la scossa!',F);
      await pausa(1.2);s.vaiScena('c2-pannello')})}
});

/* ---------------- (20 nov) PARTENZA DAL CASELLO: sfondo = piazzale del casello (come il fotogramma del viaggio). L'auto di Nick, da dietro, e' all'altezza del casello
   (piu' avanti rispetto alla fine del viaggio), riparte sgommando e va dritta verso l'orizzonte; poi dissolvenza. Orizzonte y=49.5, punto di fuga x=106. */
const IMG_AUTO_RETRO=mkImg('img/emb/auto164_retro_hd.png');
const PT={t:0,fumo:[],sg:false,fade:false,fine:false};
const ptPos=d=>({yb:78-25.5*d,x:110-3.5*d});   // d: 0 = ferma al casello, 1 = lontana verso l'orizzonte
registraScena({
  id:'c2-partenza',sfondo:'img/scene/casello-piazzale.png',area:[[0,0],[2,0],[2,2],[0,2]],suggerimento:'',senzaEtichette:true,
  ambiente:{stanza:0,vento:.2,pioggia:0,fuoco:0},
  entra(s){PT.t=0;PT.fumo=[];PT.sg=false;PT.fade=false;PT.fine=false;A.say('');s.occupato=true;document.getElementById('bHint').style.display='none';fadeTo(0,.9);A.setEng&&A.setEng(.8,true)},
  aggiorna(s,dt){PT.t+=dt;const t=PT.t;
    if(t>1.0&&!PT.sg){PT.sg=true;gommeSuono(2.4,1)}   // sgommata
    const d=t<2.1?0:Math.min(1,Math.pow((t-2.1)/2.7,2.1)),P=ptPos(d),r=(P.yb-49.5)/43.5,w=35*r;
    if(t>1.0&&t<4.6&&Math.random()<dt*70){const sp=t<2.1?1:.5+d;PT.fumo.push({x:P.x+(Math.random()<.5?-1:1)*w*.3,y:P.yb-.3,vx:(Math.random()-.5)*14*r,vy:-(2+Math.random()*5)*r,r:(.8+Math.random()*1.3)*r*sp,t:0})}
    for(const p of PT.fumo){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=dt*4.5*r}PT.fumo=PT.fumo.filter(p=>p.t<1.5);
    A.engHz&&A.engHz(31+(t<1?3*t:t<2.1?16+Math.sin(t*40)*2:19+d*34));
    if(t>4.3&&!PT.fade){PT.fade=true;PT.fine=true;s.vaiScena('c2-viaggio2')}   // dissolvenza e partenza del viaggio verso Firenze
    if(false){}},
  sopra(gg,s){if(!(IMG_AUTO_RETRO.complete&&IMG_AUTO_RETRO.naturalWidth))return;const t=PT.t,d=t<2.1?0:Math.min(1,Math.pow((t-2.1)/2.7,2.1)),P=ptPos(d),r=(P.yb-49.5)/43.5,w=35*r,h=w*IMG_AUTO_RETRO.naturalHeight/IMG_AUTO_RETRO.naturalWidth;
    const tr=(t>1.0&&t<2.1)?Math.sin(t*90)*.35*r:0;   // l'auto vibra mentre le ruote slittano
    gg.save();gg.globalAlpha=.32;gg.fillStyle='#000';gg.beginPath();gg.ellipse(P.x,P.yb+.3,w*.5,1.6*r+.4,0,0,Math.PI*2);gg.fill();gg.restore();   // ombra
    gg.save();gg.imageSmoothingEnabled=true;gg.imageSmoothingQuality='high';gg.drawImage(IMG_AUTO_RETRO,P.x-w/2+tr,P.yb-h,w,h);gg.restore();
    for(const p of PT.fumo){gg.globalAlpha=Math.max(0,.4*(1-p.t/1.5));gg.fillStyle='#d4d4da';gg.beginPath();gg.arc(p.x,p.y,p.r,0,Math.PI*2);gg.fill()}gg.globalAlpha=1}
});

/* ---------------- (25 nov) AIUOLA DEL VIALE A FIRENZE: l'auto e' ferma sul bordo verde (ultimo fotogramma di viaggio2.mp4), Nick apre lo sportello e scende,
   si volta verso di noi, prende dalla tasca interna il biglietto con l'indirizzo e lo guarda: primo piano del biglietto, macchiato di ketchup. Nessun dialogo (decide l'utente).
   Sprite: auto ferma (auto_aiuola_r1, dal film) + sportello socchiuso/aperto (auto_aiuola_porta_r1, ChatGPT), Nick che scende / mano alla tasca / biglietto (nick_aiuola_r1) + fotogrammi dell'atlante. */
const AIU={car:mkImg('img/emb/auto_aiuola_r1.png'),porta:mkImg('img/emb/auto_aiuola_porta_r1.png'),nick:mkImg('img/emb/nick_aiuola_r1.png'),
  fa:{x:104.17,y:78.33,w:75.63,h:36.46},cw:320,ch:150,NH:46.23,NC:192,NX:111.17,NY:118.79,t:0,mot:false,fine:false,porteSuoni:[false,false],rab:mkImg('img/emb/nick_rabbia_r1.png'),fase:0,t2:0,tCU:0};
const aiuSeg=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
function aiuNickAtl(gg,nome,alpha){if(alpha<=0)return;const c=A.CHARS['protagonista-esterno'];if(!c||!c.ready||!c.img.naturalWidth)return;const fr=c.fr[nome];if(!fr)return;const sc=AIU.NH/128;
  gg.save();gg.globalAlpha=alpha;gg.imageSmoothingEnabled=false;gg.drawImage(c.img,fr.x,fr.y,c.w,c.h,AIU.NX-c.ax*sc,AIU.NY-c.h*sc,c.w*sc,c.h*sc);gg.restore()}
function aiuRabbia(gg,n,alpha){if(alpha<=0||!AIU.rab.complete)return;gg.save();gg.globalAlpha=alpha;gg.drawImage(AIU.rab,n*AIU.NC,0,AIU.NC,AIU.NC,AIU.NX-AIU.NC/8,AIU.NY-(AIU.NC-2)/4,AIU.NC/4,AIU.NC/4);gg.restore()}
function aiuNickCella(gg,n,alpha){if(alpha<=0||!AIU.nick.complete)return;gg.save();gg.globalAlpha=alpha;gg.drawImage(AIU.nick,n*AIU.NC,0,AIU.NC,AIU.NC,AIU.NX-AIU.NC/8,AIU.NY-(AIU.NC-2)/4,AIU.NC/4,AIU.NC/4);gg.restore()}
registraScena({
  id:'c2-aiuola',inventario:true,sfondo:'img/scene/ingresso-firenze-viale.png',
  attori:[{nome:'protagonista-esterno',etichetta:'NICK',x:-50,y:-50,dir:'S',visibile:false}],   // solo per caricare l'atlante di Nick: e' disegnato a mano in sopra()
  area:[[0,0],[2,0],[2,2],[0,2]],suggerimento:'',senzaEtichette:true,
  ambiente:{stanza:0,vento:.2,pioggia:0,fuoco:0},
  entra(s){AIU.t=(location.search.match(/[?&]t=([0-9.]+)/)||[0,0])[1]*1;AIU.fine=false;AIU.fase=0;AIU.t2=0;AIU.porteSuoni=[false,false];A.say('');s.occupato=true;document.getElementById('bHint').style.display='none';fadeTo(0,AIU.t>0?50:.9);A.setEng&&A.setEng(.55,true);AIU.mot=true},
  aggiorna(s,dt){const a=s.attori['protagonista-esterno'];if(a)a.visibile=false;AIU.t+=dt;const t=AIU.t;
    if(AIU.mot){if(t<1.6)A.engHz&&A.engHz(31+1.2*Math.sin(t*9));else{AIU.mot=false;A.setEng&&A.setEng(0,false)}}   // motore al minimo, poi spento
    if(t>2.4&&!AIU.porteSuoni[0]){AIU.porteSuoni[0]=true;A.sfx.plic()}
    if(t>2.75&&!AIU.porteSuoni[1]){AIU.porteSuoni[1]=true;A.sfx.thud()}
    if(t>10.4&&AIU.fase===0){AIU.fase=1;AIU.tCU=0;try{window.risolviCasello&&window.risolviCasello();window.leggiBiglietto&&window.leggiBiglietto();window.__dbg.openCU('biglietto')}catch(e){}}   // primo piano del biglietto
    else if(AIU.fase===1){AIU.tCU+=dt;const D=window.__dbg;if(AIU.tCU>.8&&(!D||!D.CU||!D.CU.id)){AIU.fase=2;AIU.t2=0;try{window.FIATO&&FIATO.suona('protagonista-esterno','sforzo',1,.8)}catch(e){}}}   // chiuso il primo piano: Nick vede la macchia e si arrabbia
    else if(AIU.fase===2){AIU.t2+=dt;if(AIU.t2>5.0&&!AIU.fine){AIU.fine=true;s.vaiScena('c2-tribunale')}}},   // si guarda intorno e va al tribunale
  sopra(gg,s){const t=AIU.t,f=AIU.fa;if(!(AIU.car.complete&&AIU.car.naturalWidth))return;
    const aperto=t>=2.75?1:0,socchiuso=t>=2.4?1:0,dx=f.x+f.w-AIU.cw/4,dy=f.y+f.h-AIU.ch/4;
    gg.save();gg.imageSmoothingEnabled=false;
    if(aperto<1){gg.drawImage(AIU.car,f.x,f.y,f.w,f.h);if(socchiuso>0){gg.globalAlpha=socchiuso;gg.drawImage(AIU.porta,0,0,AIU.cw,AIU.ch,dx,dy,AIU.cw/4,AIU.ch/4);gg.globalAlpha=1}}
    if(aperto>0){gg.globalAlpha=aperto;gg.drawImage(AIU.porta,AIU.cw,0,AIU.cw,AIU.ch,dx,dy,AIU.cw/4,AIU.ch/4);gg.globalAlpha=1}
    gg.restore();
    // Nick: scende (di spalle), si alza, si volta, mano alla tasca interna, biglietto in mano
    aiuNickCella(gg,0,aiuSeg(t,3.6,3.85)*(1-aiuSeg(t,5.2,5.5)));
    aiuNickAtl(gg,'back',aiuSeg(t,5.2,5.5)*(1-aiuSeg(t,6.0,6.3)));
    aiuNickAtl(gg,'front',aiuSeg(t,6.0,6.3)*(1-aiuSeg(t,7.0,7.3)));
    aiuNickCella(gg,1,aiuSeg(t,7.0,7.3)*(1-aiuSeg(t,8.4,8.7)));
    const r=AIU.fase===2?AIU.t2:-1,rA=r>=0?aiuSeg(r,0,.25):0;
    aiuNickCella(gg,2,aiuSeg(t,8.4,8.7)*(1-rA));
    if(r>=0){aiuRabbia(gg,0,rA*(1-aiuSeg(r,1.8,2.05)));aiuRabbia(gg,1,aiuSeg(r,1.8,2.05)*(1-aiuSeg(r,3.0,3.25)));aiuRabbia(gg,2,aiuSeg(r,3.0,3.25)*(1-aiuSeg(r,4.1,4.35)));aiuNickAtl(gg,'front',aiuSeg(r,4.1,4.35))}}
});

/* ---------------- (25 nov) TRIBUNALE: Nick arriva dalla strada, sale sul marciapiede e incontra Michael Jackson che balla ----------------
   Sfondo tribunale.png (orizzonte ~81: px per metro = (y-81)/1,6). MJ e' disegnato a mano con le pose di ballo (mj_danza_r1: moonwalk, cappello, giro, inclinazione, saluto, calcio),
   specchiate quando guardano a destra perche' Nick arriva da sinistra. Nessun dialogo: decide l'utente. */
const TRI={mj:mkImg('img/emb/mj_danza_r1.png'),t:0,x:156,y:110,ord:[0,1,2,3,4,5,4,1,5,3,2,0],flip:[1,0,1,1,0,1],fase:0,k:-1,furia:0,esce:-1,voci:false,fineVoce:0,parla:false,musica:false,
  DUR:{mj_uh_v1:.385,mj_ah_v1:.5,mj_eh_v3:.408,mj_hi_v1:.5},
  MJV:{uh:'mj_uh_v1',ah:'mj_ah_v1',eh:'mj_eh_v3',hi:'mj_hi_v1'},verso:['uh','hi','ah','eh','hi','uh']};   // pose -> versetto (voce vera dall'a cappella)
/* loop musicale con Web Audio (la musica di Michael Jackson che balla: billie_jean_loop.mp3, 13 battute = 26,56 s) */
const LOOPM={src:null,g:null};
async function loopAvvia(url,vol){loopFerma();const U=A.AU;if(!U||!U.ctx)return false;let b=null;try{b=await A.motore.caricaClip(url)}catch(e){}if(!b)return false;if(U.ctx.state==='suspended')U.ctx.resume();
  const o=U.ctx.createBufferSource(),g=U.ctx.createGain();o.buffer=b;o.loop=true;g.gain.value=0;o.connect(g);g.connect(U.master);o.start();g.gain.linearRampToValueAtTime(vol,U.ctx.currentTime+1.2);LOOPM.src=o;LOOPM.g=g;return true}
function loopFerma(dur){dur=dur||1;const U=A.AU;if(LOOPM.src&&U&&U.ctx){try{LOOPM.g.gain.cancelScheduledValues(U.ctx.currentTime);LOOPM.g.gain.setValueAtTime(LOOPM.g.gain.value,U.ctx.currentTime);LOOPM.g.gain.linearRampToValueAtTime(0,U.ctx.currentTime+dur);LOOPM.src.stop(U.ctx.currentTime+dur+.05)}catch(e){}}LOOPM.src=null;LOOPM.g=null}
/* UN SOLO verso alla volta: si registra quando finisce quello in corso (durata vera del file) e non ne parte un altro prima */
function triVoce(v,n){if(TRI.t<TRI.fineVoce)return false;const nome=TRI.MJV[v],d=TRI.DUR[nome]*n+.07*(n-1);TRI.fineVoce=TRI.t+d+.2;
  const vol=.9*(TRI.esce>=0?Math.max(0,1-(TRI.t-TRI.esce)/3.2):1);if(vol<=.03)return false;   // mentre MJ esce la voce va in dissolvenza
  try{A.motore.suonaClip('audio/versi/'+nome+(n>1?'_x'+n:'')+'.mp3',vol)}catch(e){}return true}
async function triRaffica(v,n,furia){while(TRI.t<TRI.fineVoce)await pausa(.05);TRI.furia=furia;triVoce(v,n);await pausa(furia)}   // MJ interrompe Nick: versetto (ripetuto) e ballo piu' scatenato
registraScena({
  id:'c2-tribunale',inventario:true,sfondo:'img/scene/tribunale.png',
  giocatore:'protagonista-esterno',nomeGiocatore:'NICK',
  partenza:{x:18,y:116,dir:'E'},
  attori:[{nome:'michael-jackson',etichetta:'MICHAEL JACKSON',x:-50,y:-50,dir:'S',visibile:false},{nome:'graziano',etichetta:'GRAZIANO',x:-50,y:-50,dir:'E',visibile:false}],   // solo per caricare l'atlante: MJ e' disegnato a mano in sopra()
  area:[[2,112],[78,106],[90,100],[238,100],[238,118],[2,118]],ostacoli:[],
  rif:[112,1.04],audioPassi:false,
  ambiente:{stanza:0,vento:.25,pioggia:0,fuoco:0},
  suggerimento:'',senzaEtichette:true,
  aggiorna(s,dt){const m=s.attori['michael-jackson'];if(m)m.visibile=false;TRI.t+=dt;
    window.CUP=[];if(window.__ZC&&window.__ZC.k>1.02){const gz=s.attori.graziano,pl=s.giocatore;if(gz&&pl){gz.visibile=false;pl.visibile=false;
      window.CUP.push(gz.dir==='S'?cuQ('cu_graziano',gz.x,gz.y,gz.altezza()*.97):cuQ('cu_graziano_t'+parlaF(gz,TRI.t,.3),gz.x,gz.y,gz.altezza()*.97),cuQ('cu_nick_t'+parlaF(pl,TRI.t,.7),pl.x,pl.y,pl.altezza()*.97));if(gz.dir==='S'&&TRI.sorr>=0)window.CUP.push({fn:(c,OX,ox,oy,k)=>triSorriso(c,OX,ox,oy,k,gz,TRI.t-TRI.sorr)})}}   // zoom: Graziano e Nick originali, animati mentre parlano

    if(TRI.mu===0&&TRI.musica&&A.AU&&A.AU.ctx){TRI.mu=1;loopAvvia('audio/musica/billie_jean_loop.mp3',.5).then(ok=>{TRI.mu=ok?2:0})}   // la musica parte appena l'audio e' sbloccato dal primo tocco
    if(TRI.furia>0)TRI.furia=Math.max(0,TRI.furia-dt);
    TRI.fase+=dt/(TRI.furia>0?.3:.55);const k=Math.floor(TRI.fase);
    if(k!==TRI.k){TRI.k=k;if(TRI.voci&&!TRI.parla&&TRI.furia<=0&&TRI.t>=TRI.fineVoce&&Math.random()<.55){const r=Math.random();triVoce(r<.5?'uh':r<.67?'ah':r<.84?'eh':'hi',1)}}},   // versetti singoli, 'uh' la meta' delle volte   // un versetto a tempo con alcune pose del ballo
  sopra(gg,s){const im=TRI.mj;if(!(im.complete&&im.naturalWidth))return;const t=TRI.t,n=TRI.ord.length,ex=TRI.esce>=0,k=Math.max(0,TRI.k)%n,pz=ex?0:TRI.ord[k],kk=1.75*(TRI.y-81)/1.6/25;
    const x=ex?TRI.x+(t-TRI.esce)*38+Math.sin(t*5)*1.2:TRI.x+(pz===0?Math.sin(t*3)*2.5:0);if(x>300)return;   // esce a destra col moonwalk: guarda verso Nick e scivola all'indietro
    const w=200/4*kk,h=110/4*kk,ox=100/4*kk,oy=108/4*kk;
    gg.save();gg.imageSmoothingEnabled=false;gg.globalAlpha=.3;gg.fillStyle='#000';gg.beginPath();gg.ellipse(x,TRI.y+.5,7*kk,1.6,0,0,Math.PI*2);gg.fill();gg.globalAlpha=1;
    gg.translate(x,TRI.y-oy);if(TRI.flip[pz]){gg.scale(-1,1)}gg.drawImage(im,pz*200,0,200,110,-ox,0,w,h);gg.restore()},
  entra(s){TRI.t=0;TRI.sorr=-1;TRI.fase=0;TRI.k=-1;TRI.furia=0;TRI.voci=false;TRI.parla=false;TRI.musica=false;TRI.fineVoce=0;TRI.esce=-1;const p=s.giocatore;{const gz0=s.attori.graziano;if(gz0){gz0.visibile=false;gz0.x=-50;gz0.y=-50}}fadeTo(0,.9);s.occupato=true;document.getElementById('bHint').style.display='none';if(p){p.x=18;p.y=116;p.dir='E';p.state='idle'}
    for(const v of ['uh','ah','eh','hi'])for(const n of ['','_x2','_x3'])try{A.motore.caricaClip('audio/versi/'+TRI.MJV[v]+n+'.mp3')}catch(e){}
    TRI.mu=0;
    s.sequenza(async()=>{await pausa(1.4);TRI.musica=true;await p.vaiA(112,112,false,'E');p.dir='E';await pausa(1.0);const F={frontale:false};   // la musica parte quando Nick comincia ad attraversare
      const dic=async t=>{TRI.parla=true;TRI.voci=true;await s.dici(p,t,F);TRI.parla=false};   // i versetti iniziano dopo che Nick ha parlato la prima volta, mai mentre parla
      await dic('Scusi, mi sa dire…');await triRaffica('uh',3,2.2);                  // Nick prova a chiedere e MJ lo interrompe solo con i suoi versetti
      await pausa(.5);await dic('Dove si trova…');await triRaffica('hi',2,2.0);
      await pausa(.5);await dic('Da che parte…');await triRaffica('ah',3,2.4);
      await pausa(.4);TRI.parla=true;gagCappello(s,true);try{window.FIATO&&FIATO.suona('protagonista-esterno','dubbio',1,.9)}catch(e){}   // Nick e' interdetto (MJ tace mentre Nick brontola)
      await pausa(3.2);TRI.parla=false;
      TRI.esce=TRI.t;TRI.furia=0;await pausa(3.4);       // MJ esce a destra col moonwalk, i versetti vanno in dissolvenza...
      loopFerma(2.6);await pausa(3.0);                   // ...e dopo anche la musica
      const gz=s.attori.graziano;gz.x=-14;gz.y=111;gz.dir='E';gz.vel=22;gz.visibile=true;                            // Graziano entra da sinistra e cammina sulle strisce pedonali
      await vaiLibero(gz,84,111);p.dir='W';await vaiLibero(gz,97,111);gz.dir='E';await pausa(.4);
      zoomCam(3.8,105,86,1.6);await pausa(1.8);                                                                    // zoom sullo stesso fondale: mezzo busto dei due
      await s.dici(p,'Scusi gran bell\'uomo, mi sa dire dove si trova Novoli?',F);
      await s.dici(gz,'Siamo a Novoli! È questo quartiere!',F);
      await s.dici(p,'Ah ottimo, finalmente! Ci voleva un gran bell\'uomo per avere una buona notizia! E mi sa anche dire dov\'è il ristorante da Settimo?',F);
      await s.dici(gz,'Certo! Allora deve andare a sinistra, poi a destra, poi dritto, poi di nuovo a destra, a sinistra, dritto e di nuovo a sinistra!',F);
      await s.dici(p,'Perfetto! Grazie!',F);
      gz.dir='S';TRI.sorr=TRI.t;await pausa(.9);try{A.tone(2400,.5,'sine',.05,2000);A.tone(3600,.35,'sine',.03,3200)}catch(e){}await pausa(1.5);                                                                                 // Graziano si gira frontalmente e sorride
      s.vaiScena('c2-viaggio3')})}
});

/* ---------------- (26 nov) RITORNO ALL'AIUOLA: Nick sale in auto e parte ---------------- */
const RTA={t:0,fase:0};
registraScena({
  id:'c2-ritorno-auto',sfondo:'img/scene/ingresso-firenze-viale.png',
  attori:[{nome:'protagonista-esterno',etichetta:'NICK',x:-50,y:-50,dir:'S',visibile:false}],
  area:[[0,0],[2,0],[2,2],[0,2]],suggerimento:'',senzaEtichette:true,ambiente:{stanza:0,vento:.2,pioggia:0,fuoco:0},
  entra(s){RTA.t=0;RTA.fase=0;A.say('');s.occupato=true;document.getElementById('bHint').style.display='none';fadeTo(0,.9)},
  aggiorna(s,dt){const a=s.attori['protagonista-esterno'];if(a)a.visibile=false;RTA.t+=dt;const t=RTA.t;
    if(t>2.3&&RTA.fase<1){RTA.fase=1;A.sfx.plic()}
    if(t>2.65&&RTA.fase<2){RTA.fase=2;A.sfx.thud()}              // sportello chiuso
    if(t>3.1&&RTA.fase<3){RTA.fase=3;A.setEng&&A.setEng(.6,true)}  // motore acceso
    if(t>3.1&&A.engHz)A.engHz(31+1.5*Math.sin(t*9));
    if(t>4.0&&RTA.fase<4){RTA.fase=4;s.vaiScena('c2-viaggio3')}},
  sopra(gg,s){if(!(AIU.car.complete&&AIU.car.naturalWidth))return;const t=RTA.t,f=AIU.fa,dx=f.x+f.w-AIU.cw/4,dy=f.y+f.h-AIU.ch/4;gg.save();gg.imageSmoothingEnabled=false;
    if(t<2.3)gg.drawImage(AIU.porta,AIU.cw,0,AIU.cw,AIU.ch,dx,dy,AIU.cw/4,AIU.ch/4);          // sportello spalancato
    else if(t<2.65)gg.drawImage(AIU.porta,0,0,AIU.cw,AIU.ch,dx,dy,AIU.cw/4,AIU.ch/4);          // socchiuso
    else gg.drawImage(AIU.car,f.x,f.y,f.w,f.h);                                                  // chiuso
    gg.restore();
    // Nick: in piedi di spalle, poi si china per salire
    aiuNickAtl(gg,'back',1-aiuSeg(t,.9,1.15));aiuNickCella(gg,0,aiuSeg(t,.9,1.15)*(1-aiuSeg(t,1.9,2.15)))}
});
const VIAGGIO3_SCENA=viaggioScena('c2-viaggio3',()=>{for(const q of VIAGGIO3)for(const x of q.sq)x.f=0;return {src:'video/viaggio3.mp4',dati:VIAGGIO3,next:'c2-parcheggio'}},false);
registraScena(VIAGGIO3_SCENA);   // ripartenza dall'aiuola + arrivo al parcheggio di Castelnuovo

/* ---------------- (26 nov) PARCHEGGIO DI CASTELNUOVO: lo scoppio, il fumo, Nick scende ---------------- */
const PK={car:mkImg('img/emb/auto_park_r1.png'),t:0,fase:0,fumo:[],fumoOn:false,sc:1,fa:{x:80,y:70,w:60,h:28}};
function scoppioSuono(){const U=A.AU;if(!U||!U.ctx||U.muted||U.ctx.state!=='running')return;const c=U.ctx,t=c.currentTime+.01;
  const o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(34,t+.35);f.type='lowpass';f.frequency.value=900;
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.35,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.5);o.connect(f);f.connect(g);g.connect(U.master);o.start(t);o.stop(t+.55);
  if(U.buf){const n=c.createBufferSource(),ng=c.createGain();n.buffer=U.buf;ng.gain.setValueAtTime(.0001,t);ng.gain.linearRampToValueAtTime(.4,t+.01);ng.gain.exponentialRampToValueAtTime(.0001,t+.3);n.connect(ng);ng.connect(U.master);n.start(t);n.stop(t+.35)}}
registraScena({
  id:'c2-parcheggio',inventario:true,sfondo:'img/scene/firenze-castelnuovo-parcheggio.png',
  attori:[{nome:'protagonista-esterno',etichetta:'NICK',x:-50,y:-50,dir:'S',visibile:false}],
  area:[[0,0],[2,0],[2,2],[0,2]],suggerimento:'',senzaEtichette:true,ambiente:{stanza:0,vento:.3,pioggia:0,fuoco:0},
  entra(s){PK.t=0;PK.fase=0;PK.fumo=[];PK.fumoOn=false;PK.tPorta=1e9;PK.tChiude=1e9;A.say('');s.occupato=true;document.getElementById('bHint').style.display='none';fadeTo(0,.9);
    for(const n of ['ramone-1','ramone-2','ramone-3','ramone-4'])try{A.loadChar(n)}catch(e){}   /* (28 nov) si caricano mentre Nick e' ancora alla macchina */
    A.setEng&&A.setEng(.5,true);const f=PARK_FA();PK.fa=f;PK.sc=f.w/AIU.fa.w;
    s.sequenza(async()=>{await pausa(1.0);await s.dici(NICK_ATT,'Mi sa che mi son perso.',{frontale:false});await pausa(.8);
      PK.fase=1;PK.tShake=PK.t;scoppioSuono();A.setEng&&A.setEng(0,false);PK.fumoOn=true;await pausa(1.6);        // scoppio, sussulto, l'auto si ferma e fuma dal cofano
      await s.dici(NICK_ATT,'Dannazione.',{frontale:false});await pausa(.6);
      PK.fase=2;PK.tPorta=PK.t;try{A.motore.suonaClip('audio/effetti/sportello_apre_r1.mp3',.9)}catch(e){}await pausa(.8);   // (28 nov) prima si apre lo sportello (lato guida, visto da dietro)...
      PK.fase=3;PK.tEsce=PK.t;A.sfx.thud();await pausa(1.1);                                                                  // ...Nick scende da dietro lo sportello, davanti al fumo...
      PK.tChiude=PK.t;try{A.motore.suonaClip('audio/effetti/sportello_chiude_r1.mp3',.9)}catch(e){}await pausa(.9);            // ...e lo richiude
      await s.dici(NICK_ATT,'Ma perché succedono tutte a me? E ora che faccio? Devo cercare aiuto.',{frontale:false});
      await pausa(.7);s.vaiScena('c2-scorcio')})},
  aggiorna(s,dt){const a=s.attori['protagonista-esterno'];if(a)a.visibile=false;PK.t+=dt;const f=PK.fa;
    if(PK.fumoOn&&Math.random()<dt*28)PK.fumo.push({x:f.x+f.w*.5+(Math.random()-.5)*f.w*.3,y:f.y+f.h*.12,r:.8,t:0,vx:(Math.random()-.4)*2,vy:-(3+Math.random()*3)});
    for(const p of PK.fumo){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=dt*2.2}PK.fumo=PK.fumo.filter(p=>p.t<3.2)},
  sopra(gg,s){if(!(PK.car.complete&&PK.car.naturalWidth))return;const f=PK.fa,t=PK.t;
    let sh=0;if(PK.fase===1&&t-PK.tShake<.7)sh=Math.sin((t-PK.tShake)*70)*1.2*(1-(t-PK.tShake)/.7);   // sussulto
    gg.save();gg.imageSmoothingEnabled=false;gg.drawImage(PK.car,f.x,f.y+sh,f.w,f.h);gg.restore();      // l'auto resta sulla strada, vista da dietro
    // fumo grigio dal cofano: sale oltre il tetto (disegnato PRIMA di Nick, che gli sta davanti)
    for(const p of PK.fumo){gg.globalAlpha=Math.max(0,.55*(1-p.t/3.2));gg.fillStyle='#bfc0c6';gg.beginPath();gg.arc(p.x,p.y,p.r,0,Math.PI*2);gg.fill()}gg.globalAlpha=1;
    // Nick scende dal lato sinistro e si ferma davanti all'auto e al fumo (sempre sopra il fumo)
    if(PK.fase>=3){const c=A.CHARS['protagonista-esterno'];if(c&&c.ready&&c.img.naturalWidth){const fr=c.fr.front,sc=f.h*1.3/c.h,u=Math.min(1,(t-PK.tEsce)/1.4),e=u*u*(3-2*u),
      nx=f.x+f.w*.02-e*f.w*.32,ny=f.y+f.h+1+e*f.h*.35;gg.save();gg.beginPath();gg.rect(-50,-50,f.x+f.w*.065+50,400);gg.clip();   /* (28 nov) esce da dietro lo sportello: mai sopra la carrozzeria */
      gg.imageSmoothingEnabled=false;gg.drawImage(c.img,fr.x,fr.y,c.w,c.h,nx-c.ax*sc,ny-c.h*sc,c.w*sc,c.h*sc);gg.restore()}}
    // (28 nov) sportello lato guida aperto (visto da dietro: un pannello che si stacca dal fianco sinistro); sopra Nick, che ne esce
    {const sg=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a))),e=sg(t-PK.tPorta,0,.5)*(1-sg(t-PK.tChiude,0,.35));
     if(e>.02){const yt=f.y+f.h*.30,yb=f.y+f.h*.84,dx=f.w*.2*e,dy=f.h*.06*e,x0=f.x+f.w*.065;
      gg.save();gg.beginPath();gg.moveTo(x0,yt);gg.lineTo(x0-dx,yt+dy-f.h*.02*e);gg.lineTo(x0-dx,yb+dy);gg.lineTo(x0,yb);gg.closePath();gg.fillStyle='#6a5a52';gg.fill();
      gg.beginPath();gg.moveTo(x0,yt+f.h*.04);gg.lineTo(x0-dx,yt+dy+f.h*.01*e);gg.lineTo(x0-dx,yt+dy+f.h*.2);gg.lineTo(x0,yt+f.h*.22);gg.closePath();gg.fillStyle='#27313f';gg.fill();
      gg.strokeStyle='#14141c';gg.lineWidth=.7;gg.beginPath();gg.moveTo(x0,yt);gg.lineTo(x0-dx,yt+dy-f.h*.02*e);gg.lineTo(x0-dx,yb+dy);gg.lineTo(x0,yb);gg.stroke();gg.restore()}}}
});
function PARK_FA(){return {"x":127.5,"y":52.71,"w":32.5,"h":27.08}}   // PARKFA (dati scritti da aggiorna_viaggio3.py)

/* ---------------- (26 nov) SCORCIO DI CASTELNUOVO: i Ramones appoggiati al muro della casetta dell'elettricita' ---------------- */
const SCO={t:0,clips:null,prossimo:1.0,caos:true};
fetch('audio/effetti/indice.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{SCO.clips=j}).catch(()=>{});
const SCO_FRASI=['Hey!','Ho!',"Let's go!"];
registraScena({
  id:'c2-scorcio',sfondo:'img/scene/firenze-castelnuovo-scorcio.png',
  giocatore:'protagonista-esterno',nomeGiocatore:'NICK',partenza:{x:236,y:97,dir:'W'},
  attori:[{nome:'ramone-1',etichetta:'RAMONE',x:127,y:79,dir:'S',k:1.152},{nome:'ramone-2',etichetta:'RAMONE',x:137,y:79,dir:'S',k:1.152},{nome:'ramone-3',etichetta:'RAMONE',x:147,y:79,dir:'S',k:1.152},{nome:'ramone-4',etichetta:'RAMONE',x:157,y:79,dir:'S',k:1.152}],
  area:[[70,70],[236,70],[236,100],[70,100]],ostacoli:[[[100,70],[166,70],[166,80],[100,80]]],rif:[90,1.14],audioPassi:false,ambiente:{stanza:0,vento:.25,foglie:1,pioggia:0,fuoco:0},suggerimento:'',senzaEtichette:true,
  entra(s){SCO.t=0;SCO.prossimo=.8;SCO.caos=true;const p=s.giocatore;
    {const R=['ramone-1','ramone-2','ramone-3','ramone-4'],t0=performance.now(),pr=()=>R.every(n=>{const c=A.CHARS[n];return c&&c.ready&&c.img.naturalWidth});   /* (28 nov) lo schermo resta nero finche' i Ramones non sono pronti: la dissolvenza parte con loro gia' al muro */
     const att=()=>{if(pr()||performance.now()-t0>6000)fadeTo(0,.8);else setTimeout(att,50)};A.fade.a=1;A.fade.to=1;att()}
    s.occupato=true;document.getElementById('bHint').style.display='none';if(p){p.x=236;p.y=97;p.dir='W';p.state='idle'}
    s.sequenza(async()=>{await pausa(1.6);await p.vaiA(188,96,false,'W');p.dir='W';await pausa(.8);const F={frontale:false};
      await s.dici(p,'Scusate ragazzi, ho bisogno di aiuto.',F);await pausa(3.4);                       // loro continuano con i versi, caotici
      await s.dici(p,"Ecco, ci risiamo. Va'. Proviamo a vedere se ho più fortuna dentro il parco.",F);await pausa(.4);
      p.dir='E';await p.vaiA(210,71,false,'E');await pausa(.4);s.vaiScena('c2-basket')})},   // verso la tettoia: rimpicciolisce con la prospettiva
  aggiorna(s,dt){SCO.t+=dt;const R4=['ramone-1','ramone-2','ramone-3','ramone-4'];
    for(const n of R4){const a=s.attori[n];if(a){a.talking=false;if(a.parlaFino&&SCO.t<a.parlaFino){a.talking=true;a.bocca=1+Math.floor(SCO.t*14+R4.indexOf(n)*3)%4}}}
    if(SCO.caos&&SCO.t>SCO.prossimo){const n=R4[Math.floor(Math.random()*4)],tx=SCO_FRASI[Math.floor(Math.random()*3)],a=s.attori[n];   // versi sovrapposti e caotici (qui possono parlare insieme)
      if(a)a.parlaFino=SCO.t+.6+Math.random()*.3;const f=SCO.clips&&SCO.clips[n+'|'+tx];if(f){try{A.motore.suonaClip('audio/effetti/'+f,.8)}catch(e){}}
      SCO.prossimo=SCO.t+.3+Math.random()*.7}}
});

const BK={t:0,cic:0,stop:false,fine:false,pensa:false,parlato:false,LX:72,LY:92,IMG:mkImg('img/emb/leonardo_basket_r1.png'),PAL:mkImg('img/emb/pallone_r2.png')};
/* (28 nov) Nick IN CAMICIA (senza cappotto e cappello) per lo zoom dopo il minigioco: profilo che ascolta; mentre parla ogni tanto indica (posa specchiata) e ha un piccolo sussulto */
const nickCamicia=(pl,tk)=>{const g=pl.talking&&Math.floor(tk/1.15)%3===1,h=pl.altezza()*.97,q=g?cuQ('cu_nickc_point',pl.x,pl.y,h,true):cuQ('cu_nickc_profsx',pl.x,pl.y,h);q.dy=pl.talking?-Math.abs(Math.sin(tk*11))*.3:0;return q};
const BK_CIC=3.2;   // un tiro completo: 0-.45 palla in mano, .45-.75 sale, .75 la palla parte, arco fino al canestro (1.55), retina, cade, rimbalza e torna in mano (3.1)
function bkFrame(t){return t<.45?0:t<.75?1:t<.95?2:t<1.3?3:t<3.1?4:0}
function bkPalla(t,lx,ly){   // posizione logica della palla (Leonardo guarda a sinistra); null quando e' quella dello sprite (in mano)
  if(t<.75||t>=3.1)return null;
  const mano=(dx,dy)=>[lx-dx/4,ly-dy/4],R=[43,47];   // centro del cerchio del canestro (anello a y 46-48, x 39-47)
  if(t<1.45){const k=(t-.75)/.7,a=mano(9,58);return [a[0]+(R[0]-a[0])*k,a[1]+(R[1]-a[1])*k-4*20*k*(1-k)]}         // arco alto: scende dall'alto dritta nel cerchio
  if(t<1.75){const k=(t-1.45)/.3;return [R[0]+Math.sin(k*9)*.35,R[1]+k*8]}                                       // attraversa la retina
  if(t<2.05){const k=(t-1.75)/.3;return [R[0],R[1]+8+(86-R[1]-8)*k*k]}                                           // cade a terra
  const u=(t-2.05)/1.05,x=43+(lx-3.5-43)*u,fl=86+(ly-86)*u,w=Math.abs(Math.sin(u*Math.PI*3))*15*(1-u);          // rimbalza due volte verso di lui
  const h=mano(11,33),m=Math.max(0,(u-.85)/.15);return [x,(fl-w)*(1-m)+h[1]*m]}
const BK_BG=mkImg('img/scene/firenze-giardino-basket.png');
function bkRete(gg,t){   // la rete (13x14 px dello sfondo = 6,5x7 logici in (40,48)) oscilla dopo il passaggio della palla
  if(t<1.5||t>2.9||!(BK_BG.complete&&BK_BG.naturalWidth))return;const a=(t-1.5),amp=(1.3*Math.exp(-a*2.2))*Math.sin(a*21),bul=(t<1.8?Math.sin((t-1.5)/.3*Math.PI)*.9:0);
  gg.save();gg.imageSmoothingEnabled=false;gg.fillStyle='rgba(30,44,30,.92)';gg.fillRect(39.8,48.3,7,7.4);
  for(let r=0;r<14;r++){const f=(r+1)/14,off=amp*f*f+0*bul,wid=6.5+bul*f*1.1;gg.drawImage(BK_BG,80,96+r,13,1,40-(wid-6.5)/2+off,48.3+r*.5,wid,.5)}gg.restore()}
registraScena({
  id:'c2-basket',sfondo:'img/scene/firenze-giardino-basket.png',
  giocatore:'protagonista-esterno',nomeGiocatore:'NICK',partenza:{x:186,y:91,dir:'W'},
  attori:[{nome:'gemella',id:'gemella',etichetta:'LE GEMELLE',x:262,y:92,dir:'W',visibile:false,vel:24},{nome:'gemella',id:'gemella2',etichetta:'LE GEMELLE',x:271,y:92,dir:'W',visibile:false,vel:24},{nome:'leonardo',etichetta:'LEONARDO',x:72,y:92,dir:'E',visibile:false}],
  area:[[64,72],[236,72],[236,112],[64,112]],ostacoli:[],rif:[100,1.1],audioPassi:false,ambiente:{stanza:0,vento:.25,foglie:1,pioggia:0,fuoco:0},suggerimento:'',senzaEtichette:true,
  entra(s){window.__SC=s;window.__BK=BK;BK.parlato=false;BK.t=0;BK.stop=false;BK.fine=false;BK.cic=0;const p=s.giocatore;fadeTo(0,.9);s.occupato=true;document.getElementById('bHint').style.display='none';
    if(BK.dopo){   // (28 nov) di ritorno dal minigioco: zoom su Nick (in camicia: ha tolto cappotto e cappello per giocare) e Leonardo, tutti e due visibili
      const esito=BK.dopo;BK.dopo=null;BK.camicia=true;BK.fine=true;BK.parlato=true;BK.pensa=false;const L=s.attori.leonardo,F={frontale:false};
      p.x=BK.LX+14;p.y=BK.LY+3;p.dir='W';p.state='idle';zoomCam(3.2,(BK.LX+BK.LX+14)/2,80,2.2,true);
      s.sequenza(async()=>{await pausa(1.0);
        if(esito==='vittoria'){await s.dici(p,"Ce l'ho fatta!",F);await pausa(.3);
          await s.dici(L,'È vero! Bravo! Ti aiuterò! Seguimi, vieni con me!',F);await pausa(.6);
          s.vaiScena('c2-officina')}                                        // (4 dic) Leonardo accompagna Nick dai meccanici
        else{await s.dici(p,'Fammi riprovare.',F);await pausa(.3);await s.dici(L,'Vaaaaabene!',F);await pausa(.5);s.vaiScena('c2-basket-gioco')}});
      return}
    BK.camicia=false;
    if(p){p.x=186;p.y=91;p.dir='W';p.state='idle'}
    const g1=s.attori.gemella,g2=s.attori.gemella2,F={frontale:false},Y=92,D=6.5;for(const g of [g1,g2]){g.visibile=false;g.vel=24}
    const coppia=async(x,ms)=>{g1.vel=g2.vel=ms||24;await Promise.all([vaiLibero(g1,x,Y),vaiLibero(g2,x+D,Y)])};   // le gemelle vanno SEMPRE affiancate (stessa y, stessa velocita')
    s.sequenza(async()=>{await pausa(1.0);
      g1.x=262;g2.x=262+D;g1.y=g2.y=Y;g1.dir=g2.dir='W';g1.visibile=g2.visibile=true;                              // compaiono all'improvviso da destra e si avvicinano camminando affiancate
      p.dir='E';try{window.FIATO&&FIATO.suona('protagonista-esterno','sorpresa',1,1)}catch(e){}
      await coppia(206,40);g1.dir=g2.dir='S';await pausa(.3);                                                           // parlano frontali, una accanto all'altra
      await s.dici(g1,'Vuoi giocare con noi?',{frontale:false,attesa:.8});await pausa(.1);
      p.state='idle';await p.vaiA(p.x-5,p.y+1,false,'E');p.dir='E';await pausa(.1);
      await s.dici(p,'Oh ehm no no, grazie, preferisco di no. Ciao belle bimbe.',{frontale:false,attesa:1.6});
      const dpec=s.dici(g1,'Peccato.',{frontale:false,attesa:.3});await pausa(.5);   // (28 nov) appena «Peccato.» e' scritto le gemelle partono, senza aspettare che il testo si chiuda
      // (28 nov) subito dopo «Peccato.» le gemelle camminano affiancate fuori scena (a destra) e, nello stesso momento, Nick va da Leonardo
      g1.dir=g2.dir='E';const usc=coppia(290,56).then(()=>{g1.visibile=g2.visibile=false});
      p.dir='W';const v0=p.vel;p.vel=v0*1.7;const nick=p.vaiA(BK.LX+14,BK.LY+3,false,'W');await Promise.all([usc,nick,dpec]);p.vel=v0;BK.stop=true;                                               // Nick va da Leonardo, che continua a tirare
      while(!BK.fine)await pausa(.1);zoomCam(3.2,(BK.LX+BK.LX+14)/2,80,1.4);await pausa(1.7);   // zoom a figura intera: parte il dialogo
      const L=s.attori.leonardo;p.dir='W';BK.pensa=false;
      await s.dici(L,'Ehi, ciao!',F);BK.parlato=true;await pausa(.3);
      await s.dici(p,'Ciao! Senti, mi sembri l\'unico a posto da queste parti! Ho bisogno di aiuto! Mi si è fusa la macchina! Conosci un meccanico in zona?',F);await pausa(.4);
      BK.pensa=true;await pausa(1.6);                                                                               // Leonardo si mette in posa pensierosa
      await s.dici(L,'Sì, posso aiutarti! Ma solo a un patto: devi riuscire a fare dieci canestri in trenta secondi!',F);await pausa(.8);
      s.vaiScena('c2-basket-gioco')})},
  aggiorna(s,dt){BK.t+=dt;const L=s.attori.leonardo;if(L)L.visibile=false;
    window.CUP=[];BK.zoom=!!(window.__ZC&&window.__ZC.k>1.02&&BK.fine);if(BK.zoom){const pl=s.giocatore;if(pl){pl.visibile=false;const tk=BK.t,gL=L&&L.talking;
      let ln;if(BK.pensa)ln=cuQ('cu_leonardo_pensa'+(gL?(Math.floor(tk*7)%2):0),BK.LX,BK.LY,15.8);else if(BK.parlato)ln=cuQ('cu_leonardo_t'+parlaF(L,tk,.5),BK.LX,BK.LY,15.8);else ln=cuQ('cu_leonardo_palla',BK.LX,BK.LY,15.8);
      window.CUP.push(ln,BK.camicia?nickCamicia(pl,tk):cuQ('cu_nick_t'+parlaF(pl,tk,.9),pl.x,pl.y,pl.altezza()*.97))}}

    if(!BK.fine){const n=Math.floor(BK.t/BK_CIC);if(n>BK.cic){BK.cic=n;if(BK.stop)BK.fine=true}}},
  sopra(gg,s){if(!BK.IMG.complete||!BK.IMG.naturalWidth)return;const LX=BK.LX,LY=BK.LY,W=20,H=24;gg.save();gg.imageSmoothingEnabled=false;
    gg.globalAlpha=.28;gg.fillStyle='#000';gg.beginPath();gg.ellipse(LX,LY+.5,4.5,1.2,0,0,Math.PI*2);gg.fill();gg.globalAlpha=1;
    if(BK.fine){if(!BK.zoom)gg.drawImage(BK.IMG,5*80,0,80,96,Math.round(LX-10),Math.round(LY-H+.5),W,H);gg.restore();return}   // si gira verso Nick: in piedi, palla sotto il braccio
    const t=BK.t%BK_CIC,f=bkFrame(t);gg.translate(Math.round(LX),0);gg.scale(-1,1);gg.drawImage(BK.IMG,f*80,0,80,96,-W/2,Math.round(LY-H+.5),W,H);gg.restore();   // di profilo verso il canestro
    bkRete(gg,t);const q=bkPalla(t,LX,LY);if(q&&BK.PAL.complete&&BK.PAL.naturalWidth){gg.save();gg.imageSmoothingEnabled=false;gg.drawImage(BK.PAL,Math.round(q[0]-1.7),Math.round(q[1]-1.7),3.4,3.4);gg.restore()}}   // UNA sola palla: quella dello sprite e' in mano solo a inizio/fine ciclo
});

/* ---------------- (27 nov) MINIGIOCO DEL BASKET: Nick di schiena, canestro frontale, 10 canestri di fila ---------------- */
const MG_TEMPO=30;   // (28 nov) secondi per fare i 10 canestri
const MG={bg:mkImg('img/scene/firenze-basket-frontale.png'),pal:mkImg('img/emb/pallone_r2.png'),sp:[0,1,2,3].map(i=>mkImg('img/emb/nick_sp'+i+'.png')),ovF:mkImg('img/emb/canestro_fronte.png'),ovR:mkImg('img/emb/canestro_rete.png'),
  RC:[120,30.7],t:0,mode:'mira',d:null,canestri:0,tempo:30,avviato:false,scaduto:false,spunta:-9,finale:false,tiro:null,vecchie:[],rete:-9,reteA:1,vinto:false,msg:'',ta:0,n:0,ultimo:null,tu:-9};
window.__MG=MG;
const txtW=(t,sc)=>t.length*4*sc-sc;
const MG_NH=54;      // altezza logica di Nick (mezzo busto, bordo basso sotto lo schermo)
const MG_COMP=.4;    // compressione della mira: il punto d'arrivo = centro anello + 0,4 x (dito - centro anello)
const MG_P0=15,MG_P1=7;   // diametro della palla (px logici): vicino a Nick 15, al canestro 7 (anello 13,4 px = 0,45 m, palla 0,24 m)
const MG_FISICA={g:170,YH:43,Y0:79,HR:48.3,TARCO:.95};   // gravita' (px/s^2 al piano del canestro), orizzonte, terra e altezza dell'anello (px) nel piano del canestro
function mgBersaglio(x,y){const T=[Math.max(50,Math.min(190,x)),Math.max(4,Math.min(95,y))];return [MG.RC[0]+(T[0]-MG.RC[0])*MG_COMP,MG.RC[1]+(T[1]-MG.RC[1])*MG_COMP]}
function mgPos(k,L){   // volo: arco con la discesa dall'alto, dimensione in prospettiva
  const S=[120,50],x=S[0]+(L[0]-S[0])*k,y=S[1]+(L[1]-S[1])*k-4*18*k*(1-k);return [x,y,MG_P0+(MG_P1-MG_P0)*k]}
/* (28 nov) SUONI DEL MINIGIOCO (sintetizzati col Web Audio, niente file): lancio, rimbalzo del pallone, cerchio di ferro (metallo che vibra), rete (fruscio), tabellone */
const BKS={
  lancio(){A.nburst(1700,1,.16,.16,'bandpass');A.tone(210,.06,'triangle',.07,130)},                                  // la palla lascia la mano
  rimbalzo(v){const k=Math.min(1,Math.max(.18,Math.abs(v)/90));A.tone(125,.16,'sine',.30*k,58);A.nburst(420,1,.07,.30*k,'lowpass')},   // pallone a terra: piu' forte se rimbalza forte
  ferro(k=1){[[1180,.55],[1930,.38],[2760,.26],[3980,.15]].forEach(([f,d],i)=>A.tone(f,d,'sine',.10*k/(1+i*.55),f*.985));A.nburst(4200,2,.025,.16*k,'highpass')},   // cerchio: toc metallico che risuona
  rete(){A.nburst(2800,.8,.5,.14,'highpass');setTimeout(()=>A.nburst(5200,.8,.3,.07,'highpass'),55);A.tone(300,.3,'sine',.03,180)},     // swish: la palla scivola nella rete
  campana(){const nota=(f,v,d)=>{A.tone(f,d,'sine',v,f*.99);A.tone(f*2.76,d*.5,'sine',v*.35,f*2.74);A.tone(f*5.4,d*.28,'sine',v*.14)};nota(1568,.15,.9);setTimeout(()=>nota(2093,.15,1.1),120)},   // campanellina: canestro entrato
  tabellone(){A.tone(230,.14,'triangle',.20,120);A.nburst(650,1,.09,.34,'lowpass');A.nburst(2200,1.5,.04,.1,'bandpass')}           // colpo sordo di plexiglas/legno
};
window.__BKS=BKS;
window.__MGT=L=>mgTira(L);   // solo per le prove: tiro verso il punto L (coordinate dell'anello)
function mgTira(L){
  const dx=L[0]-MG.RC[0],dy=L[1]-MG.RC[1],e=Math.hypot(dx,dy);let es='fuori';
  if(e<=3.2)es='dentro';else if(e<=5.4)es='rullo';else if(e<=9.5)es='ferro';else if(L[0]>103&&L[0]<137&&L[1]>12&&L[1]<34)es='tabellone';
  MG.tiro={L,es,t:0,dir:dx<0?-1:1,fatto:false,ph:null,sp:0,fine:0};MG.mode='tiro';MG.n++;MG.avviato=true;try{BKS.lancio()}catch(e){}}
/* all'impatto nasce lo stato fisico: X (lato, px al piano del canestro), h (altezza da terra), Z (verso la camera, 0 = piano del canestro); vx,vh,vz velocita' */
function mgImpatto(q){const F=MG_FISICA,L=q.L,X=L[0]-120,rnd=cuHash(MG.n*3.7);let P;
  if(q.es==='dentro'||q.es==='rullo'){const x0=q.es==='rullo'?0:(L[0]-MG.RC[0])*.6;P={X:x0,h:F.HR+1,Z:0,vx:-x0*2,vh:-72,vz:0,net:true,sp:0,w:2}}
  else if(q.es==='ferro'){const d=X>=0?1:-1;P={X,h:F.Y0-L[1],Z:0,vx:d*(24+rnd*22),vh:62+rnd*34,vz:.2+rnd*.16,net:false,sp:0,w:d*7}}    // batte sul ferro: rimbalza in alto, di lato e verso di noi
  else if(q.es==='tabellone'){P={X,h:F.Y0-L[1],Z:0,vx:-X*.7+(rnd-.5)*20,vh:22+rnd*22,vz:.3+rnd*.14,net:false,sp:0,w:-X*.1}}                 // batte sul tabellone: torna indietro
  else{P={X,h:F.Y0-L[1],Z:0,vx:(X>=0?1:-1)*(12+rnd*14),vh:-60,vz:-.34,net:false,sp:0,w:3}}                                                      // aria: continua e cade oltre il canestro
  q.ph=P}
function mgFis(q,dt){const F=MG_FISICA,P=q.ph;if(!P)return;
  P.vh-=F.g*dt;P.h+=P.vh*dt;P.X+=P.vx*dt;P.Z+=P.vz*dt;P.sp+=P.w*dt;
  if(P.net){if(P.h<F.HR&&P.h>F.HR-9.5){P.X+=(0-P.X)*Math.min(1,dt*7);P.vx*=Math.max(0,1-dt*7);P.vh*=Math.max(.45,1-dt*3.2)}   // la rete guida e frena la palla
    else if(P.h<=F.HR-9.5){P.net=false;P.vz=.1+.08*cuHash(MG.n*1.3)}}
  if(P.h<=0){P.h=0;if(Math.abs(P.vh)>26){P.vh=-P.vh*.6;P.vx*=.8;P.vz*=.8;P.w*=.8;if((P.rimb||0)<3){P.rimb=(P.rimb||0)+1;   /* (28 nov) prima 'P.rimb<3' era falso con rimb non definito: il rimbalzo non suonava mai */ try{BKS.rimbalzo(P.vh)}catch(e){}}}else{P.vh=0;P.vx*=.97;P.vz*=.97}}
  if(P.Z>.7)P.Z=.7;if(P.Z<-.6)P.Z=-.6;if(P.h===0&&Math.abs(P.vx)<6&&Math.abs(P.vz)<.04)P.quiet=(P.quiet||0)+dt}
function mgProietta(P){const F=MG_FISICA,sc=1/(1-P.Z);return [120+P.X*sc,F.YH+(F.Y0-P.h-F.YH)*sc,MG_P1*sc]}
/* (28 nov) REGOLE: 10 canestri in 30 secondi; gli errori NON azzerano. Il tempo parte al primo tiro. Se scade si perde, dialogo e si ricomincia da capo;
   se si fanno 10 canestri si vince, dialogo e «CONTINUA…» (la scena successiva non e' stata ancora decisa). */
function mgReset(){MG.canestri=0;MG.tempo=MG_TEMPO;MG.avviato=false;MG.scaduto=false;MG.vinto=false;MG.tiro=null;MG.vecchie=[];MG.d=null;MG.msg='';MG.ultimo=null;MG.rete=-9;MG.spunta=-9;MG.n=0;MG.mode='mira';MG.ta=0}
const MG_NICK={nome:'protagonista-esterno',etichetta:'NICK',talking:false,bocca:1,state:'idle'},MG_LEO={nome:'leonardo',etichetta:'LEONARDO',talking:false,bocca:1,state:'idle'};
async function mgFinale(s,esito){   // il dialogo dopo la partita si svolge nella scena del campo, con Nick e Leonardo VISIBILI (Nick ancora in camicia)
  if(MG.finale)return;MG.finale=true;MG.mode='fine';MG.d=null;
  MG.msg=esito==='vittoria'?'10 CANESTRI!':'TEMPO SCADUTO';try{if(esito==='vittoria')A.sting('scoperta',.6);else A.sfx.no()}catch(e){}
  await pausa(1.6);MG.msg='';MG.finale=false;BK.dopo=esito;s.vaiScena('c2-basket')}
function mgFine(s){   // la palla ha finito il suo giro: si vede se la partita e' vinta, persa, o si continua
  MG.tiro=null;
  if(MG.vinto)mgFinale(s,'vittoria');else if(MG.scaduto||MG.tempo<=0)mgFinale(s,'sconfitta');else{MG.mode='attesa';MG.ta=0}}
registraScena({
  id:'c2-basket-gioco',sfondo:'img/scene/firenze-basket-frontale.png',area:[[0,0],[2,0],[2,2],[0,2]],suggerimento:'',senzaEtichette:true,ambiente:{stanza:0,vento:.2,foglie:1,pioggia:0,fuoco:0},
  entra(s){MG.t=0;mgReset();MG.finale=false;fadeTo(0,.9);document.getElementById('bHint').style.display='none';A.setHint('')},
  aggiorna(s,dt){MG.t+=dt;
    if(MG.avviato&&!MG.vinto&&MG.mode!=='fine'&&MG.tempo>0){MG.tempo-=dt;if(MG.tempo<=0){MG.tempo=0;MG.scaduto=true;if(MG.mode!=='tiro')mgFine(s)}}   // il tempo corre anche mentre la palla vola
    if(MG.mode==='tiro'){const q=MG.tiro;q.t+=dt;const tf=q.es==='rullo'?1.45:MG_FISICA.TARCO;q.tf=tf;
      if(!q.fatto&&q.t>=tf){q.fatto=true;mgImpatto(q);MG.ultimo=q.L;MG.tu=MG.t;
        if(q.es==='dentro'||q.es==='rullo'){MG.rete=MG.t;MG.reteA=1;BKS.rete();MG.canestri++;MG.spunta=MG.t;BKS.campana();if(MG.canestri>=10)MG.vinto=true}   // canestro: rete, campanellina e spunta verde
        else if(q.es==='fuori')A.sfx.no();else{if(q.es==='tabellone')BKS.tabellone();else BKS.ferro(1);MG.rete=MG.t;MG.reteA=.3}}
      if(!q.rimb&&q.es==='rullo'&&q.t>=.95){q.rimb=true;BKS.ferro(.85)}
      if(q.fatto){let n=Math.max(1,Math.ceil(dt/.008)),h=dt/n;for(let i=0;i<n;i++)mgFis(q,h);
        if(q.t>=tf+.5)mgFine(s)}}   // la palla sparisce 0,5 s dopo l'impatto; ma si puo' ritirare SUBITO dopo l'impatto (vedi giu()): la palla vecchia svanisce in 0,25 s
    else if(MG.mode==='attesa'){MG.ta+=dt;if(MG.ta>.05)MG.mode='mira'}
    for(const v of MG.vecchie){v.t+=dt;v.q.t+=dt;const n=Math.max(1,Math.ceil(dt/.008)),h=dt/n;for(let i=0;i<n;i++)mgFis(v.q,h)}
    MG.vecchie=MG.vecchie.filter(v=>v.t<.25)},
  giu(s,x,y){if(MG.vinto||MG.tempo<=0)return;const dopoImpatto=MG.mode==='tiro'&&MG.tiro&&MG.tiro.fatto;if(MG.mode!=='mira'&&!dopoImpatto)return;if(y<46)return;
    if(dopoImpatto){MG.vecchie.push({q:MG.tiro,t:0});MG.tiro=null;MG.mode='mira'}   // (28 nov) subito dopo canestro o errore si ritira: la palla appena tirata svanisce, Nick ha gia' la palla nuova
    MG.d={x0:x,y0:y,x,y}},   // si parte da Nick (parte bassa dello schermo)
  muovi(s,x,y){if(MG.d){MG.d.x=x;MG.d.y=y}},
  su(s,x,y){const d=MG.d;MG.d=null;if(!d||MG.mode!=='mira')return;if(d.y0-y<10)return;   // serve un vero trascinamento verso l'alto, verso il canestro
    mgTira(mgBersaglio(x,y))},
  disegnaSfondo(gg,s){R(0,0,W,H,'#0a0c12');gg.save();gg.imageSmoothingEnabled=true;gg.imageSmoothingQuality='high';if(MG.bg.complete&&MG.bg.naturalWidth)gg.drawImage(MG.bg,0,0,W,H);gg.restore();
    const tr=MG.t-MG.rete,sway=tr>=0&&tr<1.6;
    // se la rete oscilla si copre quella dello sfondo con il fondo scuro (le maglie vere sono sopra la palla, ridisegnate piu' sotto)
    if(sway&&MG.bg.complete){gg.save();gg.fillStyle='rgba(44,62,42,.96)';gg.fillRect(113.8,32.5,13,7.5);gg.restore()}
    // palla (o palle: la precedente, dopo l'impatto, svanisce in 0,25 s mentre se ne tira un'altra)
    const q=MG.tiro;
    const statoPalla=q0=>{let b=null,dietro=true;
      if(q0&&q0.t>=.18){
        if(!q0.fatto){const k=Math.min(1,(q0.t-.18)/(MG_FISICA.TARCO-.18));b=mgPos(k,q0.L);b.push(k*3)}
        else if(q0.es==='rullo'&&q0.t<1.45){const u=q0.t-.95,f=Math.max(0,1-u/.5),L=q0.L;b=[MG.RC[0]+(L[0]-MG.RC[0])*f+Math.sin(u*30)*2.4*f,MG.RC[1]+Math.sin(u*30+1)*.9*f+(L[1]-MG.RC[1])*f,MG_P1,u*9]}
        else if(q0.ph){const p=mgProietta(q0.ph);b=[p[0],p[1],p[2],q0.ph.sp];dietro=(q0.es==='dentro'||q0.es==='rullo')&&q0.ph.Z<.12}}
      return {b,dietro,al:1}};
    const palle=[];for(const v of MG.vecchie){const st=statoPalla(v.q);st.al=Math.max(0,1-v.t/.25);palle.push(st)}
    {const st=statoPalla(q);if(q&&q.fatto&&q.tf)st.al=Math.max(0,Math.min(1,(q.tf+.5-q.t)/.2));palle.push(st)}
    const pal=st=>{const b=st.b;if(b&&st.al>0&&MG.pal.complete&&MG.pal.naturalWidth){gg.save();gg.globalAlpha=st.al;gg.imageSmoothingEnabled=true;gg.imageSmoothingQuality='high';gg.translate(b[0],b[1]);gg.rotate(b[3]||0);gg.drawImage(MG.pal,-b[2]/2,-b[2]/2,b[2],b[2]);gg.restore()}};
    for(const st of palle)if(st.dietro)pal(st);
    // meta' anteriore del cerchio + rete (sopra la palla: la palla entra dentro); la parte bassa della rete oscilla
    if(MG.ovF.complete&&MG.ovR.complete){const ox=111.5,oy=28;gg.save();gg.imageSmoothingEnabled=false;gg.drawImage(MG.ovF,ox,oy,16.5,12.5);
      const a=sway?1.5*MG.reteA*Math.exp(-tr*2.2)*Math.sin(tr*21):0,bul=sway&&tr<.45?Math.sin(tr/.45*Math.PI)*1.1*MG.reteA:0,n=50;
      for(let r=0;r<n;r++){const f=Math.max(0,(r-18)/(n-18)),off=a*f*f,w=16.5+bul*f;gg.drawImage(MG.ovR,0,r,66,1,ox-(w-16.5)/2+off,oy+r*.25,w,.25)}gg.restore()}
    for(const st of palle)if(!st.dietro)pal(st);
    // segno dell'ultimo tiro sul piano del canestro (dove e' arrivata la palla)
    if(MG.ultimo&&MG.t-MG.tu<2.4){gg.save();gg.globalAlpha=Math.max(0,1-(MG.t-MG.tu)/2.4)*.9;gg.strokeStyle='#ff5a3c';gg.lineWidth=.8;const u=MG.ultimo;gg.beginPath();gg.moveTo(u[0]-2.2,u[1]-2.2);gg.lineTo(u[0]+2.2,u[1]+2.2);gg.moveTo(u[0]+2.2,u[1]-2.2);gg.lineTo(u[0]-2.2,u[1]+2.2);gg.stroke();gg.restore()}
    // Nick di schiena (mezzo busto)
    let pz;if(q)pz=q.t<.18?1:2;else if(MG.mode==='attesa'||MG.mode==='fine')pz=0;else pz=3;const im=MG.sp[pz];   // (28 nov) col pallone in volo: braccia in alto (mai la palla sotto il braccio); la palla nuova solo quando e' pronto a tirare
    if(im&&im.complete&&im.naturalWidth){const h=MG_NH,w=h*im.naturalWidth/im.naturalHeight;gg.save();gg.imageSmoothingEnabled=true;gg.imageSmoothingQuality='high';gg.drawImage(im,120-w/2,H-h+2,w,h);gg.restore()}
    // mira: curva tratteggiata da Nick al punto d'arrivo (reticolo grande come la palla al canestro)
    if(MG.d&&MG.mode==='mira'){const L=mgBersaglio(MG.d.x,MG.d.y);gg.save();gg.strokeStyle='rgba(255,240,170,.9)';gg.fillStyle='rgba(255,240,170,.9)';gg.lineWidth=.7;gg.setLineDash([2,2.5]);gg.beginPath();gg.moveTo(120,50);gg.quadraticCurveTo((120+L[0])/2,Math.min(50,L[1])-24,L[0],L[1]);gg.stroke();gg.setLineDash([]);gg.beginPath();gg.arc(L[0],L[1],MG_P1/2,0,Math.PI*2);gg.stroke();gg.beginPath();gg.arc(L[0],L[1],.7,0,Math.PI*2);gg.fill();gg.restore()}
    // istruzioni (finche' non si e' tirato) e contatore
    if(MG.n===0&&MG.mode==='mira'&&!MG.d){const t='TRASCINA IL DITO DA NICK VERSO IL CANESTRO E RILASCIA',w=txtW(t,1);R(120-w/2-4,96,w+8,9,'#000');A.txt(t,120-w/2,98,'#ffe9a0',1);
      const t2='10 CANESTRI IN 30 SECONDI (IL TEMPO PARTE AL PRIMO TIRO)',w2=txtW(t2,1);R(120-w2/2-4,107,w2+8,9,'#000');A.txt(t2,120-w2/2,109,'#ffe9a0',1)}
    {const t='CANESTRI '+MG.canestri+'/10';R(3,3,txtW(t,1)+6,9,'#000');A.txt(t,6,5,'#ffe9a0',1)}
    {const c=Math.ceil(Math.max(0,MG.tempo)),t='TEMPO '+Math.floor(c/60)+':'+String(c%60).padStart(2,'0'),w=txtW(t,1),urg=MG.avviato&&MG.tempo<10&&MG.tempo>0&&Math.floor(MG.t*3)%2===0;R(W-w-9,3,w+6,9,'#000');A.txt(t,W-w-6,5,urg?'#ff6a50':'#ffe9a0',1)}
    {const ts=MG.t-MG.spunta;if(ts>=0&&ts<1.3){const a=ts<.9?1:1-(ts-.9)/.4,sc=ts<.18?.4+ts/.18*.85:ts<.3?1.25-(ts-.18)/.12*.25:1;gg.save();gg.globalAlpha=a;gg.translate(150,25);gg.scale(sc,sc);gg.lineJoin='round';gg.lineCap='round';
      gg.strokeStyle='#0c2a14';gg.lineWidth=6.2;gg.beginPath();gg.moveTo(-7.5,0);gg.lineTo(-2.5,6);gg.lineTo(8,-8.5);gg.stroke();
      gg.strokeStyle='#3df06a';gg.lineWidth=3.8;gg.beginPath();gg.moveTo(-7.5,0);gg.lineTo(-2.5,6);gg.lineTo(8,-8.5);gg.stroke();gg.restore()}}   // segno di spunta verde: canestro entrato
    if(MG.msg){const sc=2,w=txtW(MG.msg,sc);R(120-w/2-6,52,w+12,18,'#000');A.txt(MG.msg,120-w/2,57,'#ffe9a0',sc)}}
});

/* ---------------- (4 dic) OFFICINA DEI FRATELLI GIOVANNINI: Leonardo presenta Marco e Piero, il furto delle chiavi del ponte mobile, la ladra e' Khora ---------------- */
const OF={t:0,fase:'arrivo',lite:true,k:{st:'nascosta',t:0,x:78,y:10.6},pezzo:null,vaso:'giu',bastone:false,nposa:null,p:null,ciuffo:true,cu:-1,cuF:-1,
  img:{vsu:mkImg('img/emb/vaso_originale_r1.png'),vgiu:mkImg('img/emb/vaso_giu_r1.png'),bast:mkImg('img/emb/bastone_r1.png'),ring:mkImg('img/emb/ringhiera_r1.png'),ciuffo:mkImg('img/emb/ciuffo_pp_r1.png'),alza:mkImg('img/emb/nick_alza_r1.png'),spinge:mkImg('img/emb/nick_spinge_r1.png')}};
window.__OF=OF;
for(const n of ['marco','piero'])for(let i=0;i<8;i++)cuImg('cu_'+n+'_t'+i);
for(let i=0;i<6;i++)cuImg('nb_'+i);for(let i=0;i<8;i++)cuImg('nw_'+i);for(let i=0;i<3;i++)cuImg('nm_'+i);   // pose di Nick (bastone, ciuffo) precaricate: niente sparizioni
const OF_KSC=.38;   // Khora: una sola dimensione (5% meno di prima in strada)
window.__OF=OF;   // per le prove automatiche
const OF_KFR={sleep_curled:.94,stretch:1.25,loaf:.97,front:.75,jump:1.23,pounce_crouch:1.19};   // i fotogrammi dell'atlante di Khora sono disegnati a scale diverse: questi fattori li riportano alla misura della camminata   // Khora: un gatto vero e' lungo (coda compresa) circa il 40% dell'altezza di un uomo
function ofNickH(s,y){const pl=s.giocatore;return pl&&pl.c&&pl.c.ready?pl.c.h/RS*s.scala(y):40}   // altezza di Nick a quella profondita'
function ofMecc(s){return ofNickH(s,108)*.93}   // i fratelli: altezza fissa (non cambia se Nick passa dietro)
const OF_KSB=OF_KSC,OF_LB=74;   // OF_LB: lunghezza del bastone (px logici)
   // sul balcone Khora si disegna piu' grande (in strada OF_KSC va bene)
function ofKhora(gg,fr,x,y,flip,scl){const c=A.CHARS['khora'];if(!c||!c.ready||!c.img.naturalWidth)return;const f=c.fr[fr];if(!f)return;const sc=(scl||OF_KSC)*(OF_KFR[fr]||1);
  gg.save();gg.imageSmoothingEnabled=false;gg.translate(x,y);if(flip)gg.scale(-1,1);gg.drawImage(c.img,f.x,f.y,c.w,c.h,-c.w*sc/2,-c.h*sc,c.w*sc,c.h*sc);gg.restore()}
function ofPezzo(gg,x,y,t){gg.save();   // (5 dic) le chiavi del ponte mobile: anello, due chiavi d'argento e la targhetta gialla
  gg.strokeStyle='#d8dce4';gg.lineWidth=.35;gg.beginPath();gg.arc(x,y-.6,.9,0,Math.PI*2);gg.stroke();
  gg.fillStyle='#c8ccd4';gg.fillRect(x+.6,y-.4,2.4,.55);gg.fillRect(x+2.4,y-.4,.4,.9);gg.fillRect(x-.2,y+.2,.55,2.2);gg.fillRect(x+.35,y+1.7,.5,.35);
  gg.fillStyle='#e8b830';gg.fillRect(x-2.6,y-.6,1.6,1.1);gg.fillStyle='#7a5a10';gg.fillRect(x-2.6,y+.3,1.6,.2);
  if(Math.sin(t*6)>.5){gg.fillStyle='rgba(255,255,230,.95)';gg.fillRect(x+1.4,y-.8,.7,.7)}gg.restore()}
function ofZampa(gg,x,y,a,sc){sc=sc||1;gg.save();gg.translate(x,y);gg.rotate(a||0);gg.beginPath();gg.ellipse(0,0,.75*sc,.6*sc,0,0,Math.PI*2);gg.fill();   // impronta di gatto: cuscinetto + 4 dita
  for(const [dx,dy] of [[-.9,-1],[-.3,-1.45],[.3,-1.45],[.9,-1]]){gg.beginPath();gg.arc(dx*sc,dy*sc,.3*sc,0,Math.PI*2);gg.fill()}gg.restore()}
const OF_CIUFFO_T=mkImg('img/emb/ciuffo_targa_r2.png');   // (5 dic) ciuffo disegnato con ChatGPT (sprite oggetti/fogli generati/ciuffo-targa-r1.png)
function ofCiuffoTarga(gg){const im=OF_CIUFFO_T;if(!(im.complete&&im.naturalWidth))return;const h=9.5,w=h*im.naturalWidth/im.naturalHeight;   // il punto attorcigliato (in alto a destra) e' impigliato nell'angolo della targhetta
  gg.save();gg.imageSmoothingEnabled=true;gg.imageSmoothingQuality='high';gg.drawImage(im,39.8-.78*w,50.4-.29*h,w,h);gg.restore()}
function ofTerra(gg){const X=69.5,Y=104.6;gg.save();   // terriccio caduto dal vaso: mucchietto con zolle, briciole sparse e un filo d'erba
  gg.fillStyle='rgba(0,0,0,.35)';gg.beginPath();gg.ellipse(X,Y+.6,8,1.8,0,0,Math.PI*2);gg.fill();
  gg.fillStyle='#1e120a';gg.beginPath();gg.ellipse(X,Y+.3,6.8,3.4,0,Math.PI,0);gg.fill();                 // contorno scuro
  gg.fillStyle='#4a2e1a';gg.beginPath();gg.ellipse(X,Y+.2,6.2,2.9,0,Math.PI,0);gg.fill();
  gg.fillStyle='#6b4428';gg.beginPath();gg.ellipse(X-.8,Y-.4,4.4,2.1,0,Math.PI,0);gg.fill();
  gg.fillStyle='#8a5c36';gg.beginPath();gg.ellipse(X-1.4,Y-1.2,2.2,1,0,Math.PI,0);gg.fill();             // luce in cima
  for(const [dx,dy,r,c] of [[-3.6,-.3,.8,'#2a1a10'],[2.4,-.9,.75,'#2a1a10'],[.6,-1.9,.6,'#9a6a40'],[4.3,-.2,.6,'#5a3820'],[-5,-.1,.55,'#6b4428'],[3.4,-1.7,.45,'#8a5c36']]){gg.fillStyle=c;gg.beginPath();gg.arc(X+dx,Y+dy,r,0,Math.PI*2);gg.fill()}
  for(const [dx,dy,c] of [[-8.6,.7,'#4a2e1a'],[8,.2,'#5a3820'],[9.6,-.2,'#4a2e1a'],[-10,-.1,'#5a3820'],[6.2,1.2,'#3b2414'],[-7,1.3,'#3b2414'],[11.2,.9,'#4a2e1a'],[-11.6,1,'#4a2e1a']]){gg.fillStyle=c;gg.fillRect(X+dx,Y+dy,.8,.7)}
  gg.fillStyle='#6f9a38';gg.fillRect(X+1.2,Y-4.4,.6,1.6);gg.fillRect(X+1.7,Y-4.8,.9,.5);gg.fillRect(X+.4,Y-4.1,.6,.4);gg.restore()}
const OF_ZAMPE=(()=>{const z=[];   // dal portone dell'officina, lungo il marciapiede, fino al muro del 42 e su per il pilastro fino al balcone
  for(let i=0;i<12;i++)z.push([146-i*9,107.6-(i%2)*1.6,-Math.PI/2,1]);
  for(let i=0;i<9;i++)z.push([43.5+(i%2)*2.4,98-i*9.6,0,.9]);return z})();
async function ofCiuffo(s,p){if(!OF.ciuffo)return;p.dir='N';OF.nm=0;await pausa(.45);OF.nm=1;await pausa(.35);OF.ciuffo=false;try{A.sfx.take&&A.sfx.take()}catch(e){}await pausa(.3);OF.nm=2;await pausa(.5);OF.nm=null;   // Nick si allunga verso la targhetta e prende il ciuffo   // Nick prende il ciuffo: primo piano, commento, poi sparisce (non va nell'inventario)
  OF.cu=OF.t;OF.cuF=-1;await pausa(.5);await s.dici(p,'Un ciuffo di pelo grigio e bianco... è pelo di gatto!',{frontale:false});OF.cuF=OF.t;await pausa(.35);OF.cu=-1}
async function ofVaso(s,p){const F={frontale:false};
  if(!OF.bastone){await s.dici(p,'Lassù c\'è un vaso rovesciato. È troppo in alto, non ci arrivo.',F);return}
  if(OF.fase!=='indagine')return;OF.fase='vaso';p.dir='N';
  OF.nposa=3;await pausa(.8);OF.nposa=4;await pausa(.5);OF.vaso='su';try{A.sfx.thud()}catch(e){}try{A.motore.suonaClip('audio/versi/miao_khora_v2.mp3',1.15)}catch(e){}await pausa(.6);OF.nposa=3;await pausa(.4);OF.nposa=5;await pausa(.4);OF.nposa=null;OF.bastone='posato';   // Nick alza il bastone e raddrizza il vaso
  const K=OF.k;K.st='sveglia';K.t=0;await pausa(.7);                                         // Khora si sveglia dietro il vaso...
  K.st='ringhiera';K.t=0;K.y=15.5;await pausa(1.0);   // ...e salta sulla ringhiera con le chiavi in bocca, miagolando
  await s.dici(p,'Ecco chi si nascondeva dietro il vaso!',F);await pausa(.3);
  K.st='salta';K.t=0;K.y0=K.y;await pausa(1.5);A.sfx.plic();OF.pezzo={x:K.x+3,y:108.5};K.st='saluta';K.t=0;K.y=108;   // salta giu' e lo lascia cadere
  await pausa(.5);try{A.motore.suonaClip('audio/versi/miao_khora_v2.mp3',1.15)}catch(e){}await pausa(1.1);   // (5 dic) si gira verso di noi e miagola di nuovo...
  K.st='scappa';K.t=0;K.x0=K.x;await pausa(4.8);K.st='via';   // ...poi se ne va verso DESTRA
  await p.vaiA(OF.pezzo.x+4,110,false,'W');try{p.pickUp&&p.pickUp()}catch(e){}await pausa(.6);OF.pezzo=null;A.sfx.plic();await pausa(.5);   // Nick raccoglie le chiavi
  await p.vaiA(150,110,false,'W');p.dir='W';
  zoomCam(2.4,128,82,1.6);await pausa(1.4);const M=s.attori.marco,P=s.attori.piero;OF.fase='finale';
  await s.dici(M,'Khora! Di nuovo tu!',F);
  await s.dici(P,'Quella gatta ruba tutto quello che luccica!',F);
  await s.dici(p,'Caso risolto. Ora, la mia macchina?',F);
  await s.dici(M,'Entra pure, ti sei guadagnato l\'officina!',F);
  await pausa(.8);s.vaiScena('c2-officina-dentro')}                    // (5 dic) si entra: l'armadietto col lucchetto

/* (6 dic) DOPO L'OFFICINA (testo di Graziano): Nick aspetta fuori la macchina sostitutiva e sogna KITT o la DeLorean (nuvoletta).
   Invece dal portone esce Marco alla guida della Panda rossa (vista di fronte, `_strumenti/panda_marco.py`), accosta, scende: «Ecco a te!».
   Nick chiede del ristorante da Settimo, Marco spiega la strada (piazza delle Medaglie d'Oro); parte la musica del mistero ('mystery',
   la stessa del capitolo 1), Nick va verso la piazza -> c2-medaglie. Prova diretta: ?c2-officina&panda */
const OF_PANDA={marco:mkImg('img/emb/panda_fronte_marco_r1.png'),vuota:mkImg('img/emb/panda_fronte_vuota_r1.png'),m34:mkImg('img/emb/panda_34_marco_r1.png'),v34:mkImg('img/emb/panda_34_vuota_r1.png'),m34d:mkImg('img/emb/panda_34d_marco_r1.png'),v34d:mkImg('img/emb/panda_34d_vuota_r1.png'),g0m:mkImg('img/emb/panda_giro0_marco_r3.png'),g1m:mkImg('img/emb/panda_giro1_marco_r3.png'),g2m:mkImg('img/emb/panda_giro2_marco_r3.png'),g3m:mkImg('img/emb/panda_giro3_marco_r3.png'),g4m:mkImg('img/emb/panda_giro4_marco_r3.png'),g5m:mkImg('img/emb/panda_giro5_marco_r3.png'),g6m:mkImg('img/emb/panda_giro6_marco_r3.png'),g7m:mkImg('img/emb/panda_giro7_marco_r3.png'),g8m:mkImg('img/emb/panda_giro8_marco_r3.png'),g9m:mkImg('img/emb/panda_giro9_marco_r3.png'),g9v:mkImg('img/emb/panda_giro9_vuota_r3.png'),ombre:{},kitt:mkImg('img/emb/kitt_34_r1.png'),delo:mkImg('img/emb/delorean_34_r1.png')};
const OF_NEBBIA=Array.from({length:24},(_,i)=>({y:83+(i%9)*2.3,x0:(i*37)%91,v:(i%2?1:-1)*(.35+(i*13)%7*.09),l:18+(i*11)%16,a:.12+(i*7)%5*.028}));   // (6 dic) il banco di nebbia sul pavimento dell'officina
function ofNebbia(gg,s,prima,tutta){const a=tutta?null:OF.pa,t=OF.t;if(!(OF.buioG>0))return;gg.save();gg.beginPath();gg.rect(55,28,91,78);gg.clip();
  for(const b of OF_NEBBIA){if(a&&((b.y<a.y)!==prima))continue;if(!a&&!prima)continue;
    const x=55+((b.x0+t*b.v)%91+91)%91;for(const xx of [x-91,x,x+91]){gg.save();gg.translate(xx,b.y+Math.sin(t*.35+b.x0)*.6);gg.scale(1,.34);const gr=gg.createRadialGradient(0,0,0,0,0,b.l);gr.addColorStop(0,'rgba(178,184,200,'+(b.a*OF.buioG)+')');gr.addColorStop(1,'rgba(178,184,200,0)');gg.fillStyle=gr;gg.fillRect(-b.l,-b.l,b.l*2,b.l*2);gg.restore()}}
  gg.restore()}
function ofPandaAuto(gg,s,key,al,dim){const a=OF.pa,im=OF_PANDA[key];al*=(a.al===undefined?1:a.al);if(!(im&&im.complete&&im.naturalWidth)||al<=0)return null;
  const gi=key[0]==='g',tq=key.endsWith('34')||(gi&&key!=='g0m'),w0=ofNickH(s,a.y)*(gi?1.33*im.naturalWidth/300:tq?1.33:1.0)*(.88+.05*ofPasso(a.y,89,105))*(.7+.3*ofPasso(a.y,89,107)),w=dim?dim.w:w0,h=dim?dim.h:w0*im.naturalHeight/im.naturalWidth,x0=a.x-w/2,y0=a.y-h+(a.sb||0)+1.1*(a.buio||0);   // (6 dic) come la 164: il tetto arriva a circa il 91% dell'uomo alla stessa profondita' (la Panda e' alta e squadrata: di 3/4 larga 1,33 uomini, di fronte 1,0)
  gg.save();gg.globalAlpha=(dim&&dim.ns)?0:al*(.35+.3*(a.buio||0));gg.fillStyle='#000';gg.beginPath();gg.ellipse(a.x,a.y-.4,w*.52,w*(tq?.13:.09),0,0,Math.PI*2);gg.fill();
  if(a.inc){gg.translate(a.x,a.y);gg.rotate(a.inc);gg.translate(-a.x,-a.y)}   // scende dal gradino del marciapiede
  gg.globalAlpha=al;gg.imageSmoothingEnabled=true;gg.imageSmoothingQuality='high';if(!(a.buio>=1))gg.drawImage(im,x0,y0,w,h);   // (6 dic 05:50) nel buio e' solo una sagoma nera: del rosso non si vede niente
  if(a.buio>0){let o=OF_PANDA.ombre[key];if(!o){o=document.createElement('canvas');o.width=im.naturalWidth;o.height=im.naturalHeight;const c=o.getContext('2d');c.drawImage(im,0,0);c.globalCompositeOperation='source-in';c.fillStyle='#07080c';c.fillRect(0,0,o.width,o.height);OF_PANDA.ombre[key]=o}
    gg.globalAlpha=al*Math.min(1,a.buio);gg.drawImage(o,x0,y0,w,h)}
  gg.restore();return {x0,y0,w,h,tq}}
function ofPandaMis(s,key){const im=OF_PANDA[key],a=OF.pa;if(!(im&&im.naturalWidth))return null;const w=ofNickH(s,a.y)*1.33*im.naturalWidth/300*(.88+.05*ofPasso(a.y,89,105))*(.7+.3*ofPasso(a.y,89,107));return {w,h:w*im.naturalHeight/im.naturalWidth}}
const OF_GIRO=[0,1,2,3,4,5,6,7,8,9];   // (6 dic 06:50) 10 fotogrammi, da 0 a 45 gradi ogni 5
function ofPandaDisegna(gg,s,sopra){const a=OF.pa,dav=ofPandaDavanti(s);
  if(!sopra){  if(OF.buioG>0){gg.save();gg.beginPath();gg.rect(55,28,91,75);gg.clip();const gr=gg.createLinearGradient(0,40,0,103);gr.addColorStop(0,'rgba(4,5,9,'+(.86*OF.buioG)+')');gr.addColorStop(1,'rgba(4,5,9,'+(.5*OF.buioG)+')');gg.fillStyle=gr;gg.fillRect(55,28,91,75);gg.restore()}   // l'officina e' al buio
  ofNebbia(gg,s,true,dav)}   // buio e nebbia sempre sotto i personaggi
  if(!a||dav!==!!sopra)return;
  let f;if(a.giro!==undefined){const k=Math.min(9,Math.floor(a.giro)),fr=a.giro-k,i=OF_GIRO[k],kA='g'+i+(i===9&&a.vuota?'v':'m');if(k<9&&fr>0){const kB='g'+OF_GIRO[k+1]+'m',A=ofPandaMis(s,kA),B=ofPandaMis(s,kB);   // (6 dic 06:20) tra una posa e la successiva: tutte e due stirate alla stessa sagoma, che cresce piano, e la nuova affiora
      if(A&&B){const d={w:A.w+(B.w-A.w)*fr,h:A.h+(B.h-A.h)*fr};f=ofPandaAuto(gg,s,kA,1,d);ofPandaAuto(gg,s,kB,ofPasso(fr,.3,.7),{w:d.w,h:d.h,ns:true})}else f=ofPandaAuto(gg,s,kA,1)}else f=ofPandaAuto(gg,s,kA,1)}   // (6 dic 05:50) la sterzata: 7 pose (da 0 a 45 gradi) in rapida successione, come fotogrammi
  else{f=ofPandaAuto(gg,s,a.im,1-(a.mix||0));ofPandaAuto(gg,s,a.im2||a.im,a.mix||0)}   // di fronte -> di tre quarti, in dissolvenza mentre gira
  if(!dav)ofNebbia(gg,s,false);
  if(f&&a.buio>0){const {x0,y0,w,h}=f,k=(1-(a.mix||0))*(a.al===undefined?1:a.al),fd=a.im.endsWith('34d'),FA=a.giro!==undefined?[[.21,.72],[.79,.72]]:fd?[[.91,.6],[.62,.65]]:f.tq?[[.08,.6],[.38,.65]]:[[.19,.55],[.81,.55]];gg.save();gg.globalCompositeOperation='lighter';
    for(const [fx,fy] of FA){const gx=x0+fx*w,gy=y0+fy*h,r=w*(f.tq?.28:.45),A0=k*.7*Math.min(1,a.buio*3);const gr=gg.createRadialGradient(gx,gy,0,gx,gy,r);gr.addColorStop(0,'rgba(255,232,150,'+A0+')');gr.addColorStop(.5,'rgba(255,214,110,'+A0*.42+')');gr.addColorStop(1,'rgba(255,205,100,0)');gg.fillStyle=gr;gg.fillRect(gx-r,gy-r,r*2,r*2)}   // (6 dic; 8 dic: alone piu' ampio) i fari: solo un alone circolare sfumato, giallognolo, che resta finche' la Panda non e' alla luce (tolto il fascio trapezoidale)
    gg.restore()}}
function ofPandaDavanti(s){return !!(OF.pa&&s.giocatore&&OF.pa.y>s.giocatore.y)}
function ofMarcoP(gg,s){const M=s.attori.marco;if(!OF.pm||!M)return;const hm=ofMecc(s),key='cu_marco_t'+parlaF(M,OF.t,.2),im=cuImg(key);if(!(im.complete&&im.naturalWidth))return;const w=hm*im.naturalWidth/im.naturalHeight,ax=CUAX[key]===undefined?.5:CUAX[key];
  gg.save();gg.imageSmoothingEnabled=true;gg.imageSmoothingQuality='high';gg.globalAlpha=.3;gg.fillStyle='#000';gg.beginPath();gg.ellipse(M.x,M.y,5,1,0,0,Math.PI*2);gg.fill();gg.globalAlpha=1;gg.drawImage(im,M.x-w*ax,M.y-hm,w,hm);gg.restore()}
function ofSogno(gg,s){if(OF.sogno<0)return;const pl=s.giocatore;if(!pl)return;const u=OF.t-OF.sogno,a=Math.min(1,u/.4)*Math.max(0,Math.min(1,(OF.sognoFine-OF.t)/.4));if(a<=0)return;   // la nuvoletta: KITT o la DeLorean?
  const hx=pl.x,hy=pl.y-ofNickH(s,pl.y),cx=hx-22,cy=hy-17;gg.save();gg.globalAlpha=a;gg.fillStyle='#f4efe2';gg.strokeStyle='#2a2420';gg.lineWidth=.6;
  for(const [x,y,r] of [[hx-4,hy-2,1.2],[hx-8,hy-5,1.8]]){gg.beginPath();gg.arc(x,y,r,0,Math.PI*2);gg.fill();gg.stroke()}
  gg.beginPath();for(const [x,y,r] of [[cx-12,cy,7],[cx-5,cy-5,8],[cx+5,cy-5,8],[cx+12,cy,7],[cx+4,cy+5,7],[cx-5,cy+5,7]])gg.moveTo(x+r,y),gg.arc(x,y,r,0,Math.PI*2);gg.stroke();gg.fill();
  const im=u<1.75?OF_PANDA.delo:OF_PANDA.kitt;if(im.complete&&im.naturalWidth){const w=27,h=w*im.naturalHeight/im.naturalWidth;gg.imageSmoothingEnabled=true;gg.imageSmoothingQuality='high';gg.drawImage(im,cx-w/2,cy-h/2+1,w,h)}
  stella(gg,cx+12,cy-6,Math.max(0,Math.sin(OF.t*5))**4);gg.restore()}
function ofTween(o,k,v,dur){const v0=o[k],t0=performance.now();return new Promise(r=>{const iv=setInterval(()=>{const u=Math.min(1,(performance.now()-t0)/1000/dur);o[k]=v0+(v-v0)*(u<.5?2*u*u:1-2*(1-u)*(1-u));if(u>=1){clearInterval(iv);r()}},16)})}
const ofLiscio=u=>u<=0?0:u>=1?1:u*u*u*(u*(u*6-15)+10),ofPasso=(u,a,b)=>ofLiscio((u-a)/(b-a)),ofGob=(y,a,b)=>y<=a||y>=b?0:Math.sin(Math.PI*(y-a)/(b-a));
function ofUscita(dur){const a=OF.pa,t0=performance.now(),X0=a.x;return new Promise(r=>{const iv=setInterval(()=>{const q=Math.min(1,(performance.now()-t0)/1000/dur),u=ofLiscio(q);   // una sola curva, velocita' che sale e scende senza scatti
    if(u<.6){a.x=X0;a.y=89+19*(u/.6)}else{const v=(u-.6)/.4,m=1-v;a.x=m*m*X0+2*m*v*X0+v*v*87;a.y=m*m*108+2*m*v*114+v*v*120}   // (6 dic 04:50) dal lato sinistro dell'officina, dritta verso di noi, poi curva verso la strada
    a.al=ofPasso(q,0,.22);a.buio=1-ofPasso(a.y,102,107.5);   // sagoma nera finche' non spunta dalla nebbia, poi il rosso
    a.giro=9*Math.min(1,Math.max(0,(q-.5)/.26));   // (6 dic 07:20) la sterzata: i 10 fotogrammi a passo costante, circa 2 secondi
    a.inc=-.055*ofGob(a.y,112.5,117)+.03*ofGob(a.y,116.5,120);   // compare in dissolvenza ed esce dal buio; gira; il muso scende dal gradino, poi le ruote dietro
    A.setEng&&A.setEng(.55+1.05*Math.sin(Math.PI*Math.min(1,q*1.25)),true);if(q>=1){a.al=1;a.giro=9;a.inc=0;clearInterval(iv);r()}},16)})}   // rombo potente
function ofPanda(s){const p=s.giocatore,M=s.attori.marco,L=s.attori.leonardo,F={frontale:false},clip=n=>{try{A.motore.suonaClip('audio/effetti/'+n+'.mp3',.9)}catch(e){}};
  OF.fase='panda';OF.vaso='su';OF.bastone='posato';OF.ciuffo=false;OF.k.st='via';OF.lite=false;OF.ltFine=false;OF.pa=null;OF.pm=null;OF.sogno=-1;OF.sognoFine=0;OF.buioG=1;if(L)L.visibile=false;
  fadeTo(0,.9);s.occupato=true;document.getElementById('bHint').style.display='none';if(p){p.x=100;p.y=103;p.dir='S';p.state='idle'}
  s.sequenza(async()=>{await pausa(.6);await p.vaiA(176,111,false,'W');p.dir='W';await pausa(.6);
    OF.sogno=OF.t;OF.sognoFine=OF.t+99;await s.dici(p,'Quale bolide mi daranno?',F);   // Nick sogna: la DeLorean? KITT?
    await pausa(Math.max(.4,3.6-(OF.t-OF.sogno)));OF.sognoFine=OF.t+.4;await pausa(.8);
    A.musicStart&&A.musicStart('noir80',5);A.setEng&&A.setEng(.4,true);await pausa(1.2);   // nel buio un motore si accende, parte la musica
    for(const v of [1.6,.5,1.8,.6]){A.setEng&&A.setEng(v,true);await pausa(.45)}   // due sgasate
    OF.pa={x:84,y:89,im:'marco',im2:'m34',giro:0,mix:0,sb:0,buio:1,inc:0,al:0};   // la Panda, Marco al volante, sul lato sinistro dell'officina
    const sob=setInterval(()=>{if(OF.pa)OF.pa.sb=Math.sin(performance.now()/55)*.25},30);
    await ofUscita(8.5);   // compare piano piano dal buio e dalla nebbia ed esce fino alla strada
    A.setEng&&A.setEng(0,false);clearInterval(sob);OF.pa.sb=0;clip('freno_mano_r1');await pausa(.9);
    clip('sportello_apre_r1');await pausa(.4);OF.pa.vuota=true;OF.pm=true;if(M){M.x=OF.pa.x+29;M.y=117;M.dir='E'}await pausa(.5);clip('sportello_chiude_r1');await pausa(.5);
    A.musicStop&&A.musicStop(4);
    await s.dici(M,'Ecco a te!',F);
    await pausa(1.2);   // Nick e' un po' sorpreso...
    await s.dici(p,'Ehm... va bene, grazie!',F);
    await s.dici(p,'Ho bisogno anche di un\'informazione: il ristorante da Settimo, lo conoscete? Si trova per caso da queste parti?',F);
    await s.dici(M,'Dio bono, è qui vicino, non ti serve nemmeno la macchina!',F);
    await s.dici(M,'Vai verso la piazza che trovi più in fondo, piazza delle Medaglie d\'Oro, la attraversi, prosegui dritto e arrivi da Settimo!',F);
    A.musicStart&&A.musicStart('mystery',3);await pausa(1.2);   // torna l'alone di mistero
    p.dir='W';await pausa(2.4);   // Nick guarda lontano, verso la piazza
    await p.vaiA(2,109,false,'W');await pausa(.2);s.vaiScena('c2-medaglie')})}   // se ne va verso sinistra
registraScena({
  id:'c2-officina',inventario:true,sfondo:'img/scene/officina-3-senza-vaso.png',
  giocatore:'protagonista-esterno',nomeGiocatore:'NICK',partenza:{x:252,y:110,dir:'W'},
  attori:[{nome:'leonardo',etichetta:'LEONARDO',x:266,y:112,dir:'W',vel:24,k:.88},{nome:'marco',etichetta:'MARCO',x:100,y:108,dir:'E',visibile:false},{nome:'piero',etichetta:'PIERO',x:119,y:108,dir:'E',visibile:false}],
  area:[[0,101],[240,101],[240,119],[0,119]],ostacoli:[],rif:[108,1.23],audioPassi:false,ambiente:{stanza:0,vento:.15,pioggia:0,fuoco:0},suggerimento:'',senzaEtichette:true,
  punti:[
    {nome:'',rect:[59,98,21,9],cammina:{x:78,y:110,dir:'W'},visibile:()=>OF.fase==='indagine',usa:async(s,p)=>s.dici(p,'Un mucchietto di terra, strano...',{frontale:false})},   // (5 dic) terra caduta dal vaso rovesciato
    {nome:'',rect:[34,101,118,9],cammina:{x:112,y:111,dir:'W'},visibile:()=>OF.fase==='indagine',usa:async(s,p)=>s.dici(p,'Impronte di gatto, sporche d\'olio! Vanno verso il palazzo accanto.',{frontale:false})},
    {nome:'',rect:[26,46,13,13],cammina:{x:36,y:110,dir:'N'},visibile:()=>OF.fase==='indagine'&&OF.ciuffo,usa:async(s,p)=>ofCiuffo(s,p)},
    {nome:'',rect:[38,14,14,88],cammina:{x:46,y:110,dir:'N'},visibile:()=>OF.fase==='indagine',usa:async(s,p)=>s.dici(p,'Le impronte salgono sul muro, fino al balcone!',{frontale:false})},
    {nome:'',rect:[56,0,30,14],cammina:{x:68,y:110,dir:'N'},visibile:()=>OF.fase==='indagine',usa:async(s,p)=>ofVaso(s,p)},
    {nome:'',rect:[157,46,14,60],cammina:{x:160,y:110,dir:'E'},visibile:()=>OF.fase==='indagine'&&!OF.bastone,usa:async(s,p)=>{OF.bastone=true;try{A.sfx.take&&A.sfx.take()}catch(e){}await s.dici(p,'Un lungo bastone di ferro. Mi sarà utile!',{frontale:false})}}],
  entra(s){try{A.loadChar('khora')}catch(e){}OF.t=0;OF.fase='arrivo';OF.lite=true;OF.ltFine=false;OF.k={st:'nascosta',t:0,x:78,y:10.6};OF.pezzo=null;OF.vaso='giu';OF.bastone=false;OF.nposa=null;OF.p=s.giocatore;OF.ciuffo=true;OF.cu=-1;OF.cuF=-1;OF.nm=null;OF.pa=null;OF.pm=null;OF.sogno=-1;
    if(C2.panda||/[?&]panda/.test(location.search)){C2.panda=false;ofPanda(s);return}   // (6 dic) si esce dall'officina: arriva la Panda
    const p=s.giocatore,L=s.attori.leonardo,F={frontale:false};
    fadeTo(0,.9);s.occupato=true;document.getElementById('bHint').style.display='none';if(p){p.x=252;p.y=110;p.dir='W';p.state='idle'}
    s.sequenza(async()=>{await pausa(.8);
      await Promise.all([p.vaiA(150,110,false,'W'),vaiLibero(L,174,112)]);L.dir='W';p.dir='W';await pausa(.5);OF.lite=false;
      await s.dici(L,'Ecco, loro sono miei amici, ti potranno aiutare con la tua macchina. Ora devo andare! Ciao!',F);
      L.dir='E';await vaiLibero(L,266,112);L.visibile=false;await pausa(.4);p.dir='W';
      zoomCam(2.4,128,82,1.6);await pausa(1.4);const M=s.attori.marco,P=s.attori.piero;   // zoom: Nick e i due fratelli
      await s.dici(p,'Buongiorno! Mi manda Leonardo. Mi si è fusa la macchina, potete darci un\'occhiata?',F);
      await s.dici(M,'Volentieri, ma oggi non si lavora: qualcuno ci ha rubato le chiavi del ponte mobile!',F);
      await s.dici(P,'Rubate? Le hai perse te, come sempre!',F);
      await s.dici(M,'Io? Eri tu l\'ultimo a usarle!',F);
      await s.dici(p,'Calma, calma. I misteri sono il mio mestiere. Lasciate fare a me.',F);
      await s.dici(P,'Se ce le ritrovi, la macchina te l\'aggiustiamo gratis!',F);
      zoomCam(1,120,60,1.6);await pausa(1.0);OF.fase='indagine';s.occupato=false})},                           // ora si indaga
  aggiorna(s,dt){OF.t+=dt;OF.k.t+=dt;const M=s.attori.marco,P=s.attori.piero;if(M)M.visibile=false;if(P)P.visibile=false;
    if(OF.lite&&M&&P){const f=Math.floor(OF.t/1.3)%2;M.talking=f===0;P.talking=f===1}   // all'arrivo i fratelli stanno gia' litigando (gesti, senza parole)
    if(!OF.lite&&OF.ltFine!==true&&M&&P){OF.ltFine=true;M.talking=false;P.talking=false}
    const K=OF.k;if(K.st==='salta'){const u=Math.min(1,K.t/1.4),e=u<.5?2*u*u:1-2*(1-u)*(1-u);K.x=78+(90-78)*u;K.y=(K.y0||10.6)+(108-(K.y0||10.6))*e-Math.sin(u*Math.PI)*6}   // salto lento, si vede bene
    else if(K.st==='scappa'){K.x=(K.x0||90)+K.t*34;K.y=108}
    // zoom: Nick e i fratelli originali in alta risoluzione, animati mentre parlano
    window.CUP=[];const pl=s.giocatore;const z=window.__ZC&&window.__ZC.k>1.02;
    if(pl){const posaN=(OF.nm!==null&&OF.nm!==undefined)?'nm_'+OF.nm:OF.nposa!==null?'nb_'+OF.nposa:OF.bastone===true?'nb_0':null,pronta=posaN&&cuImg(posaN).complete&&cuImg(posaN).naturalWidth>0;pl.visibile=!(z||pronta)}
    if(z&&pl&&M&&P){const hm=ofMecc(s);window.CUP.push(cuQ('cu_marco_t'+parlaF(M,OF.t,.2),M.x,M.y,hm),cuQ('cu_piero_t'+parlaF(P,OF.t,.6),P.x,P.y,hm),cuQ('cu_nick_t'+parlaF(pl,OF.t,.9),pl.x,pl.y,pl.altezza()*.97))}},
  sotto(gg,s){const t=OF.t,I=OF.img;gg.save();
    if(OF.fase!=='panda'){gg.fillStyle='rgba(24,17,10,.8)';for(const [x,y,a,sc] of OF_ZAMPE)ofZampa(gg,x,y,a,sc);   // impronte di gatto sporche d'olio (a caso risolto non servono piu')
    ofTerra(gg)}   // (5 dic) mucchietto di terra sul marciapiede, sotto il vaso
    // ciuffo di pelo impigliato sulla targhetta del 42 (finche' Nick non lo prende): luccica come le chiavi nella pozzanghera
    if(OF.ciuffo){gg.save();stella(gg,40.5,51.5,Math.max(0,Math.sin(t*2.6))**6);gg.restore();ofCiuffoTarga(gg)}
    gg.restore();
    // Khora dietro il vaso, poi il vaso (rovesciato o rimesso in piedi)
    const K=OF.k,kh=()=>{if(K.st==='nascosta'||K.st==='dorme')ofKhora(gg,'sleep_curled',K.x,K.y,false,OF_KSB);else if(K.st==='sveglia'){ofKhora(gg,K.t<.8?'stretch':'loaf',K.x,K.y,false,OF_KSB);ofPezzo(gg,K.x+5.3,K.y-5,t)}};
    if(OF.vaso==='giu')kh();   // nascosta DIETRO il vaso rovesciato; col vaso in piedi si vede accanto
    if(OF.vaso==='giu'&&I.vgiu.complete&&I.vgiu.naturalWidth){const w=22,h=w*I.vgiu.naturalHeight/I.vgiu.naturalWidth;gg.save();gg.imageSmoothingEnabled=true;gg.drawImage(I.vgiu,59,10.8-h,w,h);gg.restore()}
    else if(OF.vaso==='su'&&I.vsu.complete)gg.drawImage(I.vsu,58,0,19,13.5);
    if(OF.vaso==='su')kh();
    if(I.ring.complete&&I.ring.naturalWidth){gg.save();gg.imageSmoothingEnabled=false;gg.drawImage(I.ring,56,0,32,13.5);gg.restore()}   // la ringhiera sta DAVANTI al vaso e a Khora
    if(K.st==='ringhiera'){ofKhora(gg,'front',K.x,K.y,false,OF_KSC);ofPezzo(gg,K.x,K.y-8,t);stella(gg,K.x+1.5,K.y-9.5,Math.max(0,Math.sin(t*5))**4)}   // seduta sul cornicione davanti alla ringhiera: si vede bene
    // il bastone appoggiato al pilastro accanto al portone (lungo: arriva davvero al balcone)
    if((!OF.bastone||OF.bastone==='posato')&&I.bast.complete&&I.bast.naturalWidth){const h=(CUAX.bastone_nick||1.38)*ofNickH(s,105)*.97,w=h*I.bast.naturalWidth/I.bast.naturalHeight;gg.save();gg.imageSmoothingEnabled=true;gg.drawImage(I.bast,164-w/2,105-h,w,h);gg.restore()}
    if(OF.fase==='panda'){ofPandaDisegna(gg,s,false);if(!ofPandaDavanti(s))ofMarcoP(gg,s)}
    // i due meccanici (se non c'e' lo zoom)
    const M=s.attori.marco,P=s.attori.piero;if(!(window.__ZC&&window.__ZC.k>1.02)&&M&&P){const hm=ofMecc(s);
      for(const [a,n,sd] of [[M,'marco',.2],[P,'piero',.6]]){if(OF.fase==='panda')continue;const key='cu_'+n+'_t'+parlaF(a,t,sd),im=cuImg(key);if(!(im.complete&&im.naturalWidth))continue;const w=hm*im.naturalWidth/im.naturalHeight,ax=CUAX[key]===undefined?.5:CUAX[key];
        gg.save();gg.imageSmoothingEnabled=true;gg.imageSmoothingQuality='high';gg.globalAlpha=.3;gg.fillStyle='#000';gg.beginPath();gg.ellipse(a.x,a.y,5,1,0,0,Math.PI*2);gg.fill();gg.globalAlpha=1;gg.drawImage(im,a.x-w*ax,a.y-hm,w,hm);gg.restore()}}
    if(OF.pezzo)ofPezzo(gg,OF.pezzo.x,OF.pezzo.y-.6,t)},
  sopra(gg,s){const K=OF.k,t=OF.t,pl=s.giocatore;if(OF.fase==='panda'&&ofPandaDavanti(s)){ofPandaDisegna(gg,s,true);ofMarcoP(gg,s)}ofSogno(gg,s);   // la Panda (e Marco) davanti a Nick quando e' piu' vicina
    if(OF.cu>=0&&OF.img.ciuffo.complete){const a=Math.min(1,(t-OF.cu)/.22)*(OF.cuF>=0?Math.max(0,1-(t-OF.cuF)/.3):1),w=64,x=(W-w)/2,y=(H-w)/2-4;   // primo piano, come gli altri oggetti
      gg.save();gg.globalAlpha=.82*a;gg.fillStyle='#05070c';gg.fillRect(0,0,W,H);gg.globalAlpha=a;gg.fillStyle='#d8cfb0';gg.fillRect(x-3,y-3,w+6,w+6);gg.fillStyle='#1c130d';gg.fillRect(x-2,y-2,w+4,w+4);gg.imageSmoothingEnabled=true;gg.imageSmoothingQuality='high';gg.drawImage(OF.img.ciuffo,x,y,w,w);gg.restore()}
    const posa=(n,flip,cima)=>{const im=cuImg(n);if(!(im.complete&&im.naturalWidth)||!pl)return;const hb=ofNickH(s,pl.y)*.97,h=hb*(CUAX[n+'_h']||1),w=h*im.naturalWidth/im.naturalHeight,ax=CUAX[n]===undefined?.5:CUAX[n],x0=pl.x-w*ax,y0=pl.y-h,mf=CUAX[n+'_mani'];
      gg.save();gg.imageSmoothingEnabled=true;gg.imageSmoothingQuality='high';if(flip){gg.translate(pl.x*2,0);gg.scale(-1,1)}
      if(cima!==undefined&&mf!==undefined){const ih=im.naturalHeight,ym=y0+mf*h;gg.drawImage(im,0,mf*ih,im.naturalWidth,ih*(1-mf),x0,ym,w,h*(1-mf));gg.drawImage(im,0,0,im.naturalWidth,mf*ih,x0,cima,w,ym-cima)}   // il bastone si allunga fino al balcone
      else gg.drawImage(im,x0,y0,w,h);gg.restore()};
    if(OF.nm!==null&&OF.nm!==undefined)posa('nm_'+OF.nm,false);                                              // Nick prende il ciuffo dal muro
    else if(OF.nposa!==null)posa('nb_'+OF.nposa,false,OF.nposa===3?2:OF.nposa===4?3:undefined);            // Nick alza/spinge il bastone (lo impugna davvero)
    else if(OF.bastone===true&&pl){const n=pl.dir==='N'?'nb_5':pl.state==='walk'?'nw_'+(Math.floor(((pl.fase%1)+1)%1*8)%8):'nb_0';posa(n,pl.dir==='W')}   // lo porta in mano
    if(K.st==='salta'){const u=Math.min(1,K.t/1.4),sc=OF_KSB+(OF_KSC-OF_KSB)*u;ofKhora(gg,K.t<1.1?'jump':'pounce_crouch',K.x,K.y,false,sc);ofPezzo(gg,K.x+4.5*sc/OF_KSC,K.y-3.6*sc/OF_KSC,t)}
    else if(K.st==='saluta')ofKhora(gg,'front',K.x,K.y,false)   // frontale, mentre miagola
    else if(K.st==='scappa'){const fr=['walk1','walk2','walk3','walk4','walk5','walk6'][Math.floor(K.t*9)%6];ofKhora(gg,fr,K.x,K.y,false)}}   // verso destra
});

/* ---------------- (5 dic) DENTRO L'OFFICINA: l'armadietto degli attrezzi chiuso col lucchetto a combinazione.
   I fratelli non ricordano la combinazione: Piero l'ha scritta in giro per l'officina, una cifra per posto, con i puntini per l'ordine.
   Cifre: pilastro di sinistra 7 (2 puntini), cassettiera blu 4 (1 puntino), pilastro di destra 2 (3 puntini) -> 4 7 2.
   Primo piano del lucchetto: tre rotelle, tocco in alto = +1, in basso = -1; giusta = si apre (scatto). Fuori dal lucchetto = si chiude il primo piano. ---------------- */
const LK={t:0,fase:'arrivo',on:false,a:0,cif:[0,0,0],rot:[0,0,0],aperto:false,tA:-1,giusto:[4,7,2],
  img:{chiuso:mkImg('img/emb/lucchetto_chiuso_r1.png'),aperto:mkImg('img/emb/lucchetto_aperto_r1.png')}};
window.__LK=LK;
const LK_SEGNI=[   // (5 dic, quarte correzioni) cifre scritte A MANO, visibili ma mimetizzate, di misure diverse, senza toccare niente
  {d:4,n:1,x:57.6,y:51,k:1.05,tipo:'pennarello',col:'rgba(40,32,36,.42)'},   // media, in alto sul pilastro di sinistra, a pennarello sbiadito
  {d:7,n:2,x:216.6,y:86,k:.7,tipo:'pennarello',col:'rgba(52,40,46,.5)'},     // piccola, in basso sul pilastro di destra (accanto alla coda di KITT)
  {d:2,n:3,x:121,y:103.5,k:2.6,terra:true,tipo:'gesso',col:'rgba(214,206,196,.3)'}];   // grande, col gesso SUL PAVIMENTO (schiacciata dalla prospettiva), tra le macchie del cemento
const LK_AUTO=[{n:'delorean',x:96,y:88,ru:1.94,flip:false,img:mkImg('img/emb/delorean_34_r1.png')},   // (5 dic) sul ponte mobile (a terra), il muso verso destra ben visibile
  {n:'kitt',x:182,y:93,ru:2.19,flip:true,led:[.773,.8915,.5164,.5559],img:mkImg('img/emb/kitt_34_r1.png')}];   // (5 dic) a terra nel rettangolo giallo, muso a sinistra col led libero; la coda passa dietro il pilastro di destra
const LK_DAVANTI=[[61.6,75,16.8,17.6],[212,30,10.4,82]];   // pezzi dello sfondo DAVANTI alle auto: la cassettiera blu (coda della DeLorean) e il pilastro di destra (coda di KITT)
const LK_BG=mkImg('img/scene/officina-4.png');
const LK_FONT={5:['111','100','111','001','111'],2:['111','001','111','100','111'],4:['101','101','111','001','001'],7:['111','001','010','010','010']};
const LK_FIN=[.185,.552,.83,.758],LK_FINA=[.125,.603,.602,.79];   // finestra delle rotelle nelle immagini del lucchetto chiuso / aperto (frazioni x0,y0,x1,y1)
const LK_TRATTI={4:[[[2.3,0],[.1,3.3],[3.1,3.25]],[[2.25,1.3],[2.35,5.1]]],7:[[[0,.35],[1.4,.15],[2.95,.05],[1.9,2.2],[1.2,5]],[[.9,2.6],[2.4,2.45]]],2:[[[.15,1.2],[.6,.25],[1.6,-.05],[2.6,.4],[2.7,1.4],[1.9,2.7],[.1,4.9],[1.5,4.75],[3.1,4.85]]]};   // cifre scritte a mano (tratti)
function lkSegno(gg,g){if(!g.col)return;const k=g.k||.9,tr=LK_TRATTI[g.d];let q=g.d*13+7;const rnd=()=>((q=(q*9301+49297)%233280)/233280-.5);   // pennarello: tratto pieno e tondo; gesso: piu' passate sottili e granulose
  gg.save();if(g.terra){gg.translate(g.x-1.5*k,g.y-2.5*k*.34);gg.scale(k,k*.34);gg.transform(1,0,-.35,1,1.5,0)}else{gg.translate(g.x-1.5*k,g.y-2.5*k);gg.scale(k,k);gg.transform(1,0,-.14,1,.5,0)}gg.strokeStyle=g.col;gg.fillStyle=g.col;gg.lineCap='round';gg.lineJoin='round';
  const pass=g.tipo==='gesso'?3:1;for(let p=0;p<pass;p++){gg.lineWidth=g.tipo==='gesso'?.42:.62;gg.globalAlpha=g.tipo==='gesso'?.62:1;const ox=g.tipo==='gesso'?rnd()*.3:0,oy=g.tipo==='gesso'?rnd()*.3:0;
    for(const t of tr){gg.beginPath();t.forEach(([x,y],i)=>{const X=x+ox+rnd()*.12,Y=y+oy+rnd()*.12;i?gg.lineTo(X,Y):gg.moveTo(X,Y)});gg.stroke()}
    for(let i=0;i<g.n;i++){gg.beginPath();gg.arc(1.5-(g.n-1)*.6+i*1.2+rnd()*.15+ox,7+rnd()*.2+oy,.4,0,Math.PI*2);gg.fill()}}
  gg.restore()}
function lkBox(ap){const c=LK.img.chiuso,o=LK.img.aperto,ih=92,iw=c.naturalWidth?ih*c.naturalWidth/c.naturalHeight:62,b={x:(W-iw)/2,y:(H-ih)/2+4,w:iw,h:ih};   // il corpo resta della stessa misura quando l'arco si apre
  if(!ap)return b;const h=104,w=o.naturalWidth?h*o.naturalWidth/o.naturalHeight:86;return {x:b.x,y:b.y+ih-h,w,h}}
function lkRotelle(gg,b,F,fisse){const fx0=b.x+F[0]*b.w,fx1=b.x+F[2]*b.w,fy0=b.y+F[1]*b.h,fy1=b.y+F[3]*b.h,cw=(fx1-fx0)/3,ch=fy1-fy0;
  for(let i=0;i<3;i++){const x0=fx0+i*cw;gg.save();gg.beginPath();gg.rect(x0+.5,fy0,cw-1,ch);gg.clip();
    const gr=gg.createLinearGradient(0,fy0,0,fy1);gr.addColorStop(0,'#14110e');gr.addColorStop(.5,'#6a6156');gr.addColorStop(1,'#14110e');gg.fillStyle=gr;gg.fillRect(x0,fy0,cw,ch);
    gg.fillStyle='rgba(0,0,0,.25)';for(let k=0;k<ch;k+=2.2)gg.fillRect(x0,fy0+k,cw,.5);   // zigrinatura
    const o=fisse?0:LK.rot[i]*ch*.5,sc=Math.max(1,Math.round(ch/8)),cur=fisse?LK.giusto[i]:LK.cif[i];
    for(const d of [-1,0,1]){const v=(cur-d+10)%10,yy=(fy0+fy1)/2+d*ch*.55+o;gg.globalAlpha=LK.a*(d===0?1:.35);A.txt(String(v),x0+cw/2-sc*1.5,yy-sc*2.5,'#f4e8c8',sc)}
    gg.globalAlpha=LK.a;gg.fillStyle='rgba(0,0,0,.6)';gg.fillRect(x0,fy0,1,ch);gg.fillRect(x0+cw-1,fy0,1,ch);gg.restore()}
  return {fx0,fx1,fy0,fy1,cw}}
function lkRuota(i,d){if(LK.aperto)return;LK.cif[i]=(LK.cif[i]+d+10)%10;LK.rot[i]=-d;try{A.sfx.plic()}catch(e){}
  if(LK.cif.every((v,j)=>v===LK.giusto[j])){LK.aperto=true;LK.tA=LK.t;try{A.sfx.take&&A.sfx.take()}catch(e){}}}
/* (6 dic) ENIGMA 3 - LA PARETE DEGLI ATTREZZI, versione difficile (dentro l'officina, dopo il lucchetto).
   Niente sagome: sul pannello ci sono solo 10 ganci a distanze irregolari per 8 attrezzi (2 restano vuoti). All'inizio si vede per 5 s la FOTO (polaroid) di come Piero tiene la parete,
   poi resta piccola appuntata in alto a destra: toccarla la riapre per 2,5 s ma costa 6 s di tempo.
   Gli attrezzi si appendono a qualunque gancio (e si possono staccare e spostare); il controllo arriva solo a parete PIENA:
   quelli giusti restano (bloccati), quelli sbagliati cadono giu' con il suono di errore. Le 5 chiavi sono uguali e cambiano solo di misura.
   Tempo 60 s: allo scadere cade tutto, si rivede la foto e si ricomincia (solo suoni, niente scritte).
   Fogli: sprite oggetti/fogli generati/attrezzi-parete-r1.png, parete-forata-r1.png; ritaglio con _strumenti/officina_attrezzi.py. Prova diretta: ?c2-officina-dentro&attrezzi */
const AT_NOMI=['chiave1','chiave2','chiave3','chiave4','chiave5','martello','cacciavite','pinza'];
const AT={on:false,a:0,T:60,tempo:60,stato:'gioca',tS:0,fl:0,esito:false,drag:null,att:[],sag:{},foto:0,
  img:Object.fromEntries(AT_NOMI.map(n=>[n,mkImg('img/emb/attrezzo_'+n+'_r1.png')]))};
const AT_BG=mkImg('img/scene/parete-attrezzi.png');window.__AT=AT;
const AT_ORD=['chiave3','martello',null,'chiave1','chiave5','pinza','chiave2',null,'cacciavite','chiave4'];   // la parete giusta, gancio per gancio (da sinistra); null = gancio che resta vuoto
const AT_HX=[20,44,64,80,98,120,142,158,174,198];   // 10 ganci a distanze irregolari per 8 attrezzi
const AT_RIGHE=[['chiave5','cacciavite','chiave2','pinza'],['martello','chiave1','chiave4','chiave3']];   // come stanno sparsi in basso
const AT_TOP=13,AT_RY=[84,104],AT_MINI={x:212,y:.5,w:24,h:15};   // la foto piccola appuntata in alto a destra
function atDim(n){const im=AT.img[n];return im.naturalWidth?{w:im.naturalWidth/2,h:im.naturalHeight/2}:{w:10,h:44}}
function atPos(i,n){return {x:AT_HX[i],y:AT_TOP+atDim(n).h/2}}   // l'attrezzo n appeso al gancio i
function atSag(n,col){const k=n+col;if(AT.sag[k])return AT.sag[k];const im=AT.img[n];if(!im.naturalWidth)return null;
  const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext('2d');x.drawImage(im,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,c.width,c.height);return AT.sag[k]=c}
function atReset(){AT.att=[];for(let r=0;r<2;r++){const row=AT_RIGHE[r],gap=6,tot=row.reduce((a,n)=>a+atDim(n).h,0)+gap*(row.length-1);let x=(W-tot)/2;
    row.forEach((n,k)=>{const d=atDim(n),cx=x+d.h/2,rot=(k%2?-1:1)*Math.PI/2+((k*7+r*3)%5-2)*.04;AT.att.push({n,cx,cy:AT_RY[r],rot,hx:cx,hy:AT_RY[r],hr:rot,su:-1,ok:false,vy:0});x+=d.h+gap})}
  AT.tempo=AT.T;AT.stato='gioca';AT.tS=0;AT.drag=null;AT.foto=5}
function atColpito(t,x,y){const d=atDim(t.n),c=Math.cos(-t.rot),s=Math.sin(-t.rot),dx=x-t.cx,dy=y-t.cy,lx=dx*c-dy*s,ly=dx*s+dy*c;return Math.abs(lx)<d.w/2+2.5&&Math.abs(ly)<d.h/2+2.5}
function atGancioVicino(t){const top=t.cy-atDim(t.n).h/2;if(top>AT_TOP+16||top<AT_TOP-14)return -1;let b=-1,bd=13;for(let i=0;i<AT_HX.length;i++){if(AT.att.some(q=>q!==t&&q.su===i))continue;const dx=Math.abs(t.cx-AT_HX[i]);if(dx<bd){bd=dx;b=i}}return b}
function atDisegna(gg,n,cx,cy,rot,col,k){const im=col?atSag(n,col):AT.img[n];if(!im||!(im.width||im.naturalWidth))return;const d=atDim(n);k=k||1;gg.save();gg.translate(cx,cy);gg.rotate(rot);gg.drawImage(im,-d.w*k/2,-d.h*k/2,d.w*k,d.h*k);gg.restore()}
function atDentroFoto(x,y){const m=AT_MINI;return x>m.x-3&&x<m.x+m.w+3&&y>m.y-3&&y<m.y+m.h+3}
function atGiu(s,x,y){if(AT.a<1)return;if(AT.foto>0){if(AT.foto<4.2)AT.foto=0;return}   // la foto aperta si chiude toccando
  if(AT.stato!=='gioca')return;
  if(atDentroFoto(x,y)){AT.foto=2.5;AT.tempo=Math.max(.5,AT.tempo-6);A.sfx.plic();return}   // riguardare la foto costa tempo
  for(let i=AT.att.length-1;i>=0;i--){const t=AT.att[i];if(t.ok)continue;if(atColpito(t,x,y)){AT.att.splice(i,1);AT.att.push(t);AT.drag=t;t.su=-1;t.giu=false;t.cx=x;t.cy=y-6;A.sfx.plic();return}}}
function atMuovi(s,x,y){const t=AT.drag;if(!t)return;t.cx=Math.max(4,Math.min(W-4,x));t.cy=Math.max(4,Math.min(H-4,y-6))}
function atSu(s,x,y){const t=AT.drag;AT.drag=null;if(!t||AT.stato!=='gioca')return;const i=atGancioVicino(t);if(i<0)return;
  t.su=i;A.sfx.thud();if(AT.att.every(q=>q.su>=0)){AT.stato='verifica';AT.tS=0}}   // parete piena: si controlla
function atAggiorna(s,dt){if(AT.on)AT.a=Math.min(1,AT.a+dt/.35);else AT.a=Math.max(0,AT.a-dt/.35);if(AT.a<=0)return;AT.fl=Math.max(0,AT.fl-dt*1.4);
  if(AT.foto>0&&AT.a>=1){AT.foto=Math.max(0,AT.foto-dt)}
  else if(AT.stato==='gioca'&&AT.on&&AT.a>=1){AT.tempo-=dt;if(AT.tempo<=0){AT.tempo=0;AT.stato='crollo';AT.tS=0;AT.drag=null;AT.fl=1;AT.esito=false;A.sfx.no();for(const t of AT.att)if(t.su>=0){t.vy=-20-Math.random()*30;t.giu=true}}}
  for(const t of AT.att){if(t===AT.drag){t.rot+=(0-t.rot)*Math.min(1,dt*14);continue}
    if(t.giu){t.vy+=320*dt;t.cy+=t.vy*dt;t.rot+=dt*(t.n.length%2?3:-3);if(AT.stato!=='crollo'&&t.cy>H+30){t.giu=false;t.cx=t.hx;t.cy=t.hy-60;t.rot=t.hr}continue}
    let tx=t.hx,ty=t.hy,tr=t.hr;if(t.su>=0){const p=atPos(t.su,t.n);tx=p.x;ty=p.y;tr=0}const k=Math.min(1,dt*(t.su>=0?22:10));t.cx+=(tx-t.cx)*k;t.cy+=(ty-t.cy)*k;t.rot+=(tr-t.rot)*k}
  if(AT.stato==='verifica'){AT.tS+=dt;if(AT.tS>.7){let sb=0;for(const t of AT.att){if(AT_ORD[t.su]===t.n)t.ok=true;else{sb++;t.su=-1;t.vy=-15;t.giu=true}}   // gli sbagliati cadono
      if(sb){AT.stato='gioca';A.sfx.no()}else{AT.stato='fatto';AT.tS=0;AT.fl=1;AT.esito=true;try{A.sfx.take()}catch(e){}}}}
  if(AT.stato==='crollo'){AT.tS+=dt;if(AT.tS>1.1){atReset();A.sfx.thud()}}
  if(AT.stato==='fatto'){AT.tS+=dt;if(AT.tS>1.6&&AT.on){AT.on=false;s.sequenza(()=>atFinale(s))}}}
function atFoto(gg,x,y,w,rot){const h=w*.5,bo=Math.max(1,w*.045),bb=bo*2;gg.save();gg.translate(x+w/2,y+(h+bo+bb)/2);gg.rotate(rot||0);gg.translate(-w/2,-(h+bo+bb)/2);   // la polaroid della parete in ordine
  gg.fillStyle='rgba(0,0,0,.4)';gg.fillRect(bo*.6,bo*.8,w+bo*2,h+bo+bb);gg.fillStyle='#ece6d6';gg.fillRect(-bo,-bo,w+bo*2,h+bo+bb);
  gg.save();gg.beginPath();gg.rect(0,0,w,h);gg.clip();gg.scale(w/W,h/H);if(AT_BG.naturalWidth)gg.drawImage(AT_BG,0,0,W,H);
  atGanci(gg,-1);for(let i=0;i<AT_ORD.length;i++){const n=AT_ORD[i];if(!n)continue;const p=atPos(i,n);atDisegna(gg,n,p.x,p.y,0)}gg.fillStyle='rgba(255,226,170,.12)';gg.fillRect(0,0,W,H);gg.restore();gg.restore()}
function atGanci(gg,vic){for(let i=0;i<AT_HX.length;i++){const x=AT_HX[i];gg.fillStyle=i===vic?'#e8dcc0':'#14161c';gg.fillRect(x-1.2,AT_TOP-2.6,2.4,2.4);gg.fillStyle='#8d92a0';gg.fillRect(x-1.2,AT_TOP-2.6,2.4,.6)}}   // i ganci
function atSopra(gg,s){if(AT.a<=0)return;const t=LK.t;gg.save();gg.globalAlpha=AT.a;gg.fillStyle='#05070c';gg.fillRect(0,0,W,H);
  gg.imageSmoothingEnabled=true;gg.imageSmoothingQuality='high';if(AT_BG.complete&&AT_BG.naturalWidth)gg.drawImage(AT_BG,0,0,W,H);
  gg.fillStyle='rgba(6,8,14,.42)';gg.fillRect(10,74,220,35);gg.fillStyle='#4a2a12';gg.fillRect(10,73,220,1.6);gg.fillStyle='#9a6a30';gg.fillRect(10,73,220,.5);   // la parte bassa del pannello, dove sono sparsi gli attrezzi
  const vic=AT.drag?atGancioVicino(AT.drag):-1;
  atGanci(gg,vic);
  for(const q of AT.att){if(q===AT.drag)continue;gg.globalAlpha=AT.a*.45;atDisegna(gg,q.n,q.cx+1.2,q.cy+1.4,q.rot,'#000');gg.globalAlpha=AT.a;atDisegna(gg,q.n,q.cx,q.cy,q.rot)}
  if(AT.drag){const q=AT.drag;gg.globalAlpha=AT.a*.4;atDisegna(gg,q.n,q.cx+3,q.cy+4,q.rot,'#000',1.04);gg.globalAlpha=AT.a;atDisegna(gg,q.n,q.cx,q.cy,q.rot,null,1.04)}   // l'attrezzo in mano, un po' sollevato
  const f=AT.tempo/AT.T,bw=180,bx=20;gg.fillStyle='rgba(0,0,0,.65)';gg.fillRect(bx-1,2,bw+2,4);   // il tempo
  const rr=Math.round(240-60*f),gv=Math.round(70+150*f);gg.fillStyle=f<.22&&AT.stato==='gioca'&&Math.sin(t*14)>0?'#ff3a2a':'rgb('+rr+','+gv+',60)';gg.fillRect(bx,3,bw*f,2);
  const m=AT_MINI;atFoto(gg,m.x,m.y,m.w*.92,-.07);gg.fillStyle='#c23a2a';gg.fillRect(m.x+m.w*.44,m.y,1.4,1.4);   // la foto appuntata (puntina rossa)
  if(AT.foto>0){const k=Math.min(1,AT.foto/.25);gg.globalAlpha=AT.a*.7*k;gg.fillStyle='#05070c';gg.fillRect(0,0,W,H);gg.globalAlpha=AT.a*k;atFoto(gg,28,6,184,-.02)}   // la foto ingrandita
  if(AT.fl>0){gg.globalAlpha=Math.min(.4,AT.fl*.45)*AT.a;gg.fillStyle=AT.esito?'#9dff9d':'#ff5a40';gg.fillRect(0,0,W,H)}
  gg.restore()}
function atApri(){atReset();AT.on=true;AT.a=0;AT.fl=0}
async function atFinale(s){const p=s.giocatore,M=s.attori.marco,P=s.attori.piero,F={frontale:false};s.occupato=true;await pausa(.8);p.dir='S';
  await s.dici(p,'Ogni attrezzo al suo posto.',F);
  await s.dici(M,'Però! Ci sai fare davvero.',F);
  await s.dici(P,'Allora al lavoro: la tua macchina è in buone mani!',F);
  await s.dici(M,'Bene! Ora possiamo riparare la tua macchina. Dov\'è?',F);   // (6 dic) testo di Graziano
  await s.dici(p,'È al campo di basket.',F);
  M.dir='E';P.dir='E';await Promise.all([ofTween(M,'x',M.x+9,1.1),ofTween(P,'x',P.x+9,1.1)]);   // i fratelli si avviano verso l'uscita
  await s.dici(p,'Aspettate! Io ora sono a piedi, come faccio?',F);
  await pausa(.3);
  await s.dici(P,'Non c\'è problema, ti diamo noi un\'auto sostitutiva! Aspettaci qui fuori.',F);
  await p.vaiA(236,110,false,'E');C2.panda=true;s.vaiScena('c2-officina')}
async function lkFinale(s){const p=s.giocatore,M=s.attori.marco,P=s.attori.piero,F={frontale:false};s.occupato=true;await pausa(1.3);LK.on=false;LK.fase='aperto';await pausa(.5);
  await s.dici(p,'Quattro, sette, due. Aperto!',F);
  await s.dici(M,'Grande! Adesso abbiamo gli attrezzi per la tua macchina.',F);
  await s.dici(P,'La prossima volta la scrivo su un foglio... e il foglio lo metto nell\'armadietto!',F);
  await s.dici(M,'Aspetta, prima di mettere le mani sulla tua macchina... vediamo se ci sai fare.',F);
  await s.dici(P,'Rimetti gli attrezzi sulla parete, ognuno nella sua sagoma. E sbrigati!',F);
  await p.vaiA(110,95,false,'N');p.dir='N';await pausa(.4);atApri()}   // (4 dic) poi l'enigma 3, la parete degli attrezzi
registraScena({
  id:'c2-officina-dentro',inventario:true,sfondo:'img/scene/officina-4.png',
  giocatore:'protagonista-esterno',nomeGiocatore:'NICK',partenza:{x:236,y:110,dir:'W'},
  attori:[{nome:'marco',etichetta:'MARCO',x:22,y:106,dir:'E',visibile:false},{nome:'piero',etichetta:'PIERO',x:40,y:108,dir:'W',visibile:false}],
  area:[[14,93],[208,93],[214,104],[236,104],[236,119],[10,119]],ostacoli:[],orizzonte:58,rif:[100,1.41],audioPassi:false,ambiente:{stanza:.4,vento:0,pioggia:0,fuoco:0},suggerimento:'',senzaEtichette:true,
  punti:[
    {nome:'',rect:[125,61,17,21],cammina:{x:133,y:94,dir:'N'},visibile:()=>LK.fase==='indaga',usa:async(s,p)=>{p.dir='N';await pausa(.3);LK.on=true;LK.a=0}}],
  get muovi(){return AT.on?atMuovi:undefined},get su(){return AT.on?atSu:undefined},
  get giu(){return AT.on?atGiu:LK.on?((s,x,y)=>{if(LK.aperto)return;const b=lkBox();if(x<b.x-4||x>b.x+b.w+4||y<b.y-4||y>b.y+b.h+4){LK.on=false;return}
    const fx0=b.x+LK_FIN[0]*b.w,fx1=b.x+LK_FIN[2]*b.w,fy0=b.y+LK_FIN[1]*b.h,fy1=b.y+LK_FIN[3]*b.h,cy=(fy0+fy1)/2;if(x<fx0-3||x>fx1+3)return;
    const i=Math.max(0,Math.min(2,Math.floor((x-fx0)/((fx1-fx0)/3))));lkRuota(i,y<cy?1:-1)}):undefined},
  entra(s){LK.t=0;LK.fase='arrivo';LK.on=false;LK.cif=[0,0,0];LK.rot=[0,0,0];LK.aperto=false;LK.tA=-1;
    const p=s.giocatore,M=s.attori.marco,P=s.attori.piero,F={frontale:false};
    fadeTo(0,.9);s.occupato=true;document.getElementById('bHint').style.display='none';if(p){p.x=236;p.y=110;p.dir='W';p.state='idle'}
    AT.on=false;AT.a=0;if(/[?&]attrezzi/.test(location.search)){LK.fase='aperto';LK.aperto=true;if(p){p.x=110;p.y=95;p.dir='N'}s.sequenza(async()=>{await pausa(.8);atApri()});return}   // prova diretta dell'enigma 3
    s.sequenza(async()=>{await pausa(.6);await p.vaiA(74,108,false,'W');p.dir='W';await pausa(.4);
      await s.dici(M,'Ecco la nostra officina! Per la tua macchina ci servono gli attrezzi buoni.',F);
      await s.dici(P,'Sono nell\'armadietto rosso... chiuso col lucchetto. E la combinazione chi se la ricorda?',F);
      await s.dici(M,'L\'hai scritta tu, in giro per l\'officina! Una cifra per posto.',F);
      await s.dici(P,'Ma dove le ho scritte... non lo so più!',F);
      await s.dici(p,'Lasciate fare a me.',F);
      LK.fase='indaga';s.occupato=false})},
  aggiorna(s,dt){LK.t+=dt;atAggiorna(s,dt);for(let i=0;i<3;i++)LK.rot[i]*=Math.pow(.0005,dt);if(LK.on)LK.a=Math.min(1,LK.a+dt/.22);
    const M=s.attori.marco,P=s.attori.piero;if(M)M.visibile=false;if(P)P.visibile=false;
    if(LK.on&&LK.aperto&&LK.fase==='indaga'){LK.fase='apre';s.sequenza(()=>lkFinale(s))}},
  sotto(gg,s){const t=LK.t;gg.save();
    for(const c of LK_AUTO){const im=c.img;if(!(im.complete&&im.naturalWidth))continue;const w=c.ru*ofNickH(s,c.y),h=w*im.naturalHeight/im.naturalWidth,x0=c.x-w/2,y0=c.y-h,ly0=y0-(c.su||0);   // (5 dic) stessa proporzione della 164 approvata (larga 2,1 volte l'altezza dell'uomo alla stessa profondita'): DeLorean 4,2 m -> 1,94, KITT 4,9 m -> 2,26
      gg.save();gg.globalAlpha=.35;gg.fillStyle='#000';gg.beginPath();gg.ellipse(c.x,c.y-1,w*.5,w*.06,0,0,Math.PI*2);gg.fill();gg.globalAlpha=1;
      if(c.su){gg.fillStyle='#1a1d26';gg.fillRect(c.x-w*.36,c.y-c.su-1,w*.72,1.2);gg.fillStyle='#2c3f8a';gg.fillRect(c.x-w*.33,c.y-c.su+.2,2,1);gg.fillRect(c.x+w*.33-2,c.y-c.su+.2,2,1)}   // bracci del ponte sotto la DeLorean
      if(c.flip){gg.translate(c.x*2,0);gg.scale(-1,1)}gg.imageSmoothingEnabled=true;gg.imageSmoothingQuality='high';gg.drawImage(im,x0,y0-(c.su||0),w,h);
      if(c.led){const lx0=x0+c.led[0]*w,lx1=x0+c.led[1]*w,ly=ly0+(c.led[2]+c.led[3])/2*h,lh=Math.max(.7,(c.led[3]-c.led[2])*h),u=(1-Math.cos(t*Math.PI*2/1.6))/2,px=lx0+(lx1-lx0)*u;   // il led di KITT: va e torna
        gg.globalCompositeOperation='lighter';for(let k=0;k<6;k++){const q=Math.max(0,Math.min(1,u-k*.035*Math.sign(Math.sin(t*Math.PI*2/1.6)))),xx=lx0+(lx1-lx0)*q;gg.fillStyle='rgba(255,'+(k?20:90)+',20,'+(.85-k*.13)+')';gg.fillRect(xx-.7,ly-lh/2,1.4,lh)}
        gg.fillStyle='rgba(255,40,20,.18)';gg.beginPath();gg.ellipse(px,ly,3,1.6,0,0,Math.PI*2);gg.fill()}
      gg.restore()}
    if(LK_BG.complete&&LK_BG.naturalWidth){gg.save();gg.imageSmoothingEnabled=false;for(const [x,y,w,h] of LK_DAVANTI)gg.drawImage(LK_BG,x*2,y*2,w*2,h*2,x,y,w,h);gg.restore()}
    for(const g of LK_SEGNI)lkSegno(gg,g);
    if(LK.fase!=='aperto'){gg.fillStyle='#2a2a30';gg.fillRect(133.2,67.2,.5,1.6);gg.fillStyle='#b8862e';gg.fillRect(132.7,68.5,1.8,2);gg.fillStyle='#e8c46a';gg.fillRect(132.9,68.7,.6,.8);   // il lucchetto sull'armadietto
      stella(gg,134.2,68.6,Math.max(0,Math.sin(t*2.4))**6)}
    gg.restore();
    const M=s.attori.marco,P=s.attori.piero;if(M&&P)for(const [a,n,sd] of [[M,'marco',.2],[P,'piero',.6]]){const hm=ofNickH(s,a.y)*.93,key='cu_'+n+'_t'+parlaF(a,t,sd),im=cuImg(key);if(!(im.complete&&im.naturalWidth))continue;const w=hm*im.naturalWidth/im.naturalHeight,ax=CUAX[key]===undefined?.5:CUAX[key];
      gg.save();gg.imageSmoothingEnabled=true;gg.imageSmoothingQuality='high';gg.globalAlpha=.3;gg.fillStyle='#000';gg.beginPath();gg.ellipse(a.x,a.y,6,1.2,0,0,Math.PI*2);gg.fill();gg.globalAlpha=1;
      if(a.dir==='W'){gg.translate(a.x*2,0);gg.scale(-1,1)}gg.drawImage(im,a.x-w*ax,a.y-hm,w,hm);gg.restore()}},
  sopra(gg,s){atSopra(gg,s);if(!LK.on)return;const ap=LK.aperto,b=lkBox(ap),im=ap?LK.img.aperto:LK.img.chiuso;gg.save();gg.globalAlpha=.85*LK.a;gg.fillStyle='#05070c';gg.fillRect(0,0,W,H);gg.globalAlpha=LK.a;
    if(im.complete&&im.naturalWidth){gg.imageSmoothingEnabled=false;gg.drawImage(im,b.x,b.y,b.w,b.h);const f=lkRotelle(gg,b,ap?LK_FINA:LK_FIN,ap);
      if(!ap){gg.fillStyle='#e8dfc0';for(let i=0;i<3;i++){const cx=f.fx0+f.cw*(i+.5);   // freccine: sopra = +1, sotto = -1
        gg.beginPath();gg.moveTo(cx,f.fy0-6.5);gg.lineTo(cx-2.2,f.fy0-3.5);gg.lineTo(cx+2.2,f.fy0-3.5);gg.fill();gg.beginPath();gg.moveTo(cx,f.fy1+6.5);gg.lineTo(cx-2.2,f.fy1+3.5);gg.lineTo(cx+2.2,f.fy1+3.5);gg.fill()}}}
    gg.restore()}
});

/* ---------------- (6 dic) PIAZZA DELLE MEDAGLIE D'ORO ----------------
   Nick arriva a piedi dall'officina (da destra), la musica del mistero continua. Per ora si ferma qui («CONTINUA…»): cosa succede lo decide Graziano. */
/* (8 dic) PIAZZA MEDAGLIE D'ORO, la scenetta (testo di Graziano): Nick arriva; Carmen Sandiego attraversa la piazza correndo da sinistra a destra;
   appena sparisce, da sinistra sbucano i tre maranza che la inseguono urlando (quello con la mazza la brandisce) e spariscono a destra;
   allora parte la musica di Carmen Sandiego (clip 1:15-1:22) e alla fine dissolvenza. Corse: _strumenti/medaglie_corsa.py (Carmen da Gemini,
   maranza dalle pose run_1..6), urla: _strumenti/maranza_urla.py (Kokoro, parole da confermare). Prova diretta: ?c2-medaglie */
const MDO={corr:[],img:{}};for(const n of ['carmen','mazza','catene','occhiali'])MDO.img[n]=[1,2,3,4,5,6].map(i=>mkImg('img/emb/corsa_'+n+'_'+i+'.png'));
function mdoCorsa(s,lista){const t0=performance.now()/1000;const cs=lista.map(c=>Object.assign({t0},c));MDO.corr.push(...cs);
  return new Promise(r=>{const iv=setInterval(()=>{const t=performance.now()/1000;let fuori=true;for(const c of cs){c.xx=c.x+(t-c.t0)*c.v;if(c.xx<262)fuori=false}
    const pl=s.giocatore;if(pl){const vic=cs.find(c=>c.xx>-5&&c.xx<250);if(vic)pl.dir=vic.xx<pl.x-6?'W':'E'}   // Nick li segue con lo sguardo
    if(fuori){clearInterval(iv);MDO.corr=MDO.corr.filter(c=>!cs.includes(c));r()}},16)})}
function mdoDisegna(gg,s){const t=performance.now()/1000;const L=MDO.corr.slice().sort((a,b)=>a.y-b.y);
  for(const c of L){if(c.xx===undefined)continue;const ims=MDO.img[c.k],im=ims[Math.floor((t-c.t0+(c.o||0))*c.f)%6];if(!(im.complete&&im.naturalWidth))continue;
    const k=ofNickH(s,c.y)*c.h/120,w=im.naturalWidth*k,h=im.naturalHeight*k;
    gg.save();gg.globalAlpha=.3;gg.fillStyle='#000';gg.beginPath();gg.ellipse(c.xx,c.y,w*.32,1.1,0,0,Math.PI*2);gg.fill();gg.globalAlpha=1;
    gg.imageSmoothingEnabled=true;gg.imageSmoothingQuality='high';gg.drawImage(im,c.xx-w/2,c.y-h,w,h);gg.restore()}}
registraScena({
  id:'c2-medaglie',inventario:true,sfondo:'img/scene/piazza-medaglie-oro.png',
  giocatore:'protagonista-esterno',nomeGiocatore:'NICK',partenza:{x:250,y:113,dir:'W'},attori:[],
  area:[[0,86],[64,86],[64,101],[240,101],[240,119],[0,119]],ostacoli:[[[66,100],[148,100],[148,105],[66,105]]],rif:[110,1.2],audioPassi:false,ambiente:{stanza:0,vento:.2,pioggia:0,fuoco:0},suggerimento:'',senzaEtichette:true,
  entra(s){const p=s.giocatore;fadeTo(0,1.2);s.occupato=true;document.getElementById('bHint').style.display='none';A.musicStart&&A.musicStart('mystery',2);MDO.corr=[];
    if(p){p.x=250;p.y=113;p.dir='W';p.state='idle'}
    s.sequenza(async()=>{await pausa(.6);await p.vaiA(186,112,false,'W');p.dir='W';await pausa(1.4);
      await mdoCorsa(s,[{k:'carmen',x:-14,y:108,v:92,h:1.02,f:15}]);   // Carmen Sandiego attraversa la piazza di corsa, da sinistra a destra
      try{A.motore.suonaClip('audio/versi/maranza_urla_r2.mp3',1)}catch(e){}   // ...e dietro di lei i tre maranza, urlando
      await mdoCorsa(s,[{k:'mazza',x:-16,y:107.5,v:84,h:.97,f:13},{k:'catene',x:-40,y:109.5,v:86,h:.97,f:13.5,o:.2},{k:'occhiali',x:-62,y:106,v:88,h:.97,f:14,o:.4}]);
      p.dir='E';await pausa(.5);A.musicStop&&A.musicStop(.4);await pausa(.3);
      try{A.motore.suonaClip('audio/musica/carmen_medaglie_r2.mp3',1)}catch(e){}   // la musica di Carmen Sandiego (1:15-1:22), che sfuma da sola negli ultimi 2,4 s (dissolvenza solo sulla musica)
      await pausa(7.4);
      await p.vaiA(60,113,false,'W');await p.vaiA(32,101,false,'W');await p.vaiA(44,88,false,'N');p.dir='N';   // (8 dic) Nick esce dal parco: verso la panchina in alto a sinistra
      fadeTo(1,.7);await pausa(1.6);s.vaiScena('c2-settimo')})},   // dissolvenza al nero, poi il ristorante da Settimo
  sotto(gg,s){mdoDisegna(gg,s)}
});

/* (8 dic, rifatta) IL RISTORANTE DA SETTIMO (testo di Graziano): prima Nick di spalle, dalla vita in su, guarda la strada (via Arcangelo Corelli);
   poi soggettiva: un filmato di tre fotogrammi (le foto di Street View di Graziano ridisegnate in pixel art, senza scritte di Google) in cui Nick
   si avvicina al ristorante prima piano poi sempre piu' veloce, vibrando, finche' l'immagine e' IDENTICA al sogno (giorno-ristorante, ma nuvoloso:
   settimo-nuvoloso.png). Li' la camminata si blocca di scatto e la musica ha l'apice (sting 'culmine'). Nuvoloso, non notte.
   Ogni tratto ingrandisce il fotogramma attorno al ristorante finche' ha la grandezza che ha nel fotogramma dopo, poi dissolve nel successivo.
   Centri e larghezze del ristorante misurati a occhio sui fotogrammi (coordinate 960x480). Prova diretta: ?c2-settimo */
const SET={nick:mkImg('img/scene/settimo-nick.png'),fr:['settimo-strada1','settimo-strada2','settimo-strada3','settimo-nuvoloso'].map(n=>mkImg('img/scene/'+n+'.png')),
  P:[[625,321,78],[675,288,136],[611,327,314],[480,248,768]],   // centro x, centro y, larghezza della VERANDA in ogni fotogramma
  porta:[0,1,2,3].map(i=>mkImg('img/scene/settimo-porta'+i+'.png')),   // (8 dic) primo piano della porta: chiusa, il braccio, lei a meta', lei fuori
  fase:0,tau:0,tn:0};
const setOk=im=>im.complete&&im.naturalWidth;
const setSrc=(im,vero)=>{const k=im.naturalWidth/960;return im===vero?[291*k,140*k,640*k,320*k]:[0,0,im.naturalWidth,im.naturalHeight]};   // taglio dell'immagine reale: 1,5x sulla veranda
function setCam(gg,im,p,q,z,dx,dy,al){if(!setOk(im))return;const iw=im.naturalWidth,ih=im.naturalHeight,k=iw/960;   // il punto p del fotogramma va in q sullo schermo, ingrandito z volte
  const w=960/z,h=480/z;let sx=p[0]-q[0]/z,sy=p[1]-q[1]/z;sx=Math.max(0,Math.min(960-w,sx));sy=Math.max(0,Math.min(480-h,sy));
  gg.save();gg.globalAlpha=al;gg.imageSmoothingEnabled=true;gg.imageSmoothingQuality='high';gg.drawImage(im,sx*k,sy*k,w*k,h*k,dx,dy,W,H);gg.restore()}
function setFilm(gg,u,dx,dy){const P=SET.P,L=[0,1,2].map(i=>Math.log(P[i+1][2]/P[i][2])),tot=L[0]+L[1]+L[2];
  let i=0,acc=0;while(i<2&&u>(acc+L[i])/tot){acc+=L[i];i++}
  const loc=Math.max(0,Math.min(1,(u*tot-acc)/L[i])),Z=P[i+1][2]/P[i][2],z=Math.pow(Z,loc),f=(z-1)/(Z-1),
    q=[P[i][0]+(P[i+1][0]-P[i][0])*f,P[i][1]+(P[i+1][1]-P[i][1])*f];
  setCam(gg,SET.fr[i],P[i],q,z,dx,dy,1);
  const fa=Math.max(0,Math.min(1,(loc-.78)/.22));if(fa>0)setCam(gg,SET.fr[i+1],P[i+1],P[i+1],1,dx,dy,fa)}   // dissolve nel fotogramma successivo
registraScena({
  id:'c2-settimo',inventario:true,sfondo:'img/scene/settimo-nick.png',
  giocatore:'protagonista-esterno',nomeGiocatore:'NICK',partenza:{x:120,y:117,dir:'N'},attori:[],
  area:[[60,110],[180,110],[180,119],[60,119]],rif:[117,1.55],audioPassi:false,ambiente:{stanza:0,vento:.25,pioggia:0,fuoco:0},suggerimento:'',senzaEtichette:true,
  entra(s){SET.fase=0;SET.tau=0;SET.tn=performance.now()/1000;fadeTo(0,1.4);s.occupato=true;document.getElementById('bHint').style.display='none';
    A.musicStart&&A.musicStart('settimo',2.5);A.tensione&&A.tensione(0);
    s.sequenza(async()=>{await pausa(4);   // Nick di spalle guarda la strada
      SET.fase=1;const T=16,t0=performance.now()/1000;   // stacco: soggettiva
      while(SET.tau<1){SET.tau=Math.min(1,(performance.now()/1000-t0)/T);A.tensione&&A.tensione(.15+.85*SET.tau);await pausa(.04)}
      SET.fase=2;try{A.sting('culmine',1)}catch(e){}A.musicStop&&A.musicStop(.2);   // si blocca di scatto: apice
      await pausa(2.2);SET.fase=3;SET.tg=performance.now()/1000;try{A.sting('glitch',1)}catch(e){}   // (8 dic) glitch: il sogno si rompe...
      await pausa(1.3);SET.fase=4;   // ...e torna il ristorante vero, tra i palazzi
      await pausa(2.6);A.musicStart&&A.musicStart('settimo',3);A.tensione&&A.tensione(.05);   // (8 dic) la porta: musica di suspense, piano
      SET.fase=5;SET.tz=performance.now()/1000;await pausa(5.5);   // lento zoom verso la porta
      SET.fase=6;SET.tp=performance.now()/1000;
      await pausa(2.4);try{A.sting('cigolio',1)}catch(e){}A.tensione&&A.tensione(.25);   // la porta si apre lentamente: un braccio
      await pausa(4);try{A.sting('cigolio',.8)}catch(e){}A.tensione&&A.tensione(.4);   // ...si apre ancora: lei
      await pausa(1.2);try{A.sting('donna',1)}catch(e){}
      await pausa(3.4);A.tensione&&A.tensione(.15);   // Lara esce, la donna del sogno
      await pausa(2.2);s.vaiScena('c2-georgia')})},   // (10 dic) poi il dialogo con Lara
  sopra(gg,s){const t=performance.now()/1000;
    if(SET.fase===0){const z=1+.05*Math.min(1,(t-SET.tn)/4);if(setOk(SET.nick)){gg.save();gg.imageSmoothingEnabled=true;const w=W/z,h=H/z,k=SET.nick.naturalWidth/W;
      gg.drawImage(SET.nick,(W-w)/2*k,(H-h)/2*k,w*k,h*k,0,0,W,H);gg.restore()}return}
    if(SET.fase===2){setCam(gg,SET.fr[3],[480,240],[480,240],1,0,0,1);return}
    if(SET.fase===4){setCam(gg,SET.fr[2],[611,300],[480,240],1.5,0,0,1);return}
    if(SET.fase===5){const k=Math.min(1,(t-SET.tz)/5.5),e=k*k*(3-2*k),z=1.5*Math.pow(2.816/1.5,e);   // dallo sguardo sulla via fino alla veranda intera (il primo piano e' il ritaglio 436-777 x 245-416 di strada3)
      setCam(gg,SET.fr[2],[611-4.2*e,300+30.7*e],[480,240],z,0,0,1);const fa=Math.max(0,(k-.72)/.28);if(fa>0)setCam(gg,SET.porta[0],[480,240],[480,240],1,0,0,fa);return}
    if(SET.fase===6){const d=t-SET.tp,z=1+.5*Math.min(1,d/17)*(.6+.4*Math.min(1,d/17)),P=[480,292],Q=[480,240+52/z];   // lento zoom verso la porta
      const tk=[0,2.4,6.4,9.6],ix=tk.filter(x=>d>=x).length-1;setCam(gg,SET.porta[ix],P,Q,z,0,0,1);
      if(ix<3){const fa=Math.max(0,Math.min(1,(d-tk[ix+1]+1.1)/1.1));if(fa>0)setCam(gg,SET.porta[ix+1],P,Q,z,0,0,fa)}return}   // dissolvenze tra le fasi della porta   // il ristorante reale (strada3, veranda nuova), con i palazzi attorno
    if(SET.fase===3){const k=Math.min(1,(t-SET.tg)/1.3),sogno=SET.fr[3],vero=SET.fr[2];if(!setOk(sogno)||!setOk(vero))return;   // glitch: strisce spostate, canali sfalsati, blocchi
      const pv=Math.pow(k,1.5);   // sempre piu' immagine reale
      gg.save();gg.imageSmoothingEnabled=false;gg.fillStyle='#000';gg.fillRect(0,0,W,H);
      let y=0;while(y<H){const h=1+Math.floor(Math.random()*(Math.random()<.3?14:5)),im=Math.random()<pv?vero:sogno,r=setSrc(im,vero),
        sx=(Math.random()<.45?(Math.random()-.5)*(30*(1-Math.abs(k-.5)*1.2)):0);gg.drawImage(im,r[0],r[1]+y/H*r[3],r[2],h/H*r[3],sx,y,W,h);y+=h}
      gg.globalCompositeOperation='lighter';gg.globalAlpha=.32*(1-k*.6);const o=(Math.random()-.5)*8;
      {const im=Math.random()<pv?vero:sogno,r=setSrc(im,vero);gg.drawImage(im,r[0],r[1],r[2],r[3],o,0,W,H)}gg.globalCompositeOperation='source-over';gg.globalAlpha=1;
      for(let i=0;i<6;i++){if(Math.random()<.55){gg.fillStyle=['#ff2bd6','#2bf4ff','#ffffff','#000000','#27ff6a'][Math.floor(Math.random()*5)];gg.globalAlpha=.35+Math.random()*.5;
        gg.fillRect(Math.random()*W,Math.random()*H,4+Math.random()*60,1+Math.random()*4)}}
      if(Math.random()<.12){gg.globalAlpha=.5;gg.fillStyle='#fff';gg.fillRect(0,0,W,H)}
      gg.restore();return}
    const tau=SET.tau,u=Math.pow(tau,2.2),v=Math.pow(tau,1.2),   // prima piano, poi sempre piu' veloce
      dy=Math.sin(t*(6+11*tau))*(.25+.9*v)+(Math.random()-.5)*1.3*v*v,dx=Math.sin(t*(3+5.5*tau))*.35*v+(Math.random()-.5)*1.1*v*v;   // passo e vibrazione
    gg.save();gg.fillStyle='#000';gg.fillRect(0,0,W,H);gg.restore();
    const m=1.025;gg.save();gg.translate(W/2+dx,H/2+dy);gg.scale(m,m);gg.translate(-W/2,-H/2);setFilm(gg,u,0,0);gg.restore()}   // 2,5% di margine perche' la vibrazione non scopra i bordi
});

/* (10 dic) NICK E LARA davanti a Settimo (dialogo approvato da Graziano, svolta = ipotesi 1+3: Lara sfiora il simbolo -> glitch; lei lo disegna da bambina).
   Tono di nuovo cupo: sfondo della porta chiusa freddo e scuro (settimo-dialogo-r1), vignetta, tema 'mystery' piano. Inquadratura a due: Nick a sinistra
   (profilo del foglio espressioni, poi le pose col libro nick_lib*), Lara a destra davanti alla porta (8 espressioni geo_e*). Primi piani del libro
   (settimo-libro-simbolo / -dito) e glitch che mescola il libro, il sogno e la strada. Ritagli: _strumenti/c2_georgia_sprite.py. Prova diretta: ?c2-georgia */
const GEO={bg:mkImg('img/scene/settimo-dialogo-r1.png'),lib:mkImg('img/scene/settimo-libro-simbolo-r1.png'),dito:mkImg('img/scene/settimo-libro-simbolo-dito-r1.png'),
  g:[0,1,2,3,4,5,6,7].map(i=>mkImg('img/emb/geo_e'+i+'_r1.png')),n:[0,1,2,3,4,5,6,7].map(i=>mkImg('img/emb/nick_lib'+i+'_r1.png')),p:[0,1,2,3,4,5,6,7].map(i=>mkImg('img/emb/nick_par'+i+'_r1.png')),
  fase:'due',ge:0,nk:-1,gx:0,gk:1,t:0,tf:0,O:null};
const geoOk=im=>im&&im.complete&&im.naturalWidth;
function geoFig(gg,im,x,yb,h,flip){if(!geoOk(im))return;const w=im.naturalWidth*h/im.naturalHeight;
  gg.save();gg.globalAlpha=.35;gg.fillStyle='#000';gg.beginPath();gg.ellipse(x,yb-.5,w*.38,2,0,0,Math.PI*2);gg.fill();gg.globalAlpha=1;
  gg.imageSmoothingEnabled=true;gg.imageSmoothingQuality='high';gg.translate(x,yb-h);if(flip)gg.scale(-1,1);gg.drawImage(im,-w/2,0,w,h);gg.restore()}
function geoPrimo(gg,im,z,cx,cy,al){if(!geoOk(im))return;const iw=im.naturalWidth,ih=im.naturalHeight,w=iw/z,h=ih/z;   // primo piano: ingrandito z volte attorno a (cx,cy) in frazioni
  const sx=Math.max(0,Math.min(iw-w,cx*iw-w/2)),sy=Math.max(0,Math.min(ih-h,cy*ih-h/2));gg.save();gg.globalAlpha=al;gg.imageSmoothingEnabled=true;gg.drawImage(im,sx,sy,w,h,0,0,W,H);gg.restore()}
function geoVignetta(gg,a){const r=gg.createRadialGradient(W/2,H*.55,H*.35,W/2,H*.55,W*.62);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(1,'rgba(4,6,14,'+a+')');gg.save();gg.fillStyle=r;gg.fillRect(0,0,W,H);gg.restore()}
function geoDue(gg,s,t){const im=GEO.bg;if(geoOk(im)){const k=im.naturalWidth/1200,sx=(125+Math.sin(t*.25)*8)*k,sy=(100+Math.sin(t*.18)*4)*k;   // la porta chiusa, camera che respira appena
    gg.save();gg.imageSmoothingEnabled=true;gg.drawImage(im,sx,sy,960*k,480*k,0,0,W,H);gg.restore()}
  const G=s.attori.donna,p=s.giocatore,gb=G&&G.talking?Math.sin(t*9)*.25:0;
  geoFig(gg,GEO.g[GEO.ge],142+GEO.gx,118+gb,95*GEO.gk,true);   // Lara davanti alla porta, (10 dic) specchiata: guarda Nick
  if(GEO.nk<0)geoFig(gg,GEO.p[parlaF(p,t,.7)],62,127,114,true);   // Nick di profilo verso di lei, gesti mentre parla
  else geoFig(gg,GEO.n[GEO.nk],62,127,114,false);   // Nick col libro
  geoVignetta(gg,.75)}
function geoGlitch(gg,t){const k=Math.min(1,(t-GEO.tf)/1.7);if(!GEO.O){GEO.O=document.createElement('canvas');GEO.O.width=960;GEO.O.height=480}
  const O=GEO.O,c=O.getContext('2d'),srcs=[GEO.dito,SET.fr[3],GEO.bg,SET.fr[2]].filter(geoOk);if(!srcs.length)return;
  c.fillStyle='#000';c.fillRect(0,0,960,480);let y=0;while(y<480){const h=4+Math.floor(Math.random()*(Math.random()<.3?60:18)),im=srcs[Math.random()<.45+.4*(1-k)?0:1+Math.floor(Math.random()*(srcs.length-1))],
    sx=Math.random()<.5?(Math.random()-.5)*160*(1-Math.abs(k-.5)):0;c.drawImage(im,0,y/480*im.naturalHeight,im.naturalWidth,h/480*im.naturalHeight,sx,y,960,h);y+=h}
  c.globalCompositeOperation='lighter';c.globalAlpha=.3;c.drawImage(srcs[Math.floor(Math.random()*srcs.length)],(Math.random()-.5)*30,0,960,480);c.globalCompositeOperation='source-over';c.globalAlpha=1;
  for(let i=0;i<7;i++)if(Math.random()<.6){c.fillStyle=['#ff2bd6','#2bf4ff','#ffffff','#000000','#27ff6a'][Math.floor(Math.random()*5)];c.globalAlpha=.35+Math.random()*.5;c.fillRect(Math.random()*960,Math.random()*480,16+Math.random()*240,4+Math.random()*16)}
  c.globalAlpha=1;if(Math.random()<.1){c.globalAlpha=.55;c.fillStyle='#fff';c.fillRect(0,0,960,480);c.globalAlpha=1}
  gg.save();gg.imageSmoothingEnabled=false;gg.drawImage(O,0,0,W,H);gg.restore()}
registraScena({
  id:'c2-georgia',sfondo:'img/scene/settimo-dialogo-r1.png',
  giocatore:'protagonista-esterno',nomeGiocatore:'NICK',partenza:{x:62,y:117,dir:'E'},
  attori:[{nome:'donna',etichetta:'LARA',x:-50,y:-50,dir:'S',visibile:false}],   // Lara e' disegnata in sopra(); l'attore serve per le battute
  area:[[20,110],[220,110],[220,119],[20,119]],rif:[117,1.55],audioPassi:false,ambiente:{stanza:0,vento:.3,pioggia:0,fuoco:0},suggerimento:'',senzaEtichette:true,
  aggiorna(s,dt){GEO.t+=dt;const p=s.giocatore,G=s.attori.donna;if(p)p.visibile=false;if(G){G.visibile=false}},
  entra(s){Object.assign(GEO,{fase:'due',ge:0,nk:-1,gx:0,gk:1,t:0});fadeTo(0,1.6);s.occupato=true;document.getElementById('bHint').style.display='none';
    A.musicStop&&A.musicStop(1.5);
    s.sequenza(async()=>{const p=s.giocatore,G=s.attori.donna,F={frontale:false},g=(e,t)=>{GEO.ge=e;return s.dici(G,t,F)},n=t=>s.dici(p,t,F);
      await pausa(1.2);A.musicStart&&A.musicStart('mystery',5);await pausa(1.0);
      await g(1,'Buongiorno! Mi dispiace, siamo ancora chiusi. Apriamo alle sette e mezza.');GEO.ge=0;
      await n('No, io… non sono qui per mangiare.');
      await g(2,'Ah. Cerca qualcuno?');
      await n('Sì. Cioè… cercavo questo posto. L\'ho sognato.');
      await g(3,'Ha sognato il ristorante?');
      await n('Il ristorante, la veranda, la porta… C\'era una chiesa nera, un ponte, un simbolo inciso nella pietra…');
      await pausa(.4);await n('…e c\'era lei.');
      GEO.ge=4;for(let i=0;i<20;i++){GEO.gx+=.2;GEO.gk-=.0015;await pausa(.03)}   // fa un passo indietro
      await g(4,'Io? Guardi, credo che mi abbia scambiata per un\'altra.');
      await n('Capelli neri, camicia azzurra. È uscita da quella porta, esattamente come adesso.');
      await g(5,'Senta, adesso devo proprio rientrare…');
      await n('Aspetti! Le faccio vedere una cosa. Poi me ne vado, promesso.');
      GEO.nk=0;await pausa(1.3);GEO.nk=1;await pausa(1.1);GEO.nk=2;GEO.ge=6;await pausa(.5);   // tira fuori il libro e lo apre
      GEO.fase='lib';GEO.tf=GEO.t;try{A.sting('rintocco',1)}catch(e){}A.tensione&&A.tensione(.2);await pausa(3.4);   // primo piano: il simbolo
      GEO.fase='due';await g(6,'…Dove l\'ha preso?');
      GEO.nk=6;await n('In una baita, in montagna. Era chiuso con un lucchetto.');
      GEO.nk=2;await pausa(.8);
      GEO.fase='dito';GEO.tf=GEO.t;A.tensione&&A.tensione(.45);await pausa(3.2);   // la sua mano si avvicina al simbolo...
      GEO.fase='glitch';GEO.tf=GEO.t;try{A.sting('glitch',1)}catch(e){}A.musicStop&&A.musicStop(.05);await pausa(1.7);   // ...lo sfiora: la strada si spezza come nel sogno
      GEO.fase='nero';await pausa(.35);GEO.fase='due';GEO.ge=7;GEO.nk=7;await pausa(2.2);   // silenzio
      for(let i=0;i<5;i++){GEO.gx+=.6;GEO.gk-=.002;await pausa(.02)}await pausa(1.1);   // (10 dic, Graziano) Lara ha un sussulto (scatta indietro): e' sconvolta, ma non dice perche'
      GEO.nk=6;await n('Cosa c\'è? Lo ha già visto?');
      GEO.ge=5;await pausa(1.6);   // lei non risponde
      await n('La prego, mi dica qualcosa.');
      A.musicStart&&A.musicStart('mystery',4);
      GEO.ge=4;await g(4,'Non qui. Andiamo a parlare in un posto più tranquillo.');
      await pausa(1.4);fadeTo(1,1.2);await pausa(1.4);s.vaiScena('c2-bar-esterno')})},
  sopra(gg,s){const t=GEO.t,d=t-GEO.tf;
    if(GEO.fase==='nero'){gg.save();gg.fillStyle='#000';gg.fillRect(0,0,W,H);gg.restore();return}
    if(GEO.fase==='lib'){geoPrimo(gg,GEO.lib,1.04+.06*Math.min(1,d/3.4),.56,.48,1);geoVignetta(gg,.6);return}
    if(GEO.fase==='dito'){const z=1.1+.22*Math.min(1,d/3.2),e=Math.min(1,d/1.6);geoPrimo(gg,GEO.lib,z,.58,.46,1);geoPrimo(gg,GEO.dito,z,.58,.46,e*e*(3-2*e));geoVignetta(gg,.6);return}
    if(GEO.fase==='glitch'){geoGlitch(gg,t);return}
    geoDue(gg,s,t)}
});
/* (10 dic) IL BAR «IL BARCO» (pasticceria reale di Firenze, foto di Graziano; scenari Gemini in scenari/bar-il-barco/). Dialogo approvato da Graziano (bozza r3):
   Nick e Lara NON sanno nulla della chiesa nera; il PRETE e' al tavolino in fondo a sinistra, abito nero, di spalle, in ombra: non fa nulla e non interagisce.
   Unico segnale: la PRIMA volta che si nomina la chiesa nera, rintocco lontano + tintinnio della sua tazzina (sting 'tazzina'); la seconda volta solo il rintocco.
   Esterno: i due arrivano da sinistra sul marciapiede, lei entra per prima. Interno: entrano dal basso a destra, vanno al tavolino della vetrina,
   poi l'inquadratura con loro seduti (bar-interno-seduti-r3) per tutto il dialogo; alla fine escono e resta il prete. Prova diretta: ?c2-bar-esterno, ?c2-bar */
registraScena({
  id:'c2-bar-esterno',inventario:true,sfondo:'img/scene/bar-esterno-r2.png',
  giocatore:'protagonista-esterno',nomeGiocatore:'NICK',partenza:{x:266,y:106,dir:'W'},
  attori:[{nome:'donna',etichetta:'LARA',x:262,y:100.5,dir:'W',k:.9}],
  area:[[-40,94],[280,94],[280,111],[-40,111]],rif:[100,1.2],audioPassi:true,ambiente:{stanza:0,vento:.3,pioggia:0,fuoco:0},suggerimento:'',senzaEtichette:true,
  aggiorna(s,dt){BARE.t+=dt},
  sopra(gg,s){const d=BARE.t-BARE.fl;if(d<0||d>.7)return;const a=d<.08?.55:d<.16?.1:d<.24?.4:.4*Math.max(0,1-(d-.24)/.46);   // (11 dic) lampo: doppio bagliore freddo
    gg.save();gg.globalAlpha=a;gg.fillStyle='#dfe8ff';gg.fillRect(0,0,W,H);gg.restore()},
  entra(s){BARE.t=0;BARE.fl=-9;fadeTo(0,1.6);s.occupato=true;document.getElementById('bHint').style.display='none';A.musicStart&&A.musicStart('mystery',3);A.musicVol&&A.musicVol(.35,3);A.tensione&&A.tensione(.05);
    const p=s.giocatore,G=s.attori.donna;if(p){p.x=266;p.y=106;p.dir='W';p.state='idle'}if(G){G.x=262;G.y=100.5;G.dir='W';G.visibile=true}
    s.sequenza(async()=>{await pausa(.8);
      await Promise.all([G.vaiA(128,100,false,'W'),p.vaiA(140,105,false,'W')]);   // (10 dic) arrivano INSIEME dal marciapiede a destra, uno accanto all'altra
      await pausa(.5);BARE.fl=BARE.t;try{A.thunder&&A.thunder(1.8)}catch(e){}await pausa(.35);   // (11 dic, Graziano) prima di entrare scoppia un tuono (quello della guida nel temporale)...
      p.dir='E';p.state='act';p.play([['up_1',2.4],['#',0]]);await pausa(2.6);p.dir='W';   // (la posa up_1 e' gia' disegnata verso sinistra: dir E = senza specchiatura)   // ...e Nick guarda in alto il cielo
      await G.vaiA(120,97,false,'N');G.dir='N';await pausa(.4);G.visibile=false;   // lei entra per prima
      await p.vaiA(120,98,false,'N');p.dir='N';await pausa(.5);
      fadeTo(1,1.2);await pausa(1.4);s.vaiScena('c2-bar')})}
});
const BARE={t:0,fl:-9};
const BAR={vuoto:mkImg('img/scene/bar-interno-vuoto-r4.png'),sed:mkImg('img/scene/bar-interno-seduti-r4.png'),prete:mkImg('img/scene/bar-prete-r4.png'),fase:'vuoto',t:0,tf:0,ts:-9};   // (10 dic) pixel art 480x240 (_strumenti/c2_bar_sfondi.py); il prete e' un ritaglio a parte
/* (10 dic) la strada dietro la vetrina: auto anni '80 che passano nei due sensi (_strumenti/c2_bar_auto.py), riflesso sull'asfalto bagnato,
   fari accesi e pioggia; tutto disegnato a 480x240 e ritagliato con la maschera del vetro (bar-vetro-r5 / -seduti-r5: dietro sedie, tavolino e persone) */
const BARS={vetro:mkImg('img/scene/bar-vetro-r5.png'),vetroS:mkImg('img/scene/bar-vetro-seduti-r5.png'),auto:[0,1,2,3,4,5].map(i=>({v:mkImg('img/emb/auto80_'+i+'_v.png'),l:mkImg('img/emb/auto80_'+i+'_l.png')})),
  car:[],tl:0,next:[1,2.5],O:null,gocce:Array.from({length:46},()=>({x:258+Math.random()*118,y:40+Math.random()*142,v:110+Math.random()*80}))};
function barStrada(gg,sed){const ok=im=>im&&im.complete&&im.naturalWidth,M=sed?BARS.vetroS:BARS.vetro;if(!ok(M))return;
  const t=BAR.t,dt=Math.min(.1,Math.max(0,t-BARS.tl));BARS.tl=t;
  if(!BARS.O){BARS.O=document.createElement('canvas');BARS.O.width=480;BARS.O.height=240}const c=BARS.O.getContext('2d');c.clearRect(0,0,480,240);c.imageSmoothingEnabled=false;
  for(let k=0;k<2;k++){BARS.next[k]-=dt;if(BARS.next[k]<=0){const vic=k===1;   // corsia lontana (k=0) verso destra, corsia vicina (k=1) verso sinistra
    BARS.car.push({k,i:Math.floor(Math.random()*6),x:vic?392:240,v:(vic?-1:1)*(vic?62+Math.random()*22:38+Math.random()*14)});BARS.next[k]=(vic?1.6:2.2)+Math.random()*(vic?3.5:4.5)}}
  BARS.car=BARS.car.filter(a=>a.x>200&&a.x<430);
  for(const a of BARS.car.sort((p,q)=>p.k-q.k)){a.x+=a.v*dt;const im=BARS.auto[a.i][a.k?'v':'l'];if(!ok(im))continue;const w=Math.round(im.naturalWidth*1.787),h=Math.round(im.naturalHeight*1.787),yb=a.k?153:139,x=Math.round(a.x),fl=a.v<0;
    c.save();c.translate(fl?x+w:x,0);if(fl)c.scale(-1,1);
    c.globalAlpha=.22;c.save();c.translate(0,yb*2);c.scale(1,-1);c.drawImage(im,0,yb-h,w,h);c.restore();   // riflesso sull'asfalto bagnato
    c.globalAlpha=1;c.drawImage(im,0,yb-h,w,h);
    c.globalAlpha=.35;c.fillStyle='#ffe9a8';c.fillRect(w-1,yb-Math.round(h*.45),a.k?5:3,1);c.globalAlpha=.16;c.fillRect(w-2,yb+1,a.k?9:6,1);c.fillRect(w-1,yb+3,a.k?6:4,1);   // fari e il loro riflesso
    c.restore()}
  c.globalAlpha=.32;c.fillStyle='#c8d2dc';for(const d of BARS.gocce){d.y+=d.v*dt;d.x-=d.v*dt*.12;if(d.y>184){d.y=36+Math.random()*10;d.x=258+Math.random()*124}c.fillRect(Math.round(d.x),Math.round(d.y),1,3)}c.globalAlpha=1;   // pioggia
  c.globalCompositeOperation='destination-in';c.drawImage(M,0,0);c.globalCompositeOperation='source-over';
  gg.save();gg.imageSmoothingEnabled=false;gg.drawImage(BARS.O,0,0,W,H);gg.restore()}
function barPrete(gg){const im=BAR.prete;if(!(im.complete&&im.naturalWidth))return;const d=BAR.t-BAR.ts;   // (11 dic) sussulto piu' evidente: uno scatto in su e un piccolo tremito
  const dy=d>=0&&d<.32?-Math.round(2.4*Math.sin(Math.PI*d/.32))/2:0,dx=d>=.05&&d<.6?Math.round(Math.sin(d*55)*(1-d/.6)*1.6)/2:0;
  gg.save();gg.imageSmoothingEnabled=false;gg.drawImage(im,dx,dy,W,H);gg.restore()}
function barImg(gg,im,z,cx,cy,al){if(!(im.complete&&im.naturalWidth))return;const iw=im.naturalWidth,ih=im.naturalHeight,w=iw/z,h=ih/z;
  const sx=Math.max(0,Math.min(iw-w,cx*iw-w/2)),sy=Math.max(0,Math.min(ih-h,cy*ih-h/2));gg.save();gg.globalAlpha=al;gg.imageSmoothingEnabled=false;gg.drawImage(im,sx,sy,w,h,0,0,W,H);gg.restore()}
registraScena({
  id:'c2-bar',inventario:true,sfondo:'img/scene/bar-interno-vuoto-r4.png',
  giocatore:'protagonista-esterno',nomeGiocatore:'NICK',partenza:{x:230,y:117,dir:'W'},
  attori:[{nome:'donna',etichetta:'LARA',x:222,y:112,dir:'W',k:.9}],
  area:[[-20,114.5],[36,114.5],[36,94],[212,94],[212,106],[236,106],[236,121],[-20,121]],ostacoli:[[[132,86],[194,86],[194,99],[132,99]],[[36,96],[112,96],[112,114],[36,114]]],rif:[100,1.4],   // (10 dic) tavoli e sedie sono ostacoli
 audioPassi:true,ambiente:{stanza:1,vento:0,pioggia:.12,fuoco:0},suggerimento:'',senzaEtichette:true,
  aggiorna(s,dt){BAR.t+=dt;if(BAR.fase!=='vuoto'){const p=s.giocatore,G=s.attori.donna;if(p)p.visibile=false;if(G)G.visibile=false}},
  entra(s){Object.assign(BAR,{fase:'vuoto',t:0,tf:0,ts:-9});BARS.car=[];BARS.tl=0;BARS.next=[.3,1.2];fadeTo(0,1.6);s.occupato=true;document.getElementById('bHint').style.display='none';
    A.musicStart&&A.musicStart('mystery',3);A.musicVol&&A.musicVol(.3,3);A.tensione&&A.tensione(0);
    {const p=s.giocatore,G=s.attori.donna;if(p){p.x=-14;p.y=118;p.dir='E';p.state='idle';p.visibile=true}if(G){G.x=-6;G.y=116;G.dir='E';G.visibile=true}}   // (10 dic) entrano da SINISTRA, fuori campo, davanti ai tavolini
    s.sequenza(async()=>{const p=s.giocatore,G=s.attori.donna,F={frontale:false},g=t=>s.dici(G,t,F),n=t=>s.dici(p,t,F);
      await pausa(.6);
      await Promise.all([G.vaiA(199,100.5,false,'W'),(async()=>{await pausa(.5);await p.vaiA(127,100.5,false,'E')})()]);   // vanno al tavolino di destra, davanti alla vetrina, girando attorno a tavoli e sedie
      await pausa(.5);BAR.fase='sed';BAR.tf=BAR.t;await pausa(1.6);   // si siedono (dissolvenza sull'immagine con loro seduti)
      // (10 dic) dialogo di Graziano
      await g('Raccontami il tuo sogno. Dall\'inizio alla fine.');
      await n('Era un sogno strano. Vivido, confuso… ma in qualche modo reale.');
      await n('C\'era il Ponte del Diavolo, il simbolo inciso sulla pietra. Poi c\'era una piccola chiesa…');
      {const pr=n('…una chiesa nera…');try{A.sting('chiesa',.9)}catch(e){}BAR.ts=BAR.t;await pr}   // (11 dic, Graziano) sulle parole «chiesa nera»: suono di mistero e sussulto del prete, insieme
      await pausa(1.4);
      await n('…e poi c\'era il ristorante. E tu… c\'eri tu.');
      await pausa(2.4);   // Lara lo guarda, scossa, in silenzio
      await n('Io non so chi sei. Non so nemmeno il tuo nome… Io mi chiamo Nick.');
      await g('Io… io sono Lara.');
      await n('Perché quel simbolo ti ha scosso così tanto? L\'hai già visto?');
      await pausa(.6);A.tensione&&A.tensione(.12);
      await g('Sì… sì, l\'ho visto. L\'ho visto qui, a Firenze. A Palazzo Vecchio.');
      await g('È disegnato in un arazzo, nella Sala Rossa. Lo ricordo bene perché lo vidi da bambina, e non capivo il suo significato.');
      await g('Non c\'entra nulla col resto del disegno. Tutte le volte che sono tornata lì dentro, l\'ho osservato.');
      await n('Cosa?! Ma che senso ha? Il simbolo c\'era anche sul ponte. Non nel punto in cui l\'ho sognato, ma esiste davvero!');
      await n('E ora tu mi dici che si trova identico da un\'altra parte. Cosa significa? Cos\'è questo libro? Che senso ha tutto questo?');
      await pausa(.8);try{A.sting('simbolo',.8)}catch(e){}
      await g('C\'è solo un modo per scoprirlo…');
      await pausa(.8);BAR.fase='via';BAR.tf=BAR.t;A.tensione&&A.tensione(.1);await pausa(2.2);   // si alzano ed escono: resta il prete
      await pausa(2.5);fadeTo(1,1.4);await pausa(1.6);s.vaiScena('c2-novoli')})},   // (11 dic) la scena si sposta su via di Novoli
  sopra(gg,s){const t=BAR.t,d=t-BAR.tf;
    if(BAR.fase==='sed'){const e=Math.min(1,d/1.4);barImg(gg,BAR.sed,1,.5,.5,e*e*(3-2*e));barStrada(gg,e>.5);barPrete(gg)}   // (10 dic) inquadratura FERMA: si siedono (dissolvenza), il prete sempre visibile
    else if(BAR.fase==='via'){const e=Math.min(1,d/2.2);barImg(gg,BAR.sed,1,.5,.5,1-e*e*(3-2*e));barStrada(gg,e<.5);barPrete(gg)}},   // escono: resta il prete
  sotto(gg,s){if(BAR.fase==='vuoto'){barStrada(gg,false);barPrete(gg)}}
});


/* (11 dic, Graziano) dopo il bar la scena si sposta su VIA DI NOVOLI: cielo cupo e nuvoloso, piove leggermente.
   Sfondo: _strumenti/c2_novoli_pioggia.py (Gemini, 480x240). Pioggia animata a 480x240. Per ora inquadratura d'ambiente e poi CONTINUA. Prova diretta: ?c2-novoli */
const NOV={t:0,O:null,gocce:Array.from({length:150},()=>({x:Math.random()*520,y:Math.random()*240,v:150+Math.random()*90,l:2+Math.floor(Math.random()*3)})),spr:[]};
function novPioggia(gg,dt){if(!NOV.O){NOV.O=document.createElement('canvas');NOV.O.width=480;NOV.O.height=240}const c=NOV.O.getContext('2d');c.clearRect(0,0,480,240);
  c.fillStyle='#b9c4d0';for(const d of NOV.gocce){d.y+=d.v*dt;d.x-=d.v*dt*.18;if(d.y>240){if(Math.random()<.35)NOV.spr.push({x:d.x,y:150+Math.random()*90,t:0});d.y=-4;d.x=Math.random()*520}
    c.globalAlpha=.3+.1*(d.l-2);c.fillRect(Math.round(d.x),Math.round(d.y),1,d.l)}
  c.globalAlpha=.3;for(const q of NOV.spr){q.t+=dt;c.fillRect(Math.round(q.x)-(q.t>.06?1:0),Math.round(q.y),q.t>.06?3:1,1)}NOV.spr=NOV.spr.filter(q=>q.t<.14);   // schizzi sull'asfalto
  c.globalAlpha=1;gg.save();gg.imageSmoothingEnabled=false;gg.drawImage(NOV.O,0,0,W,H);gg.restore()}
/* (11 dic, Graziano) LA FERMATA DELLA TRAMVIA: Nick e Lara arrivano sul marciapiede, devono andare in centro (Palazzo Vecchio) ma la macchinetta dei biglietti e' rotta.
   Arriva ANNA: ha due biglietti e li cede se la aiutano. Deve andare da Action ma il TABELLONE degli orari e' rotto (enigma approvato: storia/c2-novoli-tramvia-bozza.md).
   Indizi: l'orologio (17:46) e il cartello strappato (Centro :04 :16 :28 :40 :52, Action :10 :22 :34 :46 :58). Soluzione: Centro 6', Action 12'.
   Palo della fermata (orologio, tabellone, cartello) disegnato a 480x240. Prove: ?c2-novoli, ?c2-tabellone */
NOV.fase='arrivo';NOV.risolto=false;
const NOV_PALO={x:71,y:88};
function novPalo(gg,s){const O=document.createElement('canvas');O.width=480;O.height=240;const c=O.getContext('2d'),X=NOV_PALO.x*2,Y=NOV_PALO.y*2,r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  r(X-1,Y-92,3,92,'#3c4148');r(X-1,Y-92,1,92,'#5d636c');r(X-3,Y-2,7,2,'#2a2e33');   // palo
  const cx=X,cy=Y-88;c.fillStyle='#22262b';c.beginPath();c.arc(cx+.5,cy+.5,6,0,7);c.fill();c.fillStyle='#d9d6c8';c.beginPath();c.arc(cx+.5,cy+.5,4.6,0,7);c.fill();   // orologio
  c.strokeStyle='#1a1c20';c.lineWidth=1;c.beginPath();c.moveTo(cx+.5,cy+.5);c.lineTo(cx+.5+Math.sin(5.77/12*6.283)*2.6,cy+.5-Math.cos(5.77/12*6.283)*2.6);c.moveTo(cx+.5,cy+.5);c.lineTo(cx+.5+Math.sin(46/60*6.283)*4,cy+.5-Math.cos(46/60*6.283)*4);c.stroke();
  r(X-18,Y-80,38,17,'#16181c');r(X-18,Y-80,38,1,'#4a4f57');r(X-17,Y-79,36,15,'#07080a');   // tabellone
  const on=NOV.risolto,fl=on?1:(Math.sin(NOV.t*13)>.6?.4:1);c.globalAlpha=fl;c.fillStyle='#ffab2e';
  for(const [k,yy] of [[0,Y-77],[1,Y-70]]){for(let q=0;q<(k?13:9);q++)if(on||(q*7+k*3)%5)c.fillRect(X-15+q*2,yy+2,1,2);   // scritta a puntini (illeggibile da qui)
    c.fillRect(X+12,yy+1,1,4);if(k||on)c.fillRect(X+14,yy+1,1,4)}c.globalAlpha=1;
  r(X+2,Y-42,8,10,'#e8e2cc');r(X+2,Y-42,8,1,'#f6f1de');r(X+3,Y-39,5,1,'#8a8576');r(X+3,Y-37,6,1,'#8a8576');r(X+3,Y-35,4,1,'#8a8576');r(X+8,Y-34,2,2,'#5a5a5a');   // cartello degli orari, strappato in basso
  gg.save();gg.imageSmoothingEnabled=false;gg.drawImage(O,0,0,W,H);gg.restore()}
async function novIndizio(s,p,quale){const F={frontale:false};
  if(quale==='orologio'){await s.dici(p,'L\'orologio della fermata segna le diciassette e quarantasei.',F);return}
  NOV.cart=1;NOV.tc=NOV.t;await pausa(.5);   // (11 dic, Graziano) si vede il cartello in primo piano, mentre Nick lo legge
  await s.dici(p,'Il cartello degli orari è fradicio e strappato. Si legge solo:',F);
  await s.dici(p,'«Direzione Centro: ai minuti quattro, sedici, ventotto, quaranta, cinquantadue.»',F);
  await s.dici(p,'«Direzione Action: ai minuti dieci, ventidue, trentaquattro, quarantasei… e cinquantotto.»',F);
  await pausa(.6);NOV.cart=0}
/* (11 dic, Graziano) con lo zoom i tre personaggi fermi sono disegnati dagli originali ad alta risoluzione (window.CUP): Nick, Lara e Anna di profilo.
   Chi cammina torna allo sprite normale. Originali: _strumenti/c2_novoli_primipiani.py */
function novPrimiPiani(s){window.CUP=[];const z=window.__ZC&&window.__ZC.k>1.02&&!NOV.nocu;NOV.z=z;
  const p=s.giocatore,G=s.attori.donna,An=s.attori.anna;
  // (11 dic, Graziano) Nick e Anna parlano e gesticolano (pose cu_nick_t0..7 e cu_anna_t0..7, disegnate girate verso sinistra: specchiate se guardano a destra)
  const nT='cu_nick_t'+parlaF(p,NOV.t,.9),aT='cu_anna_t'+parlaF(An,NOV.t,.4),gT='cu_georgia_t'+parlaF(null,NOV.t,.2);   // Lara (per ora) non gesticola: solo ferma e battito di ciglia
  for(const [a,dx,sx] of [[G,gT,null],[p,null,nT],[An,null,aT]]){if(!a)continue;
    const fermo=!a.path.length&&a.state!=='walk',ok=z&&fermo&&a._nov!==false;
    if(NOV.saliti&&a!==An){a.visibile=false;a._cu=false;continue}   // saliti sul tram
    if(!z||!fermo||(a===An&&a.x<0)){if(a._cu){a.visibile=true;a._cu=false}continue}
    if(!a.visibile&&!a._cu)continue;
    const h=a.altezza()*.97,q=a.dir==='W'?(sx?cuQ(sx,a.x,a.y,h):cuQ(dx,a.x,a.y,h,true)):(dx?cuQ(dx,a.x,a.y,h):cuQ(sx,a.x,a.y,h,true));
    if(!(q.img.complete&&q.img.naturalWidth)){if(a._cu){a.visibile=true;a._cu=false}continue}   // (17 dic) immagine non ancora pronta: resta lo sprite normale, niente buchi
    a.visibile=false;a._cu=true;window.CUP.push(q)}
  if(z&&NOV.cart)window.CUP.push({fn:(c,ox)=>novCartello(c,ox)})}
/* (11 dic, Graziano) il tram che arriva: livello ritagliato (_strumenti/c2_tram.py) che avanza lungo i binari dal punto di fuga, rallentando */
const NOV_TRAM=mkImg('img/scene/tram-novoli-tram-pioggia.png'),NOV_LAMP=mkImg('img/scene/tram-novoli-palo-pioggia.png');   // il lampione torna davanti al tram fermo
function novTram(gg){if(NOV.tram===undefined||NOV.tram===null||!NOV_TRAM.complete)return;const e=Math.min(1,(NOV.t-NOV.tram)/3.4),k=1-Math.pow(1-e,3),sc=.1+.9*k,VX=150,VY=63;
  gg.save();gg.globalAlpha=Math.min(1,e*5);gg.imageSmoothingEnabled=false;gg.drawImage(NOV_TRAM,VX*(1-sc),VY*(1-sc),W*sc,H*sc);if(e>=1&&NOV_LAMP.complete)gg.drawImage(NOV_LAMP,0,0,W,H);gg.restore()}
/* (11 dic) primo piano del cartello degli orari: foglio bagnato e strappato, disegnato a 480x240 */
function novCartello(gg,schermo){const e=Math.min(1,(NOV.t-NOV.tc)/.35);if(!NOV.cart||e<=0)return;
  if(!NOV.CO){const O=document.createElement('canvas');O.width=240;O.height=200;const c=O.getContext('2d');
    c.fillStyle='#e9e2c6';c.beginPath();c.moveTo(4,4);c.lineTo(236,4);c.lineTo(236,150);for(let x=236;x>=4;x-=8)c.lineTo(x,150+((x*37)%23)+(x>120?10:0));c.closePath();c.fill();   // carta, strappata in basso
    for(let i=0;i<9;i++){c.globalAlpha=.08+.05*(i%3);c.fillStyle='#8a8a7a';c.beginPath();c.ellipse(30+((i*67)%190),40+((i*41)%110),14+(i%4)*6,9+(i%3)*5,0,0,7);c.fill()}c.globalAlpha=1;   // macchie d'acqua
    c.fillStyle='#d9662a';c.fillRect(4,4,232,22);c.fillStyle='#fff6e0';c.font='bold 13px monospace';c.textAlign='center';c.fillText('TRAMVIA  LINEA 1',120,20);
    c.fillStyle='#2a2a2a';c.font='bold 11px monospace';c.textAlign='left';
    c.fillText('Fermata: VIA DI NOVOLI',14,44);
    c.font='bold 10px monospace';c.fillText('direzione CENTRO',14,68);c.font='10px monospace';c.fillText('ai minuti  :04  :16  :28  :40  :52',14,82);
    c.font='bold 10px monospace';c.fillText('direzione ACTION',14,106);c.font='10px monospace';c.fillText('ai minuti  :10  :22  :34  :46',14,120);
    c.globalAlpha=.55;c.fillText(':58',198,120);c.globalAlpha=1;   // l'ultimo numero e' sbiadito
    c.fillStyle='rgba(60,70,80,.25)';c.fillRect(150,96,50,30);   // alone di pioggia sopra gli orari
    NOV.CO=O}
  const w=120*e,h=100*e;gg.save();gg.fillStyle='rgba(0,0,0,'+(.55*e)+')';gg.fillRect(0,0,typeof schermo==='number'?W+2*schermo:W,H);gg.imageSmoothingEnabled=false;const X0=typeof schermo==='number'?schermo:0;gg.drawImage(NOV.CO,X0+120-w/2,54-h/2,w,h);gg.restore()}
registraScena({
  id:'c2-novoli',inventario:true,sfondo:'img/scene/firenze-via-di-novoli-pioggia.png',
  giocatore:'protagonista-esterno',nomeGiocatore:'NICK',partenza:{x:-14,y:104,dir:'E'},
  attori:[{nome:'donna',etichetta:'LARA',x:-26,y:107,dir:'E',k:.9},{nome:'anna',etichetta:'ANNA',x:300,y:77,dir:'W',k:1.11}],
  area:[[-40,98],[0,95],[50,85],[112,74],[112,78],[50,93],[0,106],[-40,108]],ostacoli:[[[69,86.5],[73.5,86.5],[73.5,89],[69,89]]],
  rif:[95,.974],audioPassi:true,ambiente:{stanza:0,vento:.35,pioggia:.35,fuoco:0},suggerimento:'',senzaEtichette:true,
  oggetti:[{baseY:88,disegna(gg,s){novPalo(gg,s)}},{baseY:80,disegna(gg,s){novTram(gg)}}],
  punti:[
    {nome:'TABELLONE',rect:[61,46,20,11],cammina:{x:53,y:90.5,dir:'N'},visibile:()=>NOV.fase==='gioco',usa:async(s,p)=>{await s.dici(p,'La riga per il Centro funziona. Quella per Action è mezza spenta: vediamo se riesco a rimetterla a posto.',{frontale:false});NOV.fase='tabellone';s.vaiScena('c2-tabellone')}},
    {nome:'OROLOGIO',rect:[66,39,10,7],cammina:{x:53,y:90.5,dir:'N'},visibile:()=>NOV.fase==='gioco',usa:async(s,p)=>novIndizio(s,p,'orologio')},
    {nome:'ORARI',rect:[70,64,7,8],cammina:{x:56,y:90,dir:'N'},visibile:()=>NOV.fase==='gioco',usa:async(s,p)=>novIndizio(s,p,'cartello')}],
  parla:{
    anna:async(s,a,p)=>{const F={frontale:false};await s.dici(a,'Il mio è quello per Action. Mi basta sapere tra quanti minuti passa.',F)},
    donna:async(s,a,p)=>{const F={frontale:false};await s.dici(a,'Il nostro è quello per il Centro, verso Palazzo Vecchio.',F)}},
  aggiorna(s,dt){NOV.t+=dt;NOV.dt=dt;novPrimiPiani(s)},
  sopra(gg,s){novPioggia(gg,Math.min(.1,NOV.dt||0));if(!NOV.z)novCartello(gg)},
  entra(s){NOV.t=0;NOV.cart=0;NOV.tram=null;NOV.saliti=false;NOV.nocu=false;zoomCam(1,120,60,2,true);fadeTo(0,2);document.getElementById('bHint').style.display='none';A.setRain&&A.setRain(.35,false);
    A.musicStart&&A.musicStart('mystery',4);A.musicVol&&A.musicVol(.3,3);A.tensione&&A.tensione(.05);
    const p=s.giocatore,G=s.attori.donna,An=s.attori.anna,F={frontale:false},g=t=>s.dici(G,t,F),n=t=>s.dici(p,t,F),an=t=>s.dici(An,t,F);
    const posa=()=>{p.x=48;p.y=90.5;p.dir='E';G.x=35;G.y=90.5;G.dir='E';An.x=61.5;An.y=90.2;An.dir='W';for(const q of [p,G,An]){q.state='idle';q.visibile=true}};
    if(NOV.fase!=='arrivo'){posa();zoomCam(2,62,67,1.6,true);
      if(NOV.fase==='risolto')s.sequenza(async()=>{await pausa(1.4);   // enigma risolto: Anna da' i biglietti (inquadratura stretta)
        await an('Dodici minuti… allora ce la faccio. Grazie! Ecco, questi sono vostri.');
        A.giveItem('biglietti');try{A.sting('scoperta',.6)}catch(e){}await pausa(1);
        await g('E il nostro passa tra sei minuti. Andiamo, Nick.');
        await pausa(.8);   // (11 dic, Graziano) arriva la tramvia: avanza lungo i binari dal fondo della strada e si ferma alla fermata
        NOV.tram=NOV.t;try{A.motore.suonaClip('audio/effetti/tram_frenata_r1.mp3',.7)}catch(e){}await pausa(3.6);
        try{A.motore.suonaClip('audio/effetti/tram_campanello_r1.mp3',.8)}catch(e){}await pausa(1);
        await Promise.all([p.vaiA(67,83.5,false,'N'),(async()=>{await pausa(.4);await G.vaiA(64,84.5,false,'N')})()]);   // salgono dalla prima porta
        NOV.saliti=true;p.visibile=false;G.visibile=false;await pausa(1.2);
        NOV.nocu=true;fadeTo(1,1.4);await pausa(1.8);s.vaiScena('c2-tram')});   // nocu: niente primi piani sopra la dissolvenza
      else NOV.fase='gioco';
      return}
    if(p){p.x=-14;p.y=104;p.dir='E';p.state='idle'}if(G){G.x=-26;G.y=107;G.dir='E';G.visibile=true}if(An){An.x=300;An.y=77;An.visibile=false}
    s.sequenza(async()=>{await pausa(.8);
      await Promise.all([p.vaiA(48,90.5,false,'E'),(async()=>{await pausa(.4);await G.vaiA(35,90.5,false,'E')})()]);   // arrivano insieme sul marciapiede della fermata
      p.dir='W';await pausa(.4);
      await g('La fermata è questa. Con la tramvia arriviamo in centro in un quarto d\'ora.');
      await n('Allora prendiamo i biglietti.');
      await g('Lascia stare la macchinetta. È rotta da settimane.');
      An.x=-16;An.y=106;An.dir='E';An.visibile=true;p.dir='W';G.dir='W';   // (11 dic, Graziano) Anna arriva dalla stessa parte dei protagonisti
      await An.vaiA(61.5,90.2,false,'W');An.dir='W';p.dir='E';G.dir='E';
      zoomCam(2,62,67,1.6);await pausa(1.6);   // lo zoom resta: si gioca cosi'   // (11 dic, Graziano) zoom: i tre personaggi e il tabellone degli orari
      await n('Mi scusi… sa dove si possono comprare i biglietti, qui vicino?');
      await an('Da nessuna parte. La macchinetta è rotta e il tabaccaio oggi è chiuso.');
      await an('Però… io ne ho due. Ve li lascio volentieri, se mi date una mano con una cosa.');
      await n('Che cosa?');
      await an('Devo andare da Action, ma il tabellone degli orari è rotto. Il mio è appena passato… o forse no. Non si capisce niente.');
      await an('Se mi dite tra quanto passa il tram per Action, i biglietti sono vostri.');
      NOV.fase='gioco'})}
});
/* (11 dic, Graziano) DENTRO LA TRAMVIA: Nick e Lara salgono; tra i passeggeri ci sono Kurt Cobain, Lillo e Greg (in piedi nel corridoio).
   Sfondo: _strumenti/c2_tram.py (interno con la pioggia sui finestrini). Il corridoio va dal fondo (y~70) verso chi guarda (y~120).
   Prospettiva: orizzonte all'altezza della porta in fondo (y 36); a y 100 un uomo ha scala 2,15. Prova: ?c2-tram */
const TRM={t:0};
/* Lillo (a destra) e Greg (a sinistra) seduti sui sedili davanti, visti di fronte: originali ad alta risoluzione (_strumenti/c2_tram_seduti.py)
   scalati con la prospettiva della scena (piedi sul pavimento davanti al sedile; da seduti ~76% dell'altezza in piedi) */
function trmSeduto(gg,s,nome,x,yf,h){const im=cuImg('seduto_'+nome);if(!im.complete||!im.naturalWidth)return;   // (11 dic) h fissa: il bacino (52% della figura) poggia sul cuscino, i piedi sul pavimento
  const w=h*im.naturalWidth/im.naturalHeight;gg.save();gg.imageSmoothingEnabled=true;gg.imageSmoothingQuality='high';gg.drawImage(im,x-w/2,yf-h,w,h);gg.restore()}
/* (14 dic, Graziano) Mark siede nella fila dietro Greg: il sedile davanti (ridisegnato dallo sfondo, punti in pixel dell'immagine 480x240) gli copre una gamba */
const TRM_BG=mkImg('img/scene/tram-novoli-interno-pioggia.png'),TRM_SEDILE=[[64,143],[67,130],[72,118],[80,109],[93,105],[107,107],[117,113],[122.5,123],[125,138],[127,150],[127,170],[138,175],[138,180],[142,183],[143,208],[117,240],[38,240],[38,202],[64,190]];
function trmSedileDavanti(gg){if(!TRM_BG.complete||!TRM_BG.naturalWidth)return;gg.save();gg.beginPath();TRM_SEDILE.forEach(([x,y],i)=>i?gg.lineTo(x/2,y/2):gg.moveTo(x/2,y/2));gg.closePath();gg.clip();gg.imageSmoothingEnabled=false;gg.drawImage(TRM_BG,0,0,240,120);gg.restore()}
/* (11 dic, Graziano) ENIGMA DELL'OBLITERATRICE (versione difficile): il biglietto ha 8 versi (fronte/retro x freccia su/destra/giu'/sinistra).
   Kurt: uno dei due non dice mai una bugia, l'altro non dice mai la verita'. Chi e' chi si capisce guardando la scena:
   Lillo (vero): «da quel finestrino si vede la cupola del Duomo» (si vede); Greg (falso): «su questo tram non sale mai nessuno con l'impermeabile» (Nick ce l'ha).
   Lillo: la freccia non va ne' in su ne' in giu' -> destra o sinistra. Greg: la freccia va a sinistra e devi vedere la scritta -> e' falso: DESTRA e RETRO. */
TRM.fase='arrivo';
registraScena({
  id:'c2-tram',inventario:true,sfondo:'img/scene/tram-novoli-interno-pioggia.png',
  giocatore:'protagonista-esterno',nomeGiocatore:'NICK',partenza:{x:112,y:128,dir:'N'},
  attori:[{nome:'donna',etichetta:'LARA',x:130,y:130,dir:'N',k:.9},
    {nome:'kurt-cobain',etichetta:'KURT',x:116,y:88,dir:'S'},// (11 dic, Graziano) Kurt in piedi nel corridoio, non troppo in fondo
    {nome:'lillo',etichetta:'LILLO',x:168,y:66,dir:'S',visibile:false},{nome:'greg',etichetta:'GREG',x:47,y:66,dir:'S',visibile:false},{nome:'mark-knopfler',etichetta:'MARK',x:74,y:66,dir:'S',visibile:false}],   // seduti: disegnati in oggetti[] (servono per le battute)
  oggetti:[{baseY:100,disegna(gg,s){trmSeduto(gg,s,'mark',73,106,70)}},{baseY:101,disegna(gg,s){trmSedileDavanti(gg)}},{baseY:104,disegna(gg,s){trmSeduto(gg,s,'greg',47,132,93.5)}},{baseY:106,disegna(gg,s){trmSeduto(gg,s,'lillo',168,125,76.5)}}],
  area:[[94,135],[146,135],[139,100],[133,74],[115,74],[106,100]],   // (11 dic) solo il corridoio, niente piedi tra i sedili
  orizzonte:36,rif:[100,2.5],audioPassi:true,ambiente:{stanza:.35,vento:0,pioggia:.2,fuoco:0},suggerimento:'',senzaEtichette:true,
  punti:[
    {nome:'OBLITERATRICE',rect:[198,58,36,50],cammina:{x:141,y:118,dir:'E'},visibile:()=>TRM.fase==='gioco',usa:async(s,p)=>{
      await s.dici(p,'Vediamo da che parte va infilato.',{frontale:false});s.vaiScena('c2-obliteratrice')}},
    {nome:'GREG',rect:[30,42,34,70],cammina:{x:104,y:112,dir:'W'},visibile:()=>TRM.fase!=='arrivo',usa:async(s,p)=>trmIndizio(s,p,'greg')},
    {nome:'MARK',rect:[64,40,22,52],cammina:{x:104,y:108,dir:'W'},visibile:()=>TRM.fase!=='arrivo',usa:async(s,p)=>s.dici(s.attori['mark-knopfler'],'Ho perso un disco: in copertina c\'è una chitarra d\'argento. Se lo trovate, è mio.',{frontale:false})},   // (14 dic) battuta approvata da Graziano
    {nome:'LILLO',rect:[146,42,44,70],cammina:{x:138,y:112,dir:'E'},visibile:()=>TRM.fase!=='arrivo',usa:async(s,p)=>trmIndizio(s,p,'lillo')}],
  parla:{
    'kurt-cobain':async(s,a,p)=>{const F={frontale:false};
      if(TRM.fase==='timbrato'){await s.dici(a,'Bravo. Io il biglietto non l\'ho mai timbrato in vita mia.',F);return}
      await s.dici(a,'Te l\'ho detto: uno dei due non dice mai una bugia, l\'altro non dice mai la verità. Guardati intorno.',F)},
    donna:async(s,a,p)=>{const F={frontale:false};await s.dici(a,TRM.fase==='timbrato'?'Siamo in regola. Ora pensiamo a dove scendere.':'Timbra anche il mio, Nick. Non ho voglia di prendere una multa.',F)}},
  aggiorna(s,dt){TRM.t+=dt;for(const n of ['lillo','greg','mark-knopfler'])if(s.attori[n])s.attori[n].visibile=false},   // seduti: disegnati da trmSeduto
  entra(s){TRM.t=0;fadeTo(0,1.6);document.getElementById('bHint').style.display='none';A.setRain&&A.setRain(.2,true);
    A.musicStart&&A.musicStart('mystery',3);A.musicVol&&A.musicVol(.25,3);
    const p=s.giocatore,G=s.attori.donna,F={frontale:false};
    if(TRM.fase!=='arrivo'){if(p){p.x=141;p.y=118;p.dir='E'}if(G){G.x=138;G.y=101;G.dir='S'}   // si torna dal primo piano dell'obliteratrice
      if(TRM.fase==='timbrato'&&!TRM.detto){TRM.detto=true;s.sequenza(async()=>{await pausa(.8);await s.dici(p,'Timbrati tutti e due. Siamo in regola.',F);await pausa(1);s.vaiScena('f-tramvia')})}
      else if(TRM.fase==='timbrato')s.sequenza(async()=>{await pausa(1);s.vaiScena('f-tramvia')});
      return}
    if(p){p.x=112;p.y=128;p.dir='N'}if(G){G.x=130;G.y=130;G.dir='N'}
    s.sequenza(async()=>{await pausa(.6);
      await Promise.all([p.vaiA(100,119,false,'N'),(async()=>{await pausa(.5);await G.vaiA(138,101,false,'N')})()]);   // entrano nel corridoio
      await pausa(.5);G.dir='S';await s.dici(G,'Prima di tutto timbriamo i biglietti. Qui i controllori non perdonano.',F);
      await trmConsiglio(s,p);TRM.fase='gioco'})}
});
const TRM_FRASI={lillo:['Lui porta gli occhiali da quando è nato.','La freccia non va né in su né in giù.'],
  greg:['E lui è magro come un chiodo.','La freccia va verso sinistra. E devi vedere la scritta.']};
async function trmConsiglio(s,p){const F={frontale:false},K=s.attori['kurt-cobain'],L=s.attori.lillo,Gr=s.attori.greg;   // (11 dic, Graziano) parte da solo
  await s.dici(p,'Qualcuno sa da che parte si infila il biglietto in quella macchinetta?',F);
  await s.dici(K,'Io no. Chiedete a quei due: si conoscono da una vita.',F);
  await s.dici(K,'Ma state attenti: uno non dice mai una bugia, l\'altro non dice mai la verità. Non chiedetemi chi è chi.',F);
  await s.dici(p,'Allora chiedo a loro, uno alla volta.',F)}   // (17 dic, Graziano) Lillo e Greg parlano solo se li tocchi: niente dialogo in automatico
async function trmIndizio(s,p,chi){const F={frontale:false},a=s.attori[chi];   // ripete quello che ha detto
  await s.dici(p,'Me lo ripete?',F);for(const t of TRM_FRASI[chi])await s.dici(a,t,F)}
/* PRIMO PIANO DELL'OBLITERATRICE: il biglietto sotto la feritoia. GIRA = fronte/retro, RUOTA = un quarto di giro, INFILA (o tocco sulla feritoia).
   Sbagliato: solo il suono d'errore e il biglietto torna fuori. Giusto (retro, freccia a destra): timbro, poi si torna nel tram. Tocco fuori = si torna. */
const OBL={retro:false,rot:2,anim:0,stato:'',t:0,fine:false};   // rot: 0 su, 1 destra, 2 giu', 3 sinistra
const OBL_BT={gira:[190,34,40,16],ruota:[190,56,40,16],infila:[190,78,40,16]};
function oblBiglietto(gg,cx,cy,w,h,retro,rot,timbro){gg.save();gg.translate(cx,cy);gg.rotate(rot*Math.PI/2);const x=-w/2,y=-h/2;   // disegnato con la freccia in su, poi ruotato
  gg.fillStyle='#e9e2cf';gg.fillRect(x,y,w,h);gg.fillStyle='#c9bfa6';gg.fillRect(x,y+h-1,w,1);gg.fillRect(x+w-1,y,1,h);
  if(retro){gg.fillStyle='#16171a';gg.fillRect(x+w*.62,y,w*.16,h)}   // banda magnetica
  else{gg.fillStyle='#8a1f1a';gg.fillRect(x,y,w,6);gg.fillStyle='#e9e2cf';gg.font='bold 4px monospace';gg.textBaseline='middle';gg.textAlign='center';gg.fillText('TRAMVIA',0,y+3.2);
    gg.fillStyle='#3a3a3a';gg.font='3px monospace';gg.fillText('CORSA',0,y+12);gg.fillText('SINGOLA',0,y+16);gg.fillText('90 MIN',0,y+20)}
  const ax=retro?x+w*.3:0,ay=y+h*.74;gg.fillStyle='#8a1f1a';gg.beginPath();gg.moveTo(ax,ay-7);gg.lineTo(ax-4,ay-2);gg.lineTo(ax+4,ay-2);gg.fill();gg.fillRect(ax-1.2,ay-2,2.4,5);   // freccia stampata
  if(timbro){gg.fillStyle='rgba(40,50,140,.85)';gg.font='3px monospace';gg.textAlign='center';gg.textBaseline='middle';gg.fillText('11.12 17:52',retro?x+w*.3:0,y+h-5)}
  gg.restore()}
registraScena({
  id:'c2-obliteratrice',inventario:true,sfondo:'img/scene/tram-novoli-interno-pioggia.png',
  area:[[0,0],[2,0],[2,2],[0,2]],suggerimento:'',senzaEtichette:true,ambiente:{stanza:.35,vento:0,pioggia:.2,fuoco:0},
  disegnaSfondo(gg,s){R(0,0,W,H,'#151922');
    gg.save();gg.fillStyle='#b88a14';gg.fillRect(56,4,120,112);gg.fillStyle='#e2b123';gg.fillRect(58,6,116,108);gg.fillStyle='#f2c94a';gg.fillRect(58,6,116,3);   // cassa gialla
    gg.fillStyle='#22262e';gg.fillRect(74,14,84,26);gg.fillStyle='#0c1a33';gg.fillRect(77,17,78,20);   // schermo
    gg.font='bold 6px monospace';gg.textAlign='center';gg.textBaseline='middle';
    const ok=OBL.stato==='ok';gg.fillStyle=ok?'#9fe0ff':'#5d8fd0';gg.fillText(ok?'CONVALIDATO':'INSERIRE',116,24);gg.fillText(ok?'11.12  17:52':'BIGLIETTO',116,31);
    gg.fillStyle='#3a2c06';gg.fillRect(92,48,48,5);gg.fillStyle='#000';gg.fillRect(94,49.5,44,2);   // feritoia
    gg.fillStyle='#4a3606';gg.font='bold 4px monospace';gg.fillText('INSERIRE QUI',116,44);
    // biglietto: sale nella feritoia durante l'animazione
    const e=OBL.anim,hh=OBL.rot%2?28:44,cy=55+hh/2+6-e*14;
    gg.save();gg.beginPath();gg.rect(0,51,W,H);gg.clip();oblBiglietto(gg,116,cy,28,44,OBL.retro,OBL.rot,ok);gg.restore();
    for(const [k,[x,y,w,h]] of Object.entries(OBL_BT)){gg.fillStyle='#2b3038';gg.fillRect(x,y,w,h);gg.fillStyle='#454b55';gg.fillRect(x,y,w,1.5);gg.fillStyle='#dfe6ee';gg.font='bold 5px monospace';gg.fillText(k.toUpperCase(),x+w/2,y+h/2+.5)}
    gg.fillStyle='#8893a0';gg.font='4px monospace';gg.textAlign='left';gg.fillText('◄ tram',4,114);
    gg.restore()},
  aggiorna(s,dt){OBL.t+=dt;
    if(OBL.stato==='dentro'){OBL.anim=Math.min(1,OBL.anim+dt*3);if(OBL.anim>=1){const giusto=OBL.retro&&OBL.rot===1;
        if(giusto){OBL.stato='ok';OBL.t=0;try{A.motore.suonaClip('audio/effetti/tram_campanello_r1.mp3',.25)}catch(e){}A.sfx.take()}else{OBL.stato='fuori';A.sfx.no()}}}
    else if(OBL.stato==='fuori'){OBL.anim=Math.max(0,OBL.anim-dt*3);if(OBL.anim<=0)OBL.stato=''}
    else if(OBL.stato==='ok'){OBL.anim=Math.max(0,OBL.anim-dt*1.5);if(OBL.t>2.6&&!OBL.fine){OBL.fine=true;TRM.fase='timbrato';s.vaiScena('c2-tram')}}},
  giu(s,x,y){if(OBL.stato)return;const den=(r)=>x>=r[0]&&x<=r[0]+r[2]&&y>=r[1]&&y<=r[1]+r[3];
    if(den(OBL_BT.gira)){OBL.retro=!OBL.retro;A.sfx.plic();return}
    if(den(OBL_BT.ruota)){OBL.rot=(OBL.rot+1)%4;A.sfx.plic();return}
    if(den(OBL_BT.infila)||den([88,42,56,14])){OBL.stato='dentro';OBL.anim=0;return}
    if(x<54||x>236){OBL.fine=true;s.vaiScena('c2-tram')}},   // fuori dalla macchinetta: si torna nel tram
  entra(s){OBL.retro=false;OBL.rot=2;OBL.anim=0;OBL.stato='';OBL.t=0;OBL.fine=false;A.say&&A.say('');document.getElementById('bHint').style.display='none';fadeTo(0,.8);s.occupato=false}
});
/* (11 dic) PRIMO PIANO DEL TABELLONE: cifre a 7 segmenti, alcune bruciate. Si tocca un segmento per accenderlo o spegnerlo, la leva per confermare.
   Giusto: Centro 6', Action 12'. Sbagliato: solo il suono d'errore e le cifre tornano rotte. Un tocco fuori dal tabellone torna alla fermata. */
const TAB_SEG={a:[1,0,10,2.4],b:[10,1,2.4,10],c:[10,12,2.4,10],d:[1,21.6,10,2.4],e:[-.4,12,2.4,10],f:[-.4,1,2.4,10],g:[1,10.8,10,2.4]};
const TAB_OK=[['a','c','d','e','f','g'],['b','c'],['a','b','d','e','g']];
const TAB_ROTTO=()=>[['a','c','d','e','f','g'],[],['g']];   // (11 dic, Graziano) la riga del Centro funziona gia' (6'), e' rotta solo quella di Action (12')
const TAB={cif:[],pos:[[168,30],[154,70],[170,70]],t:0,fl:0,ok:false,fine:false,errT:-9};
const tabLeva={x:206,y:52,w:14,h:30};
registraScena({
  id:'c2-tabellone',inventario:true,sfondo:'img/scene/firenze-via-di-novoli-pioggia.png',
  area:[[0,0],[2,0],[2,2],[0,2]],suggerimento:'',senzaEtichette:true,ambiente:{stanza:0,vento:.35,pioggia:.35,fuoco:0},
  disegnaSfondo(gg,s){R(0,0,W,H,'#0c0e12');
    gg.save();gg.fillStyle='#2b3038';gg.fillRect(14,8,212,104);gg.fillStyle='#454b55';gg.fillRect(14,8,212,2);gg.fillStyle='#1a1d22';gg.fillRect(14,110,212,2);   // cassa del tabellone
    gg.fillStyle='#050607';gg.fillRect(22,16,176,88);
    for(let i=0;i<7;i++){gg.globalAlpha=.12;gg.fillStyle='#9fb4c8';gg.fillRect(24+i*27,16,1,88)}gg.globalAlpha=1;   // gocce sul vetro
    const ok=TAB.ok,lum=ok?1:.95,amb='#ffab2e';
    gg.font='bold 10px monospace';gg.textBaseline='middle';gg.textAlign='left';
    for(const [txt,y] of [['1  CENTRO',42],['1  ACTION',82]]){gg.fillStyle='rgba(255,171,46,.12)';gg.fillText(txt,31,y+.6);gg.fillStyle=amb;gg.globalAlpha=lum;gg.fillText(txt,30,y);gg.globalAlpha=1}
    TAB.cif.forEach((on,k)=>{const [x0,y0]=TAB.pos[k];for(const [n,[x,y,w,h]] of Object.entries(TAB_SEG)){const acceso=on.includes(n);gg.fillStyle=acceso?amb:'#1d1408';gg.fillRect(x0+x,y0+y,w,h);if(acceso){gg.globalAlpha=.25;gg.fillRect(x0+x-.6,y0+y-.6,w+1.2,h+1.2);gg.globalAlpha=1}}});
    gg.fillStyle=amb;gg.fillRect(183,32,2,6);gg.fillRect(186,72,2,6);   // gli apici dei minuti
    if(TAB.fl>0){gg.globalAlpha=Math.min(.5,TAB.fl);gg.fillStyle=TAB.ok?'#ffd27a':'#ff5a40';gg.fillRect(22,16,176,88);gg.globalAlpha=1}
    const L=tabLeva;gg.fillStyle='#1a1d22';gg.fillRect(L.x,L.y,L.w,L.h);gg.fillStyle='#8a1f1a';const ly=TAB.ok?L.y+L.h-8:L.y+3;gg.fillRect(L.x+3,ly,L.w-6,6);gg.fillStyle='#c8382c';gg.fillRect(L.x+3,ly,L.w-6,1.5);   // leva per confermare
    gg.fillStyle='#9aa0aa';gg.font='5px monospace';gg.textAlign='center';gg.fillText('OK',L.x+L.w/2,L.y-4);
    gg.fillStyle='rgba(230,225,205,.75)';gg.font='6px monospace';gg.textAlign='left';gg.fillText('◄ fermata',4,116);
    gg.restore()},
  aggiorna(s,dt){TAB.t+=dt;TAB.fl=Math.max(0,TAB.fl-dt*1.2);if(TAB.ok&&!TAB.fine&&TAB.t-TAB.tOk>2.2){TAB.fine=true;NOV.fase='risolto';NOV.risolto=true;s.vaiScena('c2-novoli')}},
  giu(s,x,y){if(TAB.ok||TAB.fine)return;const L=tabLeva;
    if(x>=L.x-3&&x<=L.x+L.w+3&&y>=L.y-3&&y<=L.y+L.h+3){   // conferma
      const giusto=TAB.cif.every((on,k)=>on.length===TAB_OK[k].length&&TAB_OK[k].every(q=>on.includes(q)));
      if(giusto){TAB.ok=true;TAB.tOk=TAB.t;TAB.fl=.8;A.sfx.take();try{A.tone(110,1.2,'sine',.06,110);A.tone(220,1.2,'sine',.025,220)}catch(e){}}   // il tabellone si riaccende con un ronzio
      else{TAB.fl=.6;A.sfx.no();TAB.cif=TAB_ROTTO()}return}
    for(let k=1;k<TAB.cif.length;k++){   // la cifra del Centro (k=0) non si tocca
     const [x0,y0]=TAB.pos[k];for(const [n,[sx,sy,w,h]] of Object.entries(TAB_SEG)){if(x>=x0+sx-1.5&&x<=x0+sx+w+1.5&&y>=y0+sy-1.5&&y<=y0+sy+h+1.5){
      const on=TAB.cif[k],i=on.indexOf(n);if(i>=0)on.splice(i,1);else on.push(n);A.sfx.plic();return}}}
    if(x<14||x>226||y<8||y>112){NOV.fase='gioco';TAB.fine=true;s.vaiScena('c2-novoli')}},   // fuori dal tabellone: si torna alla fermata
  entra(s){TAB.cif=TAB_ROTTO();TAB.ok=false;TAB.fine=false;TAB.t=0;TAB.fl=0;A.say('');document.getElementById('bHint').style.display='none';fadeTo(0,.9);s.occupato=false}
});

/* ---------------- (20 nov) PANNELLO: coperchio al buio (torcia dell'attrezzo) + enigma dei fili al buio ----------------
   FASE 1 'coperchio': si vede solo dove punta la torcia (il dito). Sul coperchio graffiti (simbolo + numero d'ordine) e 4 viti con teste diverse, ognuna con un simbolo inciso accanto.
   Si sceglie la punta giusta dell'attrezzo (barra in basso) e si svitano le viti nell'ordine dei graffiti: punta sbagliata = errore, ordine sbagliato = le viti si riavvitano.
   FASE 2 'cade' il coperchio, FASE 3 'cavi' = la vecchia prova 3. Query: ?c2-pannello&cavi salta il coperchio.
   (testo storico, enigma dei fili:)
   Primo piano del vano del pannello (nessun personaggio). A sinistra 4 cavi colorati con la spina libera, a destra 4 prese con un simbolo inciso.
   La targhetta al centro mostra la regola: colore -> simbolo. Si trascina la spina di ogni cavo sulla presa giusta.
   PROVA 1: solo colore -> simbolo.   PROVA 2: prese rimescolate, regola nuova E ordine di collegamento (numeri sulla targhetta): un ordine sbagliato fa saltare tutto.
   PROVA 3: come la 2 ma al BUIO: si vede solo dove punta la luce della torcia (il dito), regola e simboli vanno letti e ricordati.
   Collegate le 4 spine: giuste = prova superata (lampo verde), sbagliate = scintille e cavi indietro. Superate tutte e 3 = sbloccato («CONTINUA…»). */
const PAN={img:new Image(),ys:[27.7,50.1,72.4,94.7],lx:71.8,rx:184.8,col:['#e23a2e','#f2c230','#3fbf4a','#3a7fe0'],
  prove:[   // simboli: 0 triangolo, 1 stella, 2 quadrato, 3 cerchio. presa = simbolo di ogni presa dall'alto; regola = simbolo di ogni colore (rosso, giallo, verde, blu); ord = posto di ogni colore nell'ordine di collegamento
    {presa:[2,3,1,0],regola:[3,0,1,2],ord:[1,3,0,2],buio:true}],
  r:0,next:0,luce:{x:120,y:60},cav:[],sp:[],stato:'gioca',tS:0,fl:0,drag:-1,esito:false,
  fase:'coperchio',viti:[],punta:-1,nv:0,cd:0};
const PAN_ORD=[2,0,3,1];   // ordine dei simboli sui graffiti: quadrato, triangolo, cerchio, stella
const PAN_GRAF=[{sim:2,n:1,x:98,y:36},{sim:0,n:2,x:146,y:42},{sim:3,n:3,x:104,y:70},{sim:1,n:4,x:148,y:74}];
const PAN_BIT=[1,4,3,0,5,2];   // punte nella barra: 0 croce, 1 taglio, 2 esagono, 3 torx, 4 quadra (inutile), 5 triangolare (inutile)
const PAN_SP=[];{let z=7;const rnd=()=>{z=(z*16807)%2147483647;return z/2147483647};for(let i=0;i<120;i++)PAN_SP.push({x:38+rnd()*164,y:8+rnd()*96,r:.4+rnd()*1.1,a:.08+rnd()*.25})}
const panViti=()=>[{x:58,y:24,t:3,sim:1},{x:182,y:24,t:0,sim:2},{x:58,y:88,t:2,sim:3},{x:182,y:88,t:1,sim:0}].map(v=>({...v,ord:PAN_ORD.indexOf(v.sim),st:0,a:0,sh:0}));
const panBitX=k=>120+(k-2.5)*20;
PAN.img.src='img/scene/pannello-aperto.png';
const panP=()=>PAN.prove[PAN.r];
function panTesta(gg,k,x,y,r,metal,hole){gg.save();gg.translate(x,y);
  if(metal){gg.beginPath();gg.arc(0,0,r,0,Math.PI*2);gg.fillStyle=metal;gg.fill();gg.strokeStyle='#15171c';gg.lineWidth=.7;gg.stroke();gg.beginPath();gg.arc(-r*.3,-r*.3,r*.35,0,Math.PI*2);gg.fillStyle='rgba(255,255,255,.18)';gg.fill()}
  gg.fillStyle=hole;const q=r*.62;
  if(k===0){gg.fillRect(-q,-q*.16,q*2,q*.32);gg.fillRect(-q*.16,-q,q*.32,q*2)}
  else if(k===1){gg.fillRect(-q,-q*.16,q*2,q*.32)}
  else if(k===4){gg.fillRect(-q*.7,-q*.7,q*1.4,q*1.4)}
  else{gg.beginPath();
    if(k===2){for(let i=0;i<6;i++){const a=i*Math.PI/3;gg[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}}
    else if(k===3){for(let i=0;i<12;i++){const a=i*Math.PI/6,m=i%2?q*.55:q*1.05;gg[i?'lineTo':'moveTo'](Math.cos(a)*m,Math.sin(a)*m)}}
    else{gg.moveTo(0,-q);gg.lineTo(q*.95,q*.7);gg.lineTo(-q*.95,q*.7)}
    gg.closePath();gg.fill()}
  gg.restore()}
function panCoperchio(gg,s,dy){gg.save();gg.translate(0,dy);
  gg.fillStyle='#464a54';gg.fillRect(36,6,168,100);gg.fillStyle='#5a5f6b';gg.fillRect(36,6,168,1.5);gg.fillRect(36,6,1.5,100);gg.fillStyle='#22252d';gg.fillRect(36,104.5,168,1.5);gg.fillRect(202.5,6,1.5,100);
  for(const p of PAN_SP){gg.globalAlpha=p.a;gg.fillStyle=p.a>.2?'#14161a':'#8a8f9a';gg.beginPath();gg.arc(p.x,p.y,p.r,0,6.3);gg.fill()}gg.globalAlpha=1;
  for(const v of PAN.viti){const sx=v.x<120?v.x+11:v.x-11,sy=v.y<60?v.y+9:v.y-9;panSim(gg,v.sim,sx+.5,sy+.5,2.7,'#7e8390');panSim(gg,v.sim,sx,sy,2.7,'#262930')}   // simbolo inciso accanto a ogni vite
  for(const g of PAN_GRAF){panSim(gg,g.sim,g.x,g.y,4.4,'rgba(215,220,230,.88)','rgba(40,44,52,.9)');gg.fillStyle='rgba(215,220,230,.9)';gg.font='bold 8px monospace';gg.textAlign='center';gg.textBaseline='middle';gg.fillText(String(g.n),g.x+10,g.y+.5)}   // graffiti: simbolo + posto nell'ordine
  for(const v of PAN.viti){if(v.st===2){gg.beginPath();gg.arc(v.x,v.y,4.6,0,Math.PI*2);gg.fillStyle='#101216';gg.fill();continue}
    const sh=v.sh>0?Math.sin(v.sh*60)*1.2:0,a=v.st===1?v.a:0;gg.save();gg.globalAlpha=1-a*.5;gg.translate(v.x+sh,v.y-a*5);gg.scale(1+a*.5,1+a*.5);gg.rotate(a*Math.PI*5);panTesta(gg,v.t,0,0,4.8,'#9aa0ab','#16181d');gg.restore()}
  gg.restore()}
function panBuio(gg,l){const gr=gg.createRadialGradient(l.x,l.y,7,l.x,l.y,31);gr.addColorStop(0,'rgba(4,5,9,0)');gr.addColorStop(1,'rgba(4,5,9,.97)');gg.fillStyle=gr;gg.fillRect(0,0,W,H)}
function panViteFail(x,y){for(const v of PAN.viti){v.st=0;v.a=0}PAN.nv=0;PAN.fl=1;PAN.esito=false;A.sfx.no();for(let n=0;n<30;n++)PAN.sp.push({x,y,vx:(Math.random()-.5)*80,vy:-Math.random()*40,t:0,c:Math.random()<.5?'#ffe27a':'#ffffff'})}
const panBitIdx=(x,y)=>{if(y<96)return -1;for(let k=0;k<6;k++)if(Math.abs(x-panBitX(k))<10)return k;return -1};
function panViteProva(x,y,bit){let b=null,bd=10;for(const v of PAN.viti){if(v.st)continue;const d=Math.hypot(x-v.x,y-v.y);if(d<bd){bd=d;b=v}}if(!b){A.sfx.plic();return}
  if(bit!==b.t){b.sh=.35;A.sfx.no();return}   // punta sbagliata per questa testa
  if(b.ord!==PAN.nv){panViteFail(b.x,b.y);return}    // punta giusta ma ordine sbagliato
  b.st=1;b.a=0;PAN.nv++;A.sfx.plic()}
function panPunta(gg,x,y,ghost,sc){sc=sc||1;gg.save();gg.globalAlpha=ghost?.3:1;gg.translate(x,y);gg.scale(sc,-sc);gg.translate(-x,-y);   // cacciavite con la punta in (x,y)
  gg.fillStyle='#d2691e';gg.fillRect(x-2.6,y-18,5.2,9);gg.fillStyle='#8a4210';gg.fillRect(x-2.6,y-18,1.2,9);gg.fillStyle='#ff9a4a';gg.fillRect(x+1.2,y-17,.8,7);
  gg.fillStyle='#b8bcc6';gg.fillRect(x-1,y-9,2,8);gg.fillStyle='#eef1f6';gg.fillRect(x-1,y-9,.6,8);
  gg.fillStyle='#8f949f';gg.beginPath();gg.moveTo(x-1.4,y-1);gg.lineTo(x+1.4,y-1);gg.lineTo(x+.6,y+1);gg.lineTo(x-.6,y+1);gg.closePath();gg.fill();gg.restore()}
const panBersaglio=i=>panP().presa.indexOf(panP().regola[i]);   // presa giusta del cavo i
function panSim(gg,k,x,y,r,fill,out){gg.beginPath();
  if(k===0){gg.moveTo(x,y-r);gg.lineTo(x+r*.95,y+r*.75);gg.lineTo(x-r*.95,y+r*.75);gg.closePath()}
  else if(k===1){for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r*1.05;gg[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q)}gg.closePath()}
  else if(k===2){gg.rect(x-r*.8,y-r*.8,r*1.6,r*1.6)}
  else gg.arc(x,y,r*.85,0,Math.PI*2);
  gg.fillStyle=fill;gg.fill();if(out){gg.strokeStyle=out;gg.lineWidth=.7;gg.stroke()}}
function panCavo(gg,ax,ay,bx,by,col){const d=Math.hypot(bx-ax,by-ay);if(d>1.5){const mx=(ax+bx)/2,my=(ay+by)/2+Math.min(20,d*.26);
    gg.lineCap='round';gg.lineJoin='round';
    for(const [w,c,dx,dy] of [[3.6,'#0c0e16',0,0],[2.3,col,0,0],[.7,'rgba(255,255,255,.4)',-.5,-.6]]){gg.beginPath();gg.moveTo(ax+dx,ay+dy);gg.quadraticCurveTo(mx+dx,my+dy,bx+dx,by+dy);gg.strokeStyle=c;gg.lineWidth=w;gg.stroke()}}
  gg.beginPath();gg.arc(bx,by,4.8,0,Math.PI*2);gg.fillStyle='#0c0e16';gg.fill();   // spina
  gg.beginPath();gg.arc(bx,by,3.8,0,Math.PI*2);gg.fillStyle=col;gg.fill();
  gg.beginPath();gg.arc(bx,by,1.7,0,Math.PI*2);gg.fillStyle='rgba(0,0,0,.45)';gg.fill();
  gg.beginPath();gg.arc(bx-1.3,by-1.4,.9,0,Math.PI*2);gg.fillStyle='rgba(255,255,255,.7)';gg.fill()}
function panReset(){PAN.cav=PAN.col.map((c,i)=>({x:PAN.lx,y:PAN.ys[i],on:-1}));PAN.sp=[];PAN.stato='gioca';PAN.tS=0;PAN.fl=0;PAN.drag=-1;PAN.next=0}
function panPresa(x,y){let b=-1,bd=12;for(let j=0;j<4;j++){const d=Math.hypot(x-PAN.rx,y-PAN.ys[j]);if(d<bd){bd=d;b=j}}return b}
function panInnesca(esito){PAN.esito=esito;PAN.stato='verifica';PAN.tS=0}
function panInfila(i,j){const P=panP();PAN.cav[i].on=j;
  if(P.ord&&P.ord[i]!==PAN.next){panInnesca(false);return}   // ordine di collegamento sbagliato: salta subito
  PAN.next++;if(PAN.cav.every(c=>c.on>=0))panInnesca(PAN.cav.every((c,k)=>c.on===panBersaglio(k)))}
registraScena({
  id:'c2-pannello',sfondo:'img/scene/pannello-aperto.png',
  area:[[0,0],[2,0],[2,2],[0,2]],suggerimento:'',senzaEtichette:true,ambiente:{stanza:0,vento:0,pioggia:0,fuoco:0},
  disegnaSfondo(gg,s){R(0,0,W,H,'#0a0c12');gg.save();gg.imageSmoothingEnabled=true;gg.imageSmoothingQuality='high';if(PAN.img.complete&&PAN.img.naturalWidth)gg.drawImage(PAN.img,0,0,W,H);gg.restore();
    if(!PAN.cav.length)return;const P=panP(),ok=PAN.stato==='sbloccato';
    if(PAN.fase!=='coperchio'){gg.save();
    // targhetta: la regola (colore -> simbolo, ed eventualmente il numero d'ordine) incisa
    for(let i=0;i<4;i++){const y=48.4+i*7.2;
      gg.beginPath();gg.arc(101,y,2.3,0,Math.PI*2);gg.fillStyle=PAN.col[i];gg.fill();gg.strokeStyle='#2a1c0c';gg.lineWidth=.6;gg.stroke();
      gg.strokeStyle='#3a2810';gg.lineWidth=.9;gg.lineCap='round';gg.beginPath();gg.moveTo(108,y);gg.lineTo(127,y);gg.moveTo(123.5,y-2);gg.lineTo(127,y);gg.lineTo(123.5,y+2);gg.stroke();
      panSim(gg,P.regola[i],135,y,2.7,'#3a2810','#241608');
      if(P.ord){gg.fillStyle='#3a2810';gg.font='bold 6.5px monospace';gg.textAlign='center';gg.textBaseline='middle';gg.fillText(String(P.ord[i]+1),152,y+.4)}}
    // simboli accanto alle prese di destra
    for(let j=0;j<4;j++)panSim(gg,P.presa[j],203,PAN.ys[j],3.6,ok?'#7be07b':'#e9e0bd','#14100a');
    // prova 3: buio, si vede solo dove punta la torcia (il dito)
    if(P.buio&&!ok){const l=PAN.luce,gr=gg.createRadialGradient(l.x,l.y,12,l.x,l.y,43);gr.addColorStop(0,'rgba(4,5,9,0)');gr.addColorStop(1,'rgba(4,5,9,.975)');gg.fillStyle=gr;gg.fillRect(0,0,W,H)}
    // anelli colorati delle prese di sinistra (da dove partono i cavi)
    for(let i=0;i<4;i++){gg.beginPath();gg.arc(PAN.lx,PAN.ys[i],9.6,0,Math.PI*2);gg.strokeStyle=PAN.col[i];gg.lineWidth=1.7;gg.globalAlpha=.9;gg.stroke();gg.globalAlpha=1}
    // presa di destra evidenziata quando una spina e' vicina
    if(PAN.drag>=0){const c=PAN.cav[PAN.drag],j=panPresa(c.x,c.y);if(j>=0){gg.beginPath();gg.arc(PAN.rx,PAN.ys[j],10.6,0,Math.PI*2);gg.strokeStyle='rgba(255,255,255,'+(.5+.3*Math.sin(s.t*10))+')';gg.lineWidth=1.2;gg.stroke()}}
    // cavi: prima quelli fermi, poi quello trascinato
    for(const i of [0,1,2,3].sort((a,b)=>(a===PAN.drag)-(b===PAN.drag))){const c=PAN.cav[i];panCavo(gg,PAN.lx,PAN.ys[i],c.x,c.y,PAN.col[i])}
    gg.restore()}
    // scintille e lampi
    for(const p of PAN.sp){gg.globalAlpha=Math.max(0,1-p.t*2.2);gg.fillStyle=p.c;gg.fillRect(p.x,p.y,1.2,1.2)}gg.globalAlpha=1;
    if(PAN.fl>0){gg.globalAlpha=Math.min(.45,PAN.fl*.5);gg.fillStyle=PAN.esito?'#9dff9d':'#ff5a40';gg.fillRect(0,0,W,H);gg.globalAlpha=1}
    if(PAN.fase!=='cavi'){const dy=PAN.fase==='cade'?Math.pow(PAN.cd/.9,2)*130:0;panCoperchio(gg,s,dy);panBuio(gg,PAN.luce);
      if(PAN.fase==='coperchio'){   // barra delle punte dell'attrezzo (sempre visibile)
        gg.fillStyle='rgba(8,10,14,.94)';gg.fillRect(0,96,W,24);gg.fillStyle='#2a2f3a';gg.fillRect(0,96,W,.8);
        for(let k=0;k<6;k++){const bx=panBitX(k),bit=PAN_BIT[k];gg.fillStyle='#171a22';gg.fillRect(bx-9.5,98,19,21);gg.strokeStyle='#3a4150';gg.lineWidth=.7;gg.strokeRect(bx-9.5,98,19,21);
          panPunta(gg,bx-3.5,100,PAN.db===bit);   // il cacciavite da trascinare sulla vite
          gg.beginPath();gg.arc(bx+5,108,4.4,0,Math.PI*2);gg.fillStyle='#3a3f4a';gg.fill();panTesta(gg,bit,bx+5,108,3.6,null,'#e9e0bd')}   // legenda: forma della punta
        }
      if(PAN.db>=0&&PAN.fase==='coperchio'){const q=PAN.dp;panPunta(gg,q.x,q.y,false,2.4);gg.beginPath();gg.arc(q.x+15,q.y+16,9,0,Math.PI*2);gg.fillStyle='#3a3f4a';gg.fill();panTesta(gg,PAN.db,q.x+15,q.y+16,7.4,null,'#ffd24a')}
      
      for(const p of PAN.sp){gg.globalAlpha=Math.max(0,1-p.t*2.2);gg.fillStyle=p.c;gg.fillRect(p.x,p.y,1.4,1.4)}gg.globalAlpha=1;
      if(PAN.fl>0){gg.globalAlpha=Math.min(.45,PAN.fl*.5);gg.fillStyle=PAN.esito?'#9dff9d':'#ff5a40';gg.fillRect(0,0,W,H);gg.globalAlpha=1}}},
  aggiorna(s,dt){if(!PAN.cav.length)return;
    PAN.fl=Math.max(0,PAN.fl-dt*1.4);for(const p of PAN.sp){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=60*dt}PAN.sp=PAN.sp.filter(p=>p.t<.5);
    if(PAN.fase==='coperchio'){for(const v of PAN.viti){if(v.sh>0)v.sh=Math.max(0,v.sh-dt);if(v.st===1){v.a+=dt*1.5;if(v.a>=1){v.st=2;A.sfx.thud()}}}
      if(PAN.viti.every(v=>v.st===2)){PAN.fase='cade';PAN.cd=0}return}
    if(PAN.fase==='cade'){PAN.cd+=dt;if(PAN.cd>.9){PAN.fase='cavi';PAN.fl=.7;PAN.esito=true;A.sfx.thud()}return}
    if(PAN.stato==='sbloccato'){PAN.tS+=dt;if(PAN.tS>2.4&&!PAN.fine){PAN.fine=true;CH.ritorno=true;s.vaiScena('c2-chiosco')}}   // risolto: si torna a Nick e Igor davanti al casello
    PAN.cav.forEach((c,i)=>{if(i===PAN.drag)return;const tx=c.on>=0?PAN.rx:PAN.lx,ty=c.on>=0?PAN.ys[c.on]:PAN.ys[i],k=Math.min(1,dt*(c.on>=0?30:11));c.x+=(tx-c.x)*k;c.y+=(ty-c.y)*k});   // le spine rilasciate tornano a casa o si infilano nella presa
    if(PAN.stato==='verifica'){PAN.tS+=dt;if(PAN.tS>.45){
      if(PAN.esito){PAN.fl=1;A.sfx.take();if(PAN.r<PAN.prove.length-1){PAN.stato='avanza';PAN.tS=0}else{PAN.stato='sbloccato';PAN.tS=0}}
      else{PAN.stato='gioca';PAN.fl=1;PAN.next=0;A.sfx.no();for(let j=0;j<4;j++)for(let n=0;n<10;n++)PAN.sp.push({x:PAN.rx,y:PAN.ys[j],vx:(Math.random()-.4)*60,vy:-Math.random()*40,t:0,c:Math.random()<.5?'#ffe27a':'#ffffff'});
        for(const c of PAN.cav)c.on=-1}}}
    else if(PAN.stato==='avanza'){PAN.tS+=dt;if(PAN.tS>1.5){PAN.r++;panReset();PAN.fl=.6;PAN.esito=true;A.sfx.thud()}}},   // il pannello "si riavvia" con una nuova combinazione
  giu(s,x,y){if(PAN.fase!=='cavi'){if(PAN.fase==='coperchio'){const k=panBitIdx(x,y);if(k>=0){PAN.db=PAN_BIT[k];PAN.dp={x,y};PAN.luce={x,y};A.sfx.plic()}else PAN.luce={x,y}}return}if(panP().buio)PAN.luce={x,y};if(PAN.stato!=='gioca')return;let b=-1,bd=10;PAN.cav.forEach((c,i)=>{const d=Math.hypot(x-c.x,y-c.y);if(d<bd){bd=d;b=i}});if(b<0)return;
    if(PAN.cav[b].on>=0&&panP().ord){for(const c of PAN.cav)c.on=-1;PAN.next=0;A.sfx.no();return}   // con l'ordine obbligato, staccare un cavo gia' collegato fa ripartire la sequenza
    PAN.drag=b;PAN.cav[b].on=-1;PAN.cav[b].x=x;PAN.cav[b].y=y;A.sfx.plic()},
  muovi(s,x,y){if(PAN.fase!=='cavi'){if(PAN.fase==='coperchio'){if(PAN.db>=0)PAN.dp={x,y};PAN.luce={x,y}}return}if(panP().buio)PAN.luce={x,y};if(PAN.drag<0)return;const c=PAN.cav[PAN.drag];c.x=x;c.y=y},
  su(s,x,y){if(PAN.fase==='coperchio'&&PAN.db>=0){const b=PAN.db;PAN.db=-1;if(y<96)panViteProva(x,y,b);return}if(PAN.drag<0)return;const i=PAN.drag;PAN.drag=-1;const c=PAN.cav[i],j=panPresa(c.x,c.y);
    if(j>=0&&!PAN.cav.some(q=>q.on===j)){A.sfx.thud();panInfila(i,j)}else A.sfx.plic()},
  entra(s){PAN.r=0;PAN.fase=/[?&](cavi|prova)/.test(location.search)?'cavi':'coperchio';PAN.viti=panViti();PAN.fine=false;PAN.punta=-1;PAN.db=-1;PAN.dp={x:120,y:60};PAN.nv=0;PAN.cd=0;PAN.luce={x:120,y:60};panReset();A.say('');document.getElementById('bHint').style.display='none';fadeTo(0,.9);s.occupato=false}
});

/* la visuale del Ponte del Diavolo senza simbolo: a sinistra del furgone */
registraScena({
  id:'c2-ponte-vista',inventario:true,sfondo:'img/scene/ponte-senza-simboli.png',
  giocatore:'protagonista-esterno',nomeGiocatore:'NICK',
  partenza:{x:226,y:112,dir:'W'},
  area:[[2,114],[100,114],[130,108],[238,104],[238,119],[2,119]],ostacoli:[],
  rif:[112,1],audioPassi:false,
  ambiente:{stanza:0,vento:.35,foglie:.2,aria:.4,pioggia:0,fuoco:0},
  aggiorna(s,dt){ambienteGiorno(dt,false)},
  suggerimento:'',senzaEtichette:true,
  entra(s){fadeTo(0,2);const p=s.giocatore;
    s.sequenza(async()=>{await pausa(.4);await p.vaiA(150,112,false,'N');p.dir='N';await pausa(2.2);
      for(const t of ['Nulla…','Che stupido!','Sono venuto sin qui… cosa mi aspettavo di trovare?','Per uno stupido sogno…'])await dn(s,p,t);
      FIATO.suona('protagonista-esterno','sospiro',1,.9);await pausa(.8);
      s.vaiScena('c2-ponte',{x:6,y:118,dir:'E'})})}
});

/* ---------------- (18 nov) FILMATO: il Ponte del Diavolo (var2) ----------------
   Vista dall'imbocco: la strada del ponte sale e si restringe verso il fondo. Camera a foro stenopeico: orizzonte y=40 (punto di fuga del ponte), F=330, 1,6 m;
   ogni punto del pavimento e' (profondita' Z in m, corsia f tra bordo sinistro e destro): y = 40 + F*1,6/Z, x = bordo sx(y) + (bordo dx - bordo sx)*f.
   Lara cammina verso di noi sul lato destro (f=.62), Nick va nel verso opposto sul lato sinistro (f=.30), a 1,6 m/s: scala e passo seguono la prospettiva
   (rif [100,2.016] = orizzonte 40). Si incontrano a meta' ponte: Lara dice "Ehilà!" (voce vera) e prosegue fino a sparire a destra; Nick si ferma, si volta e commenta. */
const PF={F:330,HC:1.6,YH:40,V:1.6,VL:2.0};   // VL: velocita' di Lara (passo deciso)
const BORDO_SX=[[40,102],[48,108],[60,113],[75,128],[90,136],[120,138]];
function bordoSx(y){const P=BORDO_SX;if(y<=P[0][0])return P[0][1];for(let i=1;i<P.length;i++)if(y<=P[i][0])return P[i-1][1]+(P[i][1]-P[i-1][1])*(y-P[i-1][0])/(P[i][0]-P[i-1][0]);return P[P.length-1][1]}
const bordoDx=y=>112+(y-45)/.37;
const yZ=z=>PF.YH+PF.F*PF.HC/z;
function corsia(z,f){const y=yZ(z),l=bordoSx(y),r=bordoDx(y);return [l+(r-l)*f,y]}
const FP={};
const MELA_IMG=mkImg('img/emb/mela_r2.png');   // (18 nov) la mela rossa che cade a Lara dopo l'Ehila'
const LARA_WALK=mkImg('img/emb/lara_walk_r1.png');   // camminata vera (8 pose, gambe che alternano): sostituisce le walk_S dell'atlante, che erano 4 pose ripetute con la stessa gamba avanti
function muovi(p,z,f,dir,fermo,dt,vel){const [x,y]=corsia(z,f);p.x=x;p.y=y;p.dir=dir;
  if(fermo){p.state='idle';return}p.state='walk';p.v=1;p.bob=p.n==='lara-croft'?0:1.0;p.fase+=(vel||PF.V)*(dt||1/30)/1.5}   // (18 nov) Lara senza saltello: i piedi restano sul terreno   // (18 nov) il ciclo del passo (due passi = 1,5 m) avanza con la distanza REALE percorsa: la camminata si vede anche in lontananza
registraScena({
  id:'c2-ponte-film',sfondo:'img/scene/ponte-diavolo-var2.png',
  giocatore:'protagonista-esterno',nomeGiocatore:'NICK',partenza:{x:188,y:116,dir:'N'},
  attori:[{nome:'lara-croft',etichetta:'LARA',x:140,y:60,dir:'S'}],
  area:[[0,0],[2,0],[2,2],[0,2]],rif:[100,2.016],audioPassi:false,
  ambiente:{stanza:0,vento:.35,foglie:.3,aria:.4,pioggia:0,fuoco:0},suggerimento:'',senzaEtichette:true,
  punti:[FP.melaPunto={nome:'',rect:[0,0,0,0],visibile:()=>!!FP.melaPronta&&!FP.melaRaccolta,cammina:{x:0,y:0,dir:'E'},usa:async(s,p)=>{
    FP.melaRaccolta=true;const mx=FP.mela.x-13;p.dir='E';if(Math.abs(mx-p.x)>2){p.state='walk';p.v=1;await new Promise(r=>{const iv=setInterval(()=>{p.fase+=.03*1.6/1.5;p.x+=Math.sign(mx-p.x)*Math.min(Math.abs(mx-p.x),.9);if(Math.abs(mx-p.x)<.5){clearInterval(iv);r()}},30)})}
    p.state='idle';p.dir='E';p.pickUp();await pausa(.7);FP.mela=null;sfx.raccogli();A.sting('scoperta',.5);A.giveItem('mela');C2.mela=true;await pausa(1.4);FP.fine=true;s.vaiScena('c2-scale',{x:150,y:60,dir:'S'})}}],
  sopra(gg,s){const m=FP.mela;if(!m||!MELA_IMG.complete||!MELA_IMG.naturalWidth)return;
    const w=Math.max(4,6*(m.y-40)/60),h0=.9*(m.y-40)/1.6,u=(FP.t-m.t0)/.5;let h=0;
    if(u<0)return;if(u<1)h=h0*(1-u*u);else if(u<1.35)h=h0*.12*Math.sin(Math.PI*(u-1)/.35);
    ell(m.x,m.y+.4,w*.5,1,'#000',.3);gg.save();gg.imageSmoothingEnabled=false;gg.drawImage(MELA_IMG,Math.round(m.x-w/2),Math.round(m.y-h-w+1),w,w);
    if(FP.melaPronta&&!FP.melaRaccolta&&Math.sin(FP.t*5)>.3){gg.fillStyle='#fff';const cx=Math.round(m.x+w*.3),cy=Math.round(m.y-w-1);gg.fillRect(cx-2,cy,5,1);gg.fillRect(cx,cy-2,1,5)}
    gg.restore()},
  entra(s){Object.assign(FP,{mela:null,melaCaduta:false,melaT:0,melaPronta:false,melaRaccolta:false,attesaMela:false,patch:false,t:0,zn:6.95,zl:40,alphaL:1,incontro:false,laraFine:false,nickFermo:false,fine:false});s.occupato=true;document.getElementById('bHint').style.display='none';fadeTo(0,1.2)},
  aggiorna(s,dt){
    const n=s.giocatore,l=s.attori['lara-croft'];if(!n||!l)return;FP.t+=dt;
    if(!l._alfa){const d0=l.draw.bind(l);l.draw=function(sc){g.save();g.globalAlpha=FP.alphaL;d0(sc);g.restore()};l._alfa=1}   // Lara emerge dalla lontananza (trasparenza che sale)
    if(!FP.patch&&LARA_WALK.complete&&LARA_WALK.naturalWidth&&l.c&&l.c.ready){FP.patch=true;const c0=l.c,fr={...c0.fr};for(let i=0;i<8;i++)fr['walk_S_'+(i+1)]={x:i*c0.w,y:0,w:c0.w,h:c0.h};l.c={...c0,img:LARA_WALK,fr}}
    if(!FP.nickFermo){FP.zn+=PF.V*dt;muovi(n,FP.zn,.30,'N',false,dt)}else{n.state='idle'}
    if(!FP.laraFine){FP.zl-=PF.VL*dt;muovi(l,FP.zl,.62+.16*Math.max(0,Math.min(1,(yZ(FP.zl)-108)/14)),'S',false,dt,PF.VL);if(l.x>246){FP.laraFine=true;l.visibile=false}}
    if(FP.melaT&&!FP.mela&&!FP.melaCaduta&&FP.t>=FP.melaT){FP.melaCaduta=true;FP.mela={x:l.x+1,y:l.y,t0:FP.t};setTimeout(()=>{A.tone(210,.09,'sine',.05,120,.2,.3);A.nburst(900,4,.02,.02,'bandpass',.2,.3)},500);setTimeout(()=>{A.tone(260,.05,'sine',.025,170,.2,.3)},690)}
    if(FP.mela&&!FP.melaPronta&&!FP.melaRaccolta&&FP.t>=FP.mela.t0+.75){FP.melaPronta=true;const m=FP.mela,w=Math.max(4,6*(m.y-40)/60);FP.melaPunto.rect=[Math.round(m.x-7),Math.round(m.y-12),14,14];FP.melaPunto.cammina={x:n.x,y:n.y,dir:'E'}}
    if(!FP.incontro&&FP.zn>=FP.zl-.3){FP.incontro=true;FP.nickFermo=true;
      s.dici(l,'Ehilà!',{clip:'audio/versi/lara_ehila_r1.mp3',frontale:false});FP.melaT=FP.t+.6;   // (voce vera) Lara saluta e continua a camminare
      s.sequenza(async()=>{await pausa(1.1);n.dir='S';await pausa(.7);await s.dici(n,'Eppure mi pare di averla già vista.',{});await pausa(1.0);FP.attesaMela=true;const nx=n.x,ny=n.y;n.vaiA=async(x,y)=>x===nx&&y===ny})}}   // (18 nov) ora Nick puo' raccogliere la mela: il filmato prosegue verso le scale solo dopo   // (18 nov) vaiScena fa gia' la sua dissolvenza: una dissolvenza in piu' bloccava il passaggio alle scale
});

/* ---------------- (18 nov) FILMATO: il ritorno. Dopo il motore del Flusso Canalizzatore Nick risale le scale e ritraversa il ponte verso di noi (stessa visuale e stessa prospettiva del
   filmato dell'incontro con Lara), poi arriva al furgone. Nick percorre la corsia sinistra da lontano (Z=30 m) a vicino (Z=6,95 m). ---------------- */
const RIT={zn:30,t:0,fine:false};
registraScena({
  id:'c2-ritorno',sfondo:'img/scene/ponte-diavolo-var2.png',
  giocatore:'protagonista-esterno',nomeGiocatore:'NICK',partenza:{x:120,y:60,dir:'S'},
  area:[[0,0],[2,0],[2,2],[0,2]],rif:[100,2.016],audioPassi:false,
  ambiente:{stanza:0,vento:.35,foglie:.3,aria:.4,pioggia:0,fuoco:0},suggerimento:'',senzaEtichette:true,
  entra(s){Object.assign(RIT,{zn:30,t:0,fine:false,v:C2.corsaFinale?4.6:2.4});if(C2.corsaFinale&&s.giocatore)s.giocatore.corsa=true;s.occupato=true;document.getElementById('bHint').style.display='none';fadeTo(0,1.0)},
  aggiorna(s,dt){const n=s.giocatore;if(!n)return;RIT.t+=dt;
    if(RIT.zn>6.95){RIT.zn-=RIT.v*dt;n.corsa=!!C2.corsaFinale;muovi(n,RIT.zn,.30,'S',false,dt,RIT.v)}
    else if(!RIT.fine){RIT.fine=true;n.state='idle';s.sequenza(async()=>{await pausa(.3);s.vaiScena('c2-ponte',C2.corsaFinale?{x:238,y:112,dir:'W'}:{x:6,y:118,dir:'E'})})}}   // (18 nov) nel finale Nick arriva al furgone da DESTRA
});

/* ---------------- (18 nov) FILMATO: Nick scende le scale (var1) ----------------
   Camera alta, dall'alto della scalinata: la rampa scende in diagonale verso l'alto-sinistra dello schermo (si allontana dalla camera) e finisce nello spiazzo.
   Nick parte dalla CIMA (in basso, vicino alla camera: grande), scende la rampa verso SINISTRA (pose di profilo dall'alto, un abbassamento a ogni gradino), in fondo GIRA e
   va verso il CENTRO dello spiazzo (pose da dietro e dall'alto). Altezza: ~35 px in cima, ~25 px nello spiazzo (stessa prospettiva dello sfondo).
   Pose: nick_scale_r2.png (ChatGPT gventroni, _strumenti/c2_nick_scale2.py): celle 0-3 profilo sinistro che scende, 4-7 da dietro che cammina. */
const NS={img:mkImg('img/emb/nick_scale_r2.png'),t:0,fine:false};
const NS_PERCORSO=[[138,117],[104,101],[76,87],[86,77],[104,67],[121,60]];   // cima della rampa -> fondo della rampa -> centro dello spiazzo
const NS_RAMPA=2;   // indice del punto in cui finisce la rampa (qui Nick gira)
function nsPos(d){let acc=0;for(let i=1;i<NS_PERCORSO.length;i++){const a=NS_PERCORSO[i-1],b=NS_PERCORSO[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<=acc+L){const u=(d-acc)/L;return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,i-1,acc]}acc+=L}const e=NS_PERCORSO[NS_PERCORSO.length-1];return [e[0],e[1],NS_PERCORSO.length,acc]}
const NS_LUNG=NS_PERCORSO.reduce((t,p,i)=>i?t+Math.hypot(p[0]-NS_PERCORSO[i-1][0],p[1]-NS_PERCORSO[i-1][1]):0,0);
const NS_V=13.5,NS_T1=1.1,NS_T2=1.2,NS_TC=(NS_LUNG-NS_V*(NS_T1+NS_T2)/2)/NS_V,NS_TOT=NS_T1+NS_TC+NS_T2;   // partenza e arresto morbidi: accelera, va a regime, rallenta
const NS_DTURN=NS_PERCORSO.slice(0,NS_RAMPA+1).reduce((t,p,i)=>i?t+Math.hypot(p[0]-NS_PERCORSO[i-1][0],p[1]-NS_PERCORSO[i-1][1]):0,0);
function nsDist(t){if(t<=0)return 0;if(t<NS_T1)return NS_V*t*t/(2*NS_T1);if(t<NS_T1+NS_TC)return NS_V*NS_T1/2+NS_V*(t-NS_T1);
  const u=t-NS_T1-NS_TC;if(u<NS_T2)return NS_V*NS_T1/2+NS_V*NS_TC+NS_V*(u-u*u/(2*NS_T2));return NS_LUNG}
registraScena({
  id:'c2-scale',sfondo:'img/scene/ponte-diavolo-var1.png',area:[[0,0],[2,0],[2,2],[0,2]],suggerimento:'',senzaEtichette:true,
  ambiente:{stanza:0,vento:.25,foglie:.1,aria:.3,pioggia:0,fuoco:0},
  entra(s){NS.t=0;NS.fine=false;s.occupato=true;document.getElementById('bHint').style.display='none';A.say('');fadeTo(0,1.2)},
  aggiorna(s,dt){NS.t+=dt;if(!NS.fine&&NS.t>.8+NS_TOT+2.2){NS.fine=true;s.vaiScena('c2-capra',{x:176,y:109,dir:'W'})}},   // (18 nov) dalle scale alla scena della capra
  sopra(gg,s){
    const im=NS.img;if(!(im.complete&&im.naturalWidth))return;const tt=Math.max(0,NS.t-.8),d=nsDist(tt),[x,y0,seg]=nsPos(d),camminando=tt>0&&tt<NS_TOT-.05;
    const hLog=32+(y0-40)*.22,sc=hLog/34,w=120/RS*sc,h=150/RS*sc;
    const passoR=d/15,passoD=d/19,rampa=d<NS_DTURN;   // una mezza falcata ogni ~7,5 px sulla rampa (un gradino), ~9,5 px sul piano
    const dip=camminando?(rampa?Math.abs(Math.sin(passoR*Math.PI*2))*1.7:Math.abs(Math.sin(passoD*Math.PI*2))*.6):0;
    const ox=x,oy=y0+dip*sc;ell(ox,oy+.6,7*sc,2*sc,'#000',.35);
    const disegna=(f,a)=>{gg.globalAlpha=a;gg.imageSmoothingEnabled=false;gg.drawImage(im,f*120,0,120,150,Math.round(ox-w/2),Math.round(oy-h+sc),w,h)};
    gg.save();
    const fP=camminando||d<NS_DTURN?Math.floor(passoR*4)%4:0,fD=4+(camminando?Math.floor(passoD*4)%4:0);
    if(d<NS_DTURN)disegna(fP,1);
    else if(d<NS_DTURN+9){const u=(d-NS_DTURN)/9;disegna(fP,1-u);disegna(fD,u)}   // la svolta: dissolvenza dalle pose di profilo a quelle da dietro
    else disegna(fD,1);
    gg.restore()}
});

/* ---------------- (18 nov) SCENA DELLA CAPRA (var5): omaggio a Broken Sword ----------------
   Il tavolo e' quello dello sfondo (a sinistra, piedi a y~95). Accanto al tavolo, PIU' VICINO ALLO SCHERMO (y 107), il macchinario con il Flusso Canalizzatore
   (generatore con il pannello sul fianco sinistro); la capra e' legata al tavolo con una corda. Prospettiva: orizzonte y=40 (rif [100,2.016]), px/m=(y-40)/1,6.
   Per ora SOLO la messa in scena: la logica della capra (cariche, corda, soluzione) va definita con l'utente. */
function s_capraNick(){const sc=scenes['c2-capra'];return sc&&sc.giocatore}
function s_capraCapra(){const sc=scenes['c2-capra'];return sc&&sc.attori&&sc.attori.capra}
/* STATO: nutrita = la capra ha mangiato la mela (smette di attaccare); on = il macchinario ha il fusibile (vibra e ronza); busy = sequenza in corso */
const CAPS={nutrita:false,on:false,busy:false,t:0,last:0,hum:null};
const CAPRA={mac:mkImg('img/emb/macchinario_flusso_r3.png'),macOff:mkImg('img/emb/macchinario_flusso_r3_off.png'),MX:50,MY:112,TX:51,TY:96,GX:98,GY:99,L:60,YX:.177,YY:.407};
/* pose nuove (ChatGPT, account gventroni): nick_spavento_r1 (8 celle 124x150), capra_cariche_r2 (8 celle 160x110), capra_mangia_r1 (8 celle 160x110), nick_offre_r1 (4 celle 160x150)
   capra: 0 bela, 1 testa bassa, 2-4 carica, 5 frenata a fine corda, 6 sbuffa, 7 torna indietro | mangia: 0 annusa, 1 morde, 2-5 mastica, 6 deglutisce, 7 soddisfatta
   Nick: spavento 0 sorpreso, 1 salto, 2 atterra, 3-6 passi indietro, 7 ansima | offre 0 mela sul palmo, 1 palmo vuoto, 2 rilassato, 3 tocca il cappello */
const CAP_P={nick:mkImg('img/emb/nick_spavento_r1.png'),capra:mkImg('img/emb/capra_cariche_r2.png'),mangia:mkImg('img/emb/capra_mangia_r1.png'),offre:mkImg('img/emb/nick_offre_r1.png'),atl:mkImg('img/char-r19/capra.png'),tesa:mkImg('img/emb/capra_tesa_r1.png'),cammina:mkImg('img/emb/capra_cammina_r1.png'),n:-1,c:-1,m:-1,o:-1,t:-1,w:-1,davanti:false};   // t = pose con la corda TESA, w = camminata all'indietro
/* punto dove finisce la corda dello sprite (coda a terra), in px della cella: la corda del tavolo si attacca LI' (e' la stessa corda legata al collo della capra) */
const CODA={t:[[14,63],[23,63],[0,59],[30,60]],w:[[36,103],[43,101],[34,102],[43,102],[44,102],[38,102]],idle:[17,75],c:[[39,100],[36,101],[32,101],[51,101],[20,101],[9,90],[40,100],[38,101]],m:[[44,102],[45,101],[44,102],[44,102],[45,102],[44,102],[45,102],[45,102]]};
window.__CAP={CAPS,CAP_P,CAPRA,ronzio};   // (debug)
const capraPose=()=>[CAP_P.nick,CAP_P.capra,CAP_P.mangia,CAP_P.offre,CAP_P.atl,CAP_P.tesa,CAP_P.cammina].every(i=>i.complete&&i.naturalWidth>0);
function disegnaPosa(g,a,img,i,CW,CH,sh,sx0=0,ax=CW/2){if(!a||i<0)return;const sc=a.scala(),w=CW/RS*sc,h=CH/RS*sc;ell(a.x,a.y+.6,sh*sc,2*sc,'#000',.35);
  g.save();g.imageSmoothingEnabled=false;g.drawImage(img,sx0+i*CW,0,CW,CH,Math.round(a.x-ax/CW*w),Math.round(a.y-h+sc),Math.round(w),Math.round(h));g.restore()}
/* ronzio del motore (rumore + onde gravi, nessuna musica): parte quando si inserisce il fusibile; si spegne da solo quando la scena non e' piu' attiva */
/* (18 nov) musichetta 8 bit del macchinario: ciclo di 4 battute in loop finche' si resta nella scena (stesso controllo del ronzio) */
function musicaMacchinario(){
  const au=A.AU;if(!au||!au.ctx||au.muted||CAPS.mus)return;const c=au.ctx;CAPS.mus=true;
  A.motore.caricaClip('audio/musica/macchinario.mp3').then(b=>{if(!b){CAPS.mus=false;return}
    const src=c.createBufferSource(),gn=c.createGain();src.buffer=b;src.loop=true;gn.gain.setValueAtTime(.0001,c.currentTime);gn.gain.linearRampToValueAtTime(.32,c.currentTime+1.2);src.connect(gn);gn.connect(au.master||c.destination);src.start();
    const wd=setInterval(()=>{if(performance.now()-CAPS.last>700||au.muted){clearInterval(wd);const t=c.currentTime;gn.gain.cancelScheduledValues(t);gn.gain.setValueAtTime(gn.gain.value,t);gn.gain.linearRampToValueAtTime(.0001,t+.5);try{src.stop(t+.6)}catch(e){}CAPS.mus=false}},300)})}
window.musicaMacchinario=musicaMacchinario;
function ronzio(){
  const au=A.AU;if(!au||!au.ctx||CAPS.hum||au.muted)return;const c=au.ctx,t=c.currentTime,out=au.master||c.destination;
  const gm=c.createGain(),lp=c.createBiquadFilter(),o1=c.createOscillator(),o2=c.createOscillator(),og=c.createGain(),lfo=c.createOscillator(),lg=c.createGain(),lfo2=c.createOscillator(),lg2=c.createGain();
  lp.type='lowpass';lp.frequency.value=300;lp.Q.value=1.2;o1.type='sawtooth';o2.type='square';og.gain.value=.32;
  o1.frequency.setValueAtTime(26,t);o1.frequency.linearRampToValueAtTime(47,t+1.4);o2.frequency.setValueAtTime(52,t);o2.frequency.linearRampToValueAtTime(94,t+1.4);
  lfo.frequency.value=13;lg.gain.value=.012;lfo.connect(lg);lg.connect(gm.gain);             // pulsazione del motore
  lfo2.frequency.value=3.1;lg2.gain.value=90;lfo2.connect(lg2);lg2.connect(lp.frequency);      // il tono respira
  gm.gain.setValueAtTime(.0001,t);gm.gain.linearRampToValueAtTime(.05,t+1.2);
  const n=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const ns=c.createBufferSource();ns.buffer=n;ns.loop=true;const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=170;bp.Q.value=.9;const ng=c.createGain();ng.gain.value=.45;
  o1.connect(lp);o2.connect(og);og.connect(lp);ns.connect(bp);bp.connect(ng);ng.connect(lp);lp.connect(gm);gm.connect(out);
  [o1,o2,lfo,lfo2,ns].forEach(x=>x.start(t));CAPS.hum={gm,stop(){const tt=c.currentTime;gm.gain.cancelScheduledValues(tt);gm.gain.setValueAtTime(gm.gain.value,tt);gm.gain.linearRampToValueAtTime(.0001,tt+.4);[o1,o2,lfo,lfo2,ns].forEach(x=>{try{x.stop(tt+.5)}catch(e){}})}};
  const wd=setInterval(()=>{if(performance.now()-CAPS.last>700){clearInterval(wd);if(CAPS.hum){CAPS.hum.stop();CAPS.hum=null}}},300)}
async function CAPRA_CARICA(s,p){   // la capra PUNTA Nick, carica fino al limite della corda (che si tende) e Nick si spaventa e arretra
  const g=s.attori.capra;if(!g||!capraPose())return;
  const x0=CAPRA.GX,y0=CAPRA.GY;p.dir='W';p.state='idle';await pausa(.15);
  const px=p.x,py=p.y;p.visibile=false;g.visibile=false;CAP_P.n=0;CAP_P.c=0;
  try{A.motore.suonaClip('audio/versi/bela_v2.mp3')}catch(e){}
  await pausa(1.0);CAP_P.c=1;await pausa(.8);                        // bela, poi testa bassa e zoccolo che raspa
  const gx=Math.min(px-14,122),gy=Math.max(y0,Math.min(py-3,108));CAP_P.davanti=true;let t=0;
  const caricaP=new Promise(r=>{const iv=setInterval(()=>{t+=.03;const u=Math.min(1,t/.38);g.x=x0+(gx-x0)*u;g.y=y0+(gy-y0)*u;if(u<.5){CAP_P.t=-1;CAP_P.c=2+Math.floor(t/.09)%3}else{CAP_P.c=-1;CAP_P.t=Math.floor(t/.09)%2}if(u>=1){clearInterval(iv);r()}},30)});
  (async()=>{await pausa(.12);FIATO.suona('protagonista-esterno','sorpresa',1,1);CAP_P.n=1;await pausa(.32);CAP_P.n=2;await pausa(.2);
    for(let k=0;k<8;k++){CAP_P.n=3+k%4;const xs=p.x;await new Promise(r=>{let tt=0;const iv=setInterval(()=>{tt+=.03;p.x=xs+3*Math.min(1,tt/.16);if(tt>=.16){clearInterval(iv);r()}},30)})}
    CAP_P.n=7})();
  await caricaP;CAP_P.c=-1;CAP_P.t=2;await pausa(.5);CAP_P.t=3;
  await pausa(.6);CAP_P.davanti=false;CAP_P.t=-1;
  const dur=Math.max(1.8,Math.hypot(gx-x0,gy-y0)/20);   // arretra CAMMINANDO: il ciclo di passi in senso inverso (guarda Nick e va all'indietro)
  await new Promise(r=>{let tr=0;const iv=setInterval(()=>{tr+=.03;const u=Math.min(1,tr/dur);g.x=gx+(x0-gx)*u;g.y=gy+(y0-gy)*u;CAP_P.w=5-Math.floor(tr/.2)%6;if(u>=1){clearInterval(iv);r()}},30)});CAP_P.w=-1;
  await pausa(.3);g.x=x0;g.y=y0;g.dir='S';CAP_P.c=-1;p.visibile=true;p.dir='W';p.state='idle';CAP_P.n=-1}
async function CAPRA_MANGIA(s,p){   // Nick offre la mela, la capra la mangia (e da quel momento non attacca piu')
  CAPS.busy=true;await s.sequenza(async()=>{
    const g=s.attori.capra;A.removeItem('mela');C2.mela=false;
    await p.vaiA(g.x+60,g.y+7,false,'W');p.dir='W';await pausa(.2);
    p.visibile=false;g.visibile=false;CAP_P.o=0;CAP_P.m=0;await pausa(1.0);                 // annusa la mela sul palmo
    CAP_P.o=1;CAP_P.m=1;A.tone(260,.06,'square',.03,140,.1,.3);await pausa(.55);
    for(const f of [2,3,4,5,4,5,2,3]){CAP_P.m=f;if(f>2)CAP_P.o=2;A.nburst(2400+Math.random()*600,5,.05,.05,'bandpass',.1,.3);A.tone(150,.05,'square',.02,95,.1,.3);await pausa(.34)}   // mastica
    CAP_P.m=6;await pausa(.8);CAP_P.m=7;CAP_P.o=3;await pausa(.9);                          // deglutisce, e' soddisfatta; Nick tocca il cappello
    p.visibile=true;p.dir='W';p.state='idle';CAP_P.o=-1;CAPS.nutrita=true});
  CAPS.busy=false}
async function CAPRA_FUSIBILE(s,p){   // il fusibile viene inserito nel Flusso Canalizzatore: il macchinario vibra e ronza
  CAPS.busy=true;await s.sequenza(async()=>{
    await p.vaiA(14,116,false,'E');p.dir='E';A.removeItem('fusibile');C2.fusibile=false;
    p.state='act';p.seq=[['reach',1.1],['#',0]];p.si=0;p.st=0;await pausa(.55);
    A.tone(900,.05,'square',.05,520,.3,.3);A.nburst(3200,6,.03,.05,'bandpass',.3,.3);await pausa(.25);A.tone(130,.18,'sawtooth',.04,60,.3,.3);
    CAPS.on=true;ronzio();await pausa(1.2);p.state='idle';p.dir='E';
    await pausa(.9);await s.dici(p,'Vediamo se da qui riesco a vedere il furgone dei panini.',{frontale:false});   // (18 nov) poi: ponte con il simbolo inciso, primo piano, corsa verso il furgone
    C2.finale=true;await pausa(.3);s.vaiScena('c2-simbolo',{x:70,y:117,dir:'W'})});
  CAPS.busy=false}
registraScena({
  id:'c2-capra',inventario:true,sfondo:'img/scene/ponte-diavolo-var5.png',
  giocatore:'protagonista-esterno',nomeGiocatore:'NICK',partenza:{x:176,y:109,dir:'W'},
  attori:[{nome:'capra',etichetta:'CAPRA',x:CAPRA.GX,y:CAPRA.GY,dir:'S',k:.8}],
  area:[[2,100],[90,78],[170,78],[238,100],[238,119],[2,119]],
  ostacoli:[[[14,88],[54,88],[54,96],[14,96]],[[24,107],[76,107],[76,114],[24,114]]],
  rif:[100,2.016],audioPassi:false,
  ambiente:{stanza:0,vento:.2,foglie:.1,aria:.3,pioggia:0,fuoco:0},suggerimento:'',senzaEtichette:true,
  oggetti:[
    {baseYf:s=>s.giocatore?s.giocatore.y:0,disegna(g,s){const p=s.giocatore;if(!capraPose())return;if(CAP_P.n>=0)disegnaPosa(g,p,CAP_P.nick,CAP_P.n,124,150,7);else if(CAP_P.o>=0)disegnaPosa(g,p,CAP_P.offre,CAP_P.o,160,150,7)}},
    {baseYf:s=>{const c=s.attori&&s.attori.capra,n=s.giocatore;return CAP_P.davanti&&n?n.y+.5:(c?c.y:0)},disegna(g,s){const c=s.attori&&s.attori.capra;if(!capraPose())return;   // la capra e' SEMPRE disegnata con queste pose (anche ferma) cosi' la corda combacia
      if(CAP_P.t>=0)disegnaPosa(g,c,CAP_P.tesa,CAP_P.t,230,92,11,0,140);else if(CAP_P.w>=0)disegnaPosa(g,c,CAP_P.cammina,CAP_P.w,160,110,11);else if(CAP_P.c>=0)disegnaPosa(g,c,CAP_P.capra,CAP_P.c,160,110,11);else if(CAP_P.m>=0)disegnaPosa(g,c,CAP_P.mangia,CAP_P.m,160,110,11);else disegnaPosa(g,c,CAP_P.atl,0,91,85,11,182)}},
    {baseY:CAPRA.MY,disegna(g){const im=CAPRA.mac;if(!(im.complete&&im.naturalWidth))return;   // macchinario (1,2 m di larghezza in prospettiva); acceso: vibra
      const w=1.2*(CAPRA.MY-40)/1.6,h=w*im.naturalHeight/im.naturalWidth,X=CAPRA.MX-w/2,Y=CAPRA.MY-h+1;ell(CAPRA.MX,CAPRA.MY+.5,w*.5,1.6,'#000',.35);
      const ox=CAPS.on?Math.round(Math.sin(CAPS.t*95)*.8):0,oy=CAPS.on?Math.round(Math.sin(CAPS.t*61+1.3)*.6):0;
      const tt=CAPS.t,acc=CAPS.on?Math.sin(tt*15)>-.2:((tt/1.3)%1)<.58||(((tt*7)%1)<.2&&((tt/1.3)%1)>.8);   // i neon LAMPEGGIANO: a ritmo veloce quando e' acceso, a luce irregolare da spento
      g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';const im2=acc||!(CAPRA.macOff.complete&&CAPRA.macOff.naturalWidth)?im:CAPRA.macOff;g.drawImage(im2,Math.round(X+ox),Math.round(Y+oy),Math.round(w),Math.round(h));
      const gx=X+w*CAPRA.YX+ox,gy=Y+h*CAPRA.YY+oy,a=acc?(CAPS.on?.75:.42):.04;   // bagliore neon dei tubi
      g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(gx,gy,0,gx,gy,w*.22);gr.addColorStop(0,`rgba(110,215,255,${a})`);gr.addColorStop(1,'rgba(110,215,255,0)');g.fillStyle=gr;g.fillRect(gx-w*.25,gy-w*.25,w*.5,w*.5);g.restore()}},
    {baseY:300,disegna(g,s){return;   // (18 nov) freccia gialla TOLTA dopo l'accensione del motore (Graziano) — era: lampeggiante sulle scale: da li' si torna indietro
      const dx=Math.round(Math.sin(CAPS.t*5)*1.2);g.save();g.translate(150+dx,40);for(const [c,o] of [['#05060a',1],['#ffd23a',0]]){g.fillStyle=c;g.beginPath();g.moveTo(0,-8-o);g.lineTo(-8-o,0);g.lineTo(-3,0);g.lineTo(-3,7+o);g.lineTo(3,7+o);g.lineTo(3,0);g.lineTo(8+o,0);g.closePath();g.fill()}g.restore()}},
    {baseY:CAPRA.TY,disegna(g,s){const c=s.attori&&s.attori.capra;if(!c||!capraPose())return;   // la corda dello sprite continua a terra fino al piede del tavolo (dietro il macchinario): lenta a riposo, tesa quando la capra tira
      let CW=91,CH=85,AX=45.5,t=CODA.idle,teso=false;if(CAP_P.t>=0){CW=230;CH=92;AX=140;t=CODA.t[CAP_P.t];teso=true}else if(CAP_P.w>=0){CW=160;CH=110;AX=80;t=CODA.w[CAP_P.w]}else if(CAP_P.c>=0){CW=160;CH=110;AX=80;t=CODA.c[CAP_P.c]}else if(CAP_P.m>=0){CW=160;CH=110;AX=80;t=CODA.m[CAP_P.m]}
      const sc=c.scala(),w=CW/RS*sc,h=CH/RS*sc,x1=c.x-AX/CW*w+t[0]/CW*w,y1=c.y-h+sc+t[1]/CH*h,x0=CAPRA.TX,y0=CAPRA.TY,d=Math.hypot(x1-x0,y1-y0),tn=Math.min(1,d/CAPRA.L),amp=teso?0:2.6*Math.sqrt(Math.max(0,1-tn*tn));
      /* corda disegnata come quella dello sprite (pixel da 1/4 di px logico): contorno viola scuro, bordo cremisi, corpo corallo e filo di luce crema */
      g.save();const q=v=>Math.round(v*4)/4,CL=[['#46103a',-.5],['#b92241',-.25],['#e45744',0],['#e45744',.25],['#6a1f43',.5]],n=Math.max(8,Math.ceil(Math.abs(x1-x0)*4));
      for(let i=0;i<=n;i++){const u=i/n,x=q(x0+(x1-x0)*u),y=y0+(y1-y0)*u+Math.sin(u*Math.PI*3)*amp*Math.sin(Math.PI*u);
        for(const [col,dy] of CL){g.fillStyle=col;g.fillRect(x,q(y+dy),.25,.25)}
        if(Math.floor(i/5)%3===0){g.fillStyle='#fde1b9';g.fillRect(x,q(y-.25),.25,.25)}}g.restore()}}
  ],
  /* ogni volta che Nick si avvicina alla capra (finche' non ha mangiato la mela) lei lo attacca */
  aggiorna(s,dt){CAPS.t+=dt;CAPS.last=performance.now();
    if(CAPS.nutrita||CAPS.busy||s.occupato||!capraPose())return;const p=s.giocatore,g=s.attori.capra;
    if(p&&g&&Math.abs(p.x-CAPRA.GX)<46&&Math.abs(p.y-CAPRA.GY)<26){CAPS.busy=true;p.path=[];p.arrivo=null;p.state='idle';s.sequenza(async()=>{try{await CAPRA_CARICA(s,p)}finally{CAPS.busy=false}})}},
  punti:[{nome:'',rect:[128,26,46,46],cammina:{x:150,y:80,dir:'N'},visibile:()=>CAPS.on&&!C2.finale,usa:async(s,p)=>{C2.ritorno=true;p.dir='N';await pausa(.4);s.vaiScena('c2-ritorno')}},
    {nome:'',rect:[20,72,58,42],get cammina(){return CAPS.nutrita?{x:14,y:116,dir:'E'}:{x:150,y:111,dir:'W'}},usa:async(s,p)=>{if(!CAPS.nutrita){CAPS.busy=true;try{await CAPRA_CARICA(s,p)}finally{CAPS.busy=false}}}}],
  /* trascinando dall'inventario: la MELA sulla capra, il FUSIBILE sul macchinario */
  hintTargets:(s,id)=>id==='mela'&&!CAPS.nutrita?[[78,56,40,46]]:(id==='fusibile'&&!CAPS.on?[[22,76,58,40]]:[]),
  dropItem:(s,id,x,y)=>{
    if(s.occupato||CAPS.busy||!capraPose()){A.sfx.no();return}const p=s.giocatore,g=s.attori.capra;
    if(id==='mela'&&!CAPS.nutrita&&x>=74&&x<=124&&y>=50&&y<=104){CAPRA_MANGIA(s,p);return}
    if(id==='fusibile'&&!CAPS.on&&x>=20&&x<=82&&y>=74&&y<=118){if(CAPS.nutrita)CAPRA_FUSIBILE(s,p);else{CAPS.busy=true;s.sequenza(async()=>{try{await p.vaiA(150,111,false,'W');await CAPRA_CARICA(s,p)}finally{CAPS.busy=false}})}return}
    A.sfx.no()},
  entra(s){   // arriva con tutto l'inventario: libro, fusibile e mela (anche da link diretto)
    if(s.attori.capra)s.attori.capra.visibile=false;   // lo sprite normale e' sostituito dalle pose (anche da fermo)
    Object.assign(CAPS,{nutrita:false,on:false,busy:false,t:0});if(CAPS.hum){CAPS.hum.stop();CAPS.hum=null}CAP_P.n=CAP_P.c=CAP_P.m=CAP_P.o=CAP_P.t=CAP_P.w=-1;CAP_P.davanti=false;
    const rip=window.__ripresa;window.__ripresa=false;   // ripresa da salvataggio: non rimetto nell'inventario gli oggetti di prova
    const S=A.S;if(S&&S.inv&&!rip&&!CAPRA_LINK.fatto&&!C2.finale&&/[?&]c2-capra/.test(location.search)){CAPRA_LINK.fatto=true;let m=false;for(const id of ['book','fusibile','mela'])if(!S.inv.includes(id)){S.inv.push(id);m=true}S.bookOpen=true;if(m&&A.refreshInv)A.refreshInv()}
    if(C2.finale){   // (18 nov) FILMATO FINALE: macchinario acceso, capra sazia; Nick corre fino alle scale, le sale e poi corre lungo il ponte verso il furgone
      Object.assign(CAPS,{nutrita:true,on:true});ronzio();const p=s.giocatore;s.occupato=true;document.getElementById('bHint').style.display='none';
      s.sequenza(async()=>{await pausa(.9);p.vaiA(150,80,true,'N');await pausa(2.3);   // (18 nov) corre verso le scale: il filmato si interrompe PRIMA che le raggiunga
        C2.ritorno=true;C2.corsaFinale=true;s.vaiScena('c2-ritorno')})}
    fadeTo(0,1.6)}
});

/* ---------------- (18 nov) FINALE DELLA SCENA DELLA CAPRA: il ponte con il simbolo inciso (davvero esiste) e il primo piano di Nick con il vortice alla Hitchcock ---------------- */
const SIMB={t:0,x:57,y:50};   // posizione del simbolo celtico sul muro dell'arco (px logici)
registraScena({
  id:'c2-simbolo',sfondo:'img/scene/ponte-simbolo-inciso.png',
  giocatore:'protagonista-esterno',nomeGiocatore:'NICK',partenza:{x:70,y:117,dir:'W'},
  area:[[4,106],[72,106],[72,119],[4,119]],ostacoli:[],rif:[112,1.7],audioPassi:false,
  ambiente:{stanza:0,vento:.3,foglie:.2,aria:.4,pioggia:0,fuoco:0},suggerimento:'',senzaEtichette:true,
  aggiorna(s,dt){SIMB.t+=dt;ambienteGiorno(dt,false)},
  sopra(gg,s){const k=SIMB.lampo||0;if(k<=0)return;gg.save();gg.globalCompositeOperation='lighter';   // il simbolo si accende appena Nick lo vede
    const a=Math.min(1,k)*(.55+.2*Math.sin(SIMB.t*9));for(let i=0;i<6;i++){gg.globalAlpha=a*.12;gg.fillStyle='#9fffd0';gg.beginPath();gg.arc(SIMB.x,SIMB.y,6+i*3.2,0,6.283);gg.fill()}gg.restore()},
  entra(s){const p=s.giocatore;s.occupato=true;document.getElementById('bHint').style.display='none';SIMB.t=0;SIMB.lampo=0;fadeTo(0,1.6);
    s.sequenza(async()=>{await pausa(1.4);await p.vaiA(46,116,false,'E');p.dir='E';await pausa(2.2);   // si ferma davanti al muretto e guarda il fiume (a destra)
      p.dir='N';await pausa(.9);                                                           // poi si gira: ecco il simbolo
      A.musicStart&&A.musicStart('mystery',3);A.sting('simbolo');                                // rivelazione e tensione (provvisorio: musiche gia' presenti)
      for(let i=0;i<=20;i++){SIMB.lampo=i/20;await pausa(.05)}await pausa(1.0);A.sting('scoperta',.6);await pausa(1.6);
      s.vaiScena('c2-primopiano')})}
});
const VOLTO=mkImg('img/emb/nick_primo_piano_r1.png');
const PRIMO={t:0,salta:false,fin:true};window.__PRIMO=PRIMO;
const RIGHE_PRIMO=['Ma allora è tutto vero!',"Ma com'è possibile? Cosa significa tutto questo?",'Che devo fare ora?',"La torre dell'orologio, la chiesa nera… non ho idea di dove siano.",'Non so nemmeno se sono reali.','E quella donna…'];
const CAPRA_LINK={fatto:false};   // (19 nov) gli oggetti di prova del link ?c2-capra si danno UNA volta sola: prima rientrando nella scena (finale) mela e fusibile ricomparivano nell'inventario
function fumo(gg,x,y,r,a,col){const g=gg.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+col+','+a+')');g.addColorStop(.5,'rgba('+col+','+(a*.45)+')');g.addColorStop(1,'rgba('+col+',0)');gg.fillStyle=g;gg.fillRect(x-r,y-r,2*r,2*r)}
function vortice(gg,cx,cy,t){   // (19 nov) spirale FUMOSA: sbuffi morbidi e semitrasparenti che si arrotolano dalla fronte e si allargano, con un'ondulazione lenta (come fumo), niente puntini
  const R=Math.min(215,t*60);gg.save();gg.globalCompositeOperation='lighter';
  fumo(gg,cx,cy,14+Math.min(40,t*6),.36,'170,235,255');   // alone alla fronte
  for(let L=0;L<2;L++)for(let k=0;k<3;k++)for(let r=2+L*2;r<R;r+=4.2){
    const f=1-r/Math.max(R,1),th=k*2.0944+r*.05-t*(1.35+L*.35)+Math.sin(r*.12+t*.8+k*2)*.32,w=1+.06*Math.sin(r*.2-t),
      x=cx+Math.cos(th)*r*1.5*w,y=cy+Math.sin(th)*r*.8*w,a=(.17+.07*L)*Math.pow(Math.max(0,f),.6)*Math.min(1,r/8);
    if(x<-20||x>W+20||y<-20||y>H+20)continue;fumo(gg,x,y,7+r*.11+L*3,a,(k+L)%2?'190,225,255':'170,255,225')}
  gg.restore()}
registraScena({
  id:'c2-primopiano',giocatore:'protagonista-esterno',nomeGiocatore:'NICK',partenza:{x:120,y:60,dir:'S'},
  canSkip:()=>!PRIMO.fin,skip:s=>{if(PRIMO.fin)return;PRIMO.salta=true;PRIMO.fin=true;M.Dialogo.azzera();C2.finale=true;s.vaiScena('c2-capra',{x:14,y:116,dir:'E'})},   // (19 nov) pulsante SALTA anche nel primo piano con la spirale
  area:[[0,0],[2,0],[2,2],[0,2]],suggerimento:'',senzaEtichette:true,ambiente:{stanza:0,vento:0,pioggia:0,fuoco:0},
  disegnaSfondo(gg,s){R(0,0,W,H,'#05060a');const t=PRIMO.t,im=VOLTO;if(!(im.complete&&im.naturalWidth))return;
    const z=1+.16*Math.min(1,t/14)+.01*Math.sin(t*2.1),hh=122*z,ww=hh*im.naturalWidth/im.naturalHeight,x=120-ww/2+Math.sin(t*37)*.12,y=H-hh+3*z;   // lo zoom lento accompagna la vertigine
    const g2=gg.createRadialGradient(120,60,10,120,60,120);g2.addColorStop(0,'#1a2030');g2.addColorStop(1,'#05060a');gg.fillStyle=g2;gg.fillRect(0,0,W,H);
    gg.save();gg.imageSmoothingEnabled=true;gg.imageSmoothingQuality='high';gg.drawImage(im,x,y,ww,hh);gg.restore();
    vortice(gg,x+ww*.508,y+hh*.25,t)},
  aggiorna(s,dt){PRIMO.t+=dt},
  entra(s){const p=s.giocatore;PRIMO.t=0;PRIMO.salta=false;PRIMO.fin=false;p.visibile=false;s.occupato=true;document.getElementById('bHint').style.display='none';fadeTo(0,.5);
    s.sequenza(async()=>{await pausa(1.6);for(const t of RIGHE_PRIMO){if(PRIMO.salta)return;await s.dici(p,t,{frontale:false});if(PRIMO.salta)return;await pausa(.5)}
      if(PRIMO.salta)return;await pausa(.8);if(PRIMO.salta)return;PRIMO.fin=true;C2.finale=true;s.vaiScena('c2-capra',{x:14,y:116,dir:'E'})})}
});

/* (18 nov) il LIBRO resta nell'inventario per tutta la durata del gioco: ogni scena del capitolo 2 controlla che ci sia (anche se si entra da un link diretto) */
function assicuraLibro(){const S=A.S;if(S&&S.inv&&!S.inv.includes('book')){S.inv.unshift('book');S.bookOpen=true;if(A.refreshInv)A.refreshInv()}}
for(const id of ['capitolo2','c2-esterno','c2-auto','c2-strada','c2-ponte','c2-ponte-vista','c2-ponte-film','c2-scale','c2-ritorno','c2-capra','c2-simbolo','c2-primopiano']){const sc=scenes[id];if(sc&&sc.cfg){const e=sc.cfg.entra;sc.cfg.entra=function(s){assicuraLibro();if(id==='c2-primopiano'||(C2.finale&&(id==='c2-capra'||id==='c2-ritorno')))A.musicStart&&A.musicStart('mystery',2);   // (19 nov) la musica della rivelazione continua dopo la spirale, fino al furgone
      return e?e.call(this,s):undefined}}}
/* da fine capitolo 1 (sogno) al capitolo 2 */
window.__capitolo2=A.capitolo2=()=>{for(const k in C2)C2[k]=typeof C2[k]==='boolean'?false:0;fadeTo(1,1.8,()=>{setScene('capitolo2');fadeTo(0,9)})};   // (14 nov) la velocita' e' al secondo: 9 = schiarita in un decimo di secondo (prima 0,01: nero per minuti)
});
