/* (14 dic) MUSICHE E SUONI DEL FINALE.
   Le musiche sono sintetizzate come le altre: si aggiungono a THEMES e si avviano con musicStart('nome').
   I suoni registrati (Freesound, CC0: audio/effetti/crediti-finale.md) si avviano con finSuono('nome').
   Pagina di ascolto e controllo delle immagini: ?materiali */
(window.__ext=window.__ext||[]).push(function(API){
  const {THEMES,MU,note,mBell,mKick,mNoise,mf}=API.MUS,{AU,hash,musicStart,musicStop,audioInit}=API;
  /* un tema = 4 battute di accordi e basso, una melodia e qualche dettaglio */
  function tema(o){
    return function(step,t){
      const sd=MU.sd,bar=Math.floor(step/16)%4,s=step%16,giro=Math.floor(step/64),ch=o.acc[bar];
      if(s===0){
        const p=o.pad;
        for(const m of ch)note({t,f:mf(m),dur:16*sd-.1,vol:p.vol,type:p.type,det:p.det||[-9,9],cut:p.cut,att:p.att||.8,rel:p.rel||1.2,rev:p.rev==null?.4:p.rev,send:p.send||0});
        note({t,f:mf(o.basso[bar]),dur:16*sd-.1,vol:o.bassoVol||.11,type:'sine',att:.3,rel:.8,cut:300});
      }
      if(o.mel&&(!o.melDa||giro>=o.melDa))for(const [a,m,d] of o.mel[bar])if(a===s){
        if(o.voce==='campana')mBell(t,m,o.melVol||.07,d*sd*2);
        else note({t,f:mf(m),dur:d*sd*.9,vol:o.melVol||.06,type:o.voce||'triangle',det:[-6,6],cut:o.melCut||2400,att:.02,rel:.35,rev:.45,send:.25});
      }
      if(o.extra)o.extra(step,s,bar,t,sd,ch,giro);
    };
  }
  const T={
    /* piazza (arrivo a Firenze): solo un sottofondo leggero di basso, in la minore; nessuna melodia */
    piazza:{bpm:64,vol:.5,bassoVol:.1,o:{acc:[[45,48,52],[41,45,48],[43,47,50],[40,44,47]],basso:[33,29,31,28],bassoVol:.1,pad:{type:'sine',vol:.006,cut:500,att:1.5,rel:1.5,rev:.3},
      extra(st,s,b,t,sd){const r=[33,29,31,28][b];if(s===8)note({t,f:mf(r+7),dur:6*sd,vol:.06,type:'sine',att:.15,rel:.6,cut:260});if(s===12)note({t,f:mf(r+3),dur:3*sd,vol:.045,type:'sine',att:.1,rel:.5,cut:240})}}},
    /* Palazzo Vecchio: solenne, da corte, clavicembalo */
    palazzo:{bpm:66,vol:.7,o:{acc:[[50,53,57],[55,58,62],[48,52,55],[45,49,52]],basso:[38,43,36,33],pad:{type:'sawtooth',vol:.018,cut:700,att:1.5},
      voce:'square',melVol:.022,melCut:3200,mel:[[[0,74,2],[2,69,2],[4,65,2],[6,69,2],[8,74,6]],[[0,74,2],[2,70,2],[4,67,2],[6,70,2],[8,79,6]],[[0,72,2],[2,67,2],[4,64,2],[6,67,2],[8,76,6]],[[0,73,4],[4,69,4],[8,76,8]]]}},
    /* biblioteca: quieta, quasi un carillon */
    biblioteca:{bpm:60,vol:.6,o:{acc:[[57,60,64],[53,57,60],[55,59,62],[52,56,59]],basso:[45,41,43,40],pad:{type:'sine',vol:.03,cut:1200,att:1.4},
      voce:'campana',melVol:.035,mel:[[[0,81,4],[8,76,4]],[[4,77,4],[12,72,4]],[[0,79,4],[8,74,4]],[[4,76,4],[10,80,4]]]}},
    /* torre: sei rintocchi di meccanismo per giro, sospesa */
    torre:{bpm:56,vol:.7,o:{acc:[[47,50,54],[45,50,54],[43,47,50],[42,46,49]],basso:[35,38,31,30],pad:{type:'sawtooth',vol:.022,cut:620,att:2},
      voce:'campana',melVol:.045,mel:[[[0,66,8]],[[0,69,8]],[[0,62,8]],[[0,61,8]]],
      extra(st,s,b,t){if(s%4===0)mNoise(t,s%8===0?2400:1700,6,.04,.09,'bandpass',.3)}}},
    /* cimitero: fredda, vento, note rade */
    cimitero:{bpm:48,vol:.7,o:{acc:[[52,55,59],[48,52,55],[50,53,57],[47,51,54]],basso:[40,36,38,35],pad:{type:'sawtooth',vol:.02,cut:520,att:2.5,rel:2,rev:.7},
      voce:'sine',melVol:.05,mel:[[[4,71,8]],[[6,67,8]],[[4,69,6],[12,65,4]],[[2,66,12]]],
      extra(st,s,b,t){if(s===0&&b%2===0)mNoise(t,420,.6,3.5,.05,'bandpass',.6)}}},
    /* treno (21 dic): tensione e mistero. Accordo diminuito che non si risolve, basso lento, poche note acute e fredde, battito sordo, rotaie lontane */
    treno:{bpm:58,vol:.72,o:{acc:[[45,48,51],[44,48,51],[45,49,52],[43,47,50]],basso:[33,32,33,31],bassoVol:.13,pad:{type:'sawtooth',vol:.022,cut:620,det:[-14,14],att:2.2,rel:2,rev:.7},
      voce:'sine',melDa:1,melVol:.04,mel:[[[6,75,6]],[[10,74,4]],[[4,75,8]],[[8,70,8]]],
      extra(st,s,b,t){if(s===0||s===3)mKick(t,s?.07:.13);if(s%8===5)mNoise(t,1500,3,.05,.028,'bandpass',.2);
        if(s===12&&b%2===1)note({t,f:mf(87+(b===3?-2:0)),dur:.9,vol:.014,type:'sine',att:.02,rel:.8,rev:.8,send:.3})}}},
    /* chiesa gotica: organo scuro e coro */
    chiesa:{bpm:50,vol:.75,o:{acc:[[48,51,55,60],[44,48,51,56],[46,50,53,58],[43,47,50,55]],basso:[24,20,22,19],bassoVol:.16,pad:{type:'square',vol:.016,cut:900,det:[-4,0,5],att:1.2,rel:1.8,rev:.8},
      voce:'sine',melVol:.035,mel:[[[0,72,14]],[[0,68,14]],[[0,70,8],[8,74,6]],[[0,71,14]]]}},
    /* cripta: tensione, impulsi elettrici (niente bip) */
    cripta:{bpm:104,vol:.65,o:{acc:[[45,48,52],[45,48,53],[45,48,54],[44,47,52]],basso:[33,33,33,32],pad:{type:'sawtooth',vol:.02,cut:800,att:1},
      extra(st,s,b,t,sd,ch){if(s%2===0)note({t,f:mf(ch[(s/2)%3]-12),dur:sd*.7,vol:.05,type:'sawtooth',cut:420+hash(st)*380,att:.005,rel:.06});
        if(s===0||s===10)mKick(t,.2);if(s%4===3)mNoise(t,7000,1,.02,.014,'highpass')}}},
    /* rivelazione: cresce e non si risolve */
    rivelazione:{bpm:64,vol:.8,o:{acc:[[50,56,57],[51,57,58],[52,58,59],[53,59,60]],basso:[26,27,28,29],bassoVol:.18,pad:{type:'sawtooth',vol:.03,cut:1400,det:[-18,18],att:2,rel:2,rev:.7},
      extra(st,s,b,t,sd,ch,g){const k=Math.min(1,g/3);if(s%8===0||s%8===3)mKick(t,.18+.25*k);
        if(s===0)note({t,f:mf(ch[1]+24),dur:16*sd,vol:.012+.022*k,type:'triangle',det:[-28,28],cut:3200,att:2.5,rel:2,vib:22,rev:.8});
        if(b===3&&s===8)mNoise(t,900,.8,1.6,.05+.05*k,'bandpass',.8)}}},
    /* guida al tramonto: calda, larga */
    tramonto:{bpm:76,vol:.8,o:{acc:[[53,57,60,64],[55,59,62],[52,55,59],[57,60,64]],basso:[41,43,40,45],pad:{type:'sawtooth',vol:.02,cut:1100,att:1},
      voce:'triangle',melVol:.07,mel:[[[0,69,6],[6,72,2],[8,76,8]],[[0,74,6],[6,71,2],[8,67,8]],[[0,71,4],[4,74,4],[8,79,8]],[[0,76,12],[12,72,4]]],
      extra(st,s,b,t,sd,ch){if(s%2===0)note({t,f:mf(ch[(s/2)%ch.length]+12),dur:sd*1.4,vol:.02,type:'triangle',cut:2600,att:.005,rel:.3,rev:.4});
        if(s===0||s===8)mKick(t,.12);if(s===4||s===12)mNoise(t,2600,.8,.09,.03,'bandpass',.2)}}},
    /* baita e Mia: intima, quasi ferma, lascia il finale sospeso */
    finale:{bpm:54,vol:.75,o:{acc:[[48,55,59,64],[45,52,55,60],[41,48,52,57],[43,50,57,60]],basso:[36,33,29,31],pad:{type:'triangle',vol:.026,cut:1300,att:1.6,rel:2,rev:.6},
      voce:'campana',melVol:.045,mel:[[[0,76,4],[6,79,4],[12,83,4]],[[4,81,4],[10,76,6]],[[0,72,4],[6,76,4],[12,81,4]],[[4,79,4],[10,74,6]]]}}
  };
  for(const [nome,v] of Object.entries(T))THEMES['fin-'+nome]={bpm:v.bpm,vol:v.vol,fn:tema(v.o)};

  const SUONI=['treno','galleria','organo','botola','ingranaggi','campana','montacarichi','fumo','gatto_beve','gatto_mangia','fusa','disco'];
  const CICLI=['treno','ingranaggi','fusa'],buf={};
  window.finSuono=function(nome,vol=.8,opz){   // opz={taglio:Hz passa-basso, durata:s, da:s inizio} (20 dic: per il gatto che beve, piano e delicato)
    if(!AU.ctx)return()=>{};
    let src=null,fermato=false;
    (buf[nome]||(buf[nome]=fetch('audio/effetti/fin_'+(nome==='fusa'?'fusa_r3':nome==='disco'?'disco_r2':nome)+'.mp3').then(r=>r.arrayBuffer()).then(a=>new Promise((ok,ko)=>AU.ctx.decodeAudioData(a,ok,ko))))).then(b=>{
      if(fermato)return;const c=AU.ctx,g=c.createGain();g.gain.value=vol;src=c.createBufferSource();src.buffer=b;src.loop=CICLI.includes(nome);const da=opz&&opz.da||0;if(opz&&opz.durata){const t0=c.currentTime;g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(vol,t0+.25);g.gain.setValueAtTime(vol,t0+opz.durata-.5);g.gain.linearRampToValueAtTime(0,t0+opz.durata)}if(nome==='fusa'){src.loopStart=8.77;src.loopEnd=17.54}   // (16 dic) anello senza stacchi (_strumenti/fusa_anello.py)
      if(opz&&opz.taglio){const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=opz.taglio;src.connect(lp);lp.connect(g)}else src.connect(g);g.connect(AU.master);src.start(0,da);if(opz&&opz.durata)src.stop(c.currentTime+opz.durata);
    }).catch(()=>{delete buf[nome]});
    return()=>{fermato=true;try{src&&src.stop()}catch(e){}};
  };

  if(!/[?&]materiali(?=[&=#]|$)/.test(location.search))return;
  const IMMAGINI=['arazzo','montacarichi','meccanismo-vuoto','lapidi','manoscritto','chiesa-interno','prete','strada-tramonto','baita-tramonto','bacio'];
  const box=document.createElement('div');
  box.style.cssText='position:fixed;inset:0;z-index:9999;background:#141116;color:#eee;overflow:auto;padding:14px;font:14px Georgia,serif;touch-action:pan-y;-webkit-overflow-scrolling:touch';
  const titolo=x=>{const h=document.createElement('h3');h.textContent=x;h.style.cssText='margin:14px 0 8px;color:#e0b070';box.appendChild(h)};
  let ferma=null;
  const tacere=()=>{if(ferma){ferma();ferma=null}musicStop(.4)};
  function tasto(testo,fa){const b=document.createElement('button');b.textContent=testo;
    b.style.cssText='margin:0 6px 8px 0;padding:10px 14px;background:#3a2730;color:#fff;border:1px solid #8a5a4a;border-radius:6px;font:14px Georgia,serif';
    b.onclick=()=>{audioInit();if(AU.ctx.state==='suspended')AU.ctx.resume();tacere();fa&&fa()};box.appendChild(b)}
  titolo('Musiche del finale');for(const n of Object.keys(T))tasto(n,()=>musicStart('fin-'+n,1));
  titolo('Suoni');for(const n of SUONI)tasto(n.replace(/_/g,' '),()=>{ferma=finSuono(n)});
  box.appendChild(document.createElement('br'));tasto('■ silenzio');
  titolo('Immagini nuove');
  for(const n of IMMAGINI){const f=document.createElement('figure');f.style.cssText='margin:0 0 14px;max-width:960px';
    f.innerHTML='<img src="img/scene/fin-'+n+'.png" style="width:100%;image-rendering:pixelated;display:block"><figcaption>'+n+'</figcaption>';box.appendChild(f)}
  document.body.appendChild(box);
});
