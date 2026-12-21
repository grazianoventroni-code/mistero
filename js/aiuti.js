/* (21 dic) TASTO AIUTO «?»: indizi a gradi. Il primo tocco da' un consiglio leggero, i successivi sempre piu' precisi, l'ultimo la soluzione.
   TUTTI I TESTI STANNO QUI (righe mie, da approvare da Graziano). Per ogni scena: una funzione che guarda lo stato del gioco e restituisce
   {k:'chiave del passo', h:[livello 1, livello 2, ..., soluzione]}, oppure niente (tasto nascosto: filmati e dialoghi).
   Stato dei capitoli: window.__STATI (lo riempiono scena-capitolo2.js e scena-finale.js). */
(()=>{
const S=()=>window.__dbg&&window.__dbg.S;
const T=()=>window.__STATI||{};
const F=()=>(T().St?T().St():{});
const E=(k,...h)=>({k,h});
const TOCCA='Prova a toccare quello che vedi: oggetti, porte e persone rispondono. Gli oggetti dell\'inventario (in basso) si possono trascinare sulla scena.';
const A={};

/* ---------- capitolo 1: la baita ---------- */
A.outside=()=>E('baita-fuori','Piove forte. Serve un riparo: guardati intorno.','Davanti a te c\'è la baita: tocca la porta per raggiungerla.');
A.inside=()=>{const s=S();if(!s)return;const ha=id=>s.inv.includes(id);
  if(!s.stove.lit){
    if(!s.stove.wood)return E('legna',TOCCA,'Fa freddo e buio. Hai i fiammiferi: manca qualcosa da bruciare. Ogni lampo illumina la stanza.','Accanto alla stufa c\'è una catasta: toccala per prendere un ciocco.','Trascina il ciocco dall\'inventario sulla stufa.');
    return E('accendi','La legna è nella stufa. Serve la scintilla.','Trascina i fiammiferi dall\'inventario sulla stufa.')}
  if(!ha('book')&&!s.bookOpen)return E('libro','Ora che c\'è luce, guarda bene lo scaffale.','Fra i libri ce n\'è uno grosso e antico: toccalo per prenderlo.');
  if(!s.candleBath){
    if(s.inv.includes('candle')&&s.candleLit)return E('porta','La candela fa luce. Dove non ci vedevi?','Trascina la candela accesa sulla porticina del bagno.');
    return E('candela','C\'è una porticina, ma dentro è buio pesto. Cosa può fare luce?','Sul tavolo c\'è una candela. I fiammiferi servono ancora.','Accendi la candela trascinandoci sopra i fiammiferi (sul tavolo o nell\'inventario), prendila e trascinala sulla porta del bagno.')}
  if(!s.keyTaken)return E('chiave','Il libro ha un lucchetto. Da qualche parte ci sarà la chiave.','Entra nel bagno e guarda nel cestino.','Tocca il cestino, poi la palla di carta, poi la chiave che c\'è dentro.');
  if(!s.bookOpen)return E('apri','Hai una chiave e un libro chiuso.','Trascina la chiave sul libro, nell\'inventario.');
  return E('leggi','Il libro è aperto.','Tocca il libro nell\'inventario e poi chiudilo.')};
A.bagno=()=>{const s=S();if(!s)return;
  if(!s.keyTaken)return E('bagno-chiave','Guarda ogni cosa, anche quelle che si buttano.','C\'è un cestino: toccalo.','Tocca il cestino, poi la palla di carta, poi la chiave. Si esce dalla freccia in basso.');
  return E('bagno-fine','Qui hai già trovato quello che serviva.','Torna nella stanza con la freccia in basso e usa la chiave sul libro.')};

/* ---------- capitolo 2 ---------- */
const C=()=>T().C2||{};
A['c2-esterno']=()=>{const c=C();
  if(c.chiavi)return E('auto-chiavi','Hai di nuovo le chiavi.','Trascina le chiavi dall\'inventario sull\'auto.');
  if(!c.visto)return E('chiavi-dove','Prima di partire ti manca qualcosa. Guarda per terra, dove luccica.','Tocca la pozzanghera.');
  return E('ascia','Le chiavi sono nel fango: ti serve qualcosa per scavare.','Guarda verso destra, vicino alla baita.','Tocca l\'ascia: Nick la prende e recupera le chiavi.')};
A['c2-ponte']=()=>{const c=C();if(c.ritorno)return;
  if(c.ponteDetto&&!c.ponteVisto)return E('ponte-vai','Volevi controllare se il sogno aveva ragione.','Segui la freccia a sinistra, verso il ponte.')};
A['c2-ponte-film']=()=>E('mela','Quella ragazza ha perso qualcosa.','Quando la mela luccica a terra, toccala per raccoglierla.');
A['c2-capra']=()=>{const c=(T().CAPS)||{};
  if(!c.nutrita)return E('capra',TOCCA,'La capra carica chi si avvicina. Forse ha fame.','Trascina la mela dall\'inventario sulla capra.');
  if(!c.on)return E('fusibile','La capra è tranquilla. Il macchinario è spento: gli manca un pezzo.','Trascina il fusibile dall\'inventario sul macchinario.');
  return E('scale','Il macchinario va. È ora di tornare indietro.','Tocca le scale, in alto a destra.')};
A['c2-chiosco']=()=>E('chiosco','La sbarra non si alza. Parla con chi è al casello.','Tocca Igor, poi offriti di aggiustare il pannello di controllo.');
A['c2-pannello']=()=>{const P=(T().PAN)||{};
  if(P.fase==='coperchio')return E('viti','È buio: tieni il dito sul coperchio e muovilo, la torcia illumina dove tocchi. Cerca i disegni.','Sul coperchio ci sono simboli numerati: dicono in che ordine svitare. Ogni vite ha un simbolo inciso accanto e una testa diversa.','In basso scegli la punta che ha la stessa forma della testa della vite, e trascinala sulla vite.','Ordine: vite in alto a destra (quadrato, punta a croce), poi in basso a destra (triangolo, punta a taglio), poi in basso a sinistra (cerchio, punta esagonale), poi in alto a sinistra (stella, punta a stella).');
  return E('cavi','Al buio: muovi la torcia e leggi la targhetta al centro e i simboli accanto alle prese di destra.','La targhetta dice, per ogni colore, il simbolo della presa e il numero: è l\'ordine di collegamento. Trascina le spine una alla volta.','Ordine: prima il verde, poi il rosso, poi il blu, infine il giallo. Ognuno va sulla presa col suo simbolo.','Dall\'alto le prese di destra sono 1, 2, 3, 4. Verde nella 3, rosso nella 2, blu nella 1, giallo nella 4.')};
A['c2-scorcio']=()=>E('scorcio',TOCCA,'Quei quattro al muro forse sanno dove trovare qualcuno.','Tocca uno dei Ramones e parlaci.');
A['c2-basket']=()=>E('basket','Cerca aiuto da chi è qui.','Tocca i personaggi e parla con loro: qualcuno conosce un meccanico, ma vuole una sfida.');
A['c2-basket-gioco']=()=>E('canestri','Trascina il dito da Nick verso il canestro e rilascia.','La linea tratteggiata mostra dove andrà la palla: fermala dentro il ferro prima di rilasciare.','Servono 10 canestri in 30 secondi e gli errori non azzerano. Trova il punto giusto e ripeti sempre lo stesso gesto, senza aspettare la palla precedente.');
A['c2-officina']=()=>{const o=(T().OF)||{};if(o.fase!=='indagine')return;
  if(!o.bastone)return E('officina-tracce',TOCCA,'Segui le impronte di gatto sul marciapiede: salgono fino al balcone.','Lassù c\'è un vaso rovesciato, troppo in alto. Ti serve qualcosa di lungo.','Tocca il bastone di ferro accanto al portone.');
  return E('officina-vaso','Hai qualcosa di lungo. Cosa c\'è di strano sul balcone?','Tocca il vaso rovesciato sul balcone.')};
A['c2-officina-dentro']=()=>{const L=(T().LK)||{},at=(T().AT)||{};
  if(at.on)return E('attrezzi','Guarda bene la foto di come Piero tiene la parete: conta i ganci, due restano vuoti.','Trascina gli attrezzi sui ganci. Si controlla solo quando la parete è piena. Le chiavi si distinguono dalla lunghezza.','Da sinistra: chiave media, martello, vuoto, chiave più piccola, chiave più grande, pinza, chiave seconda per grandezza (la più piccola dopo la prima), vuoto, cacciavite, chiave seconda più grande.');
  if(!L.aperto)return E('lucchetto','Il lucchetto ha tre cifre. Marco le ha scritte in giro per l\'officina.','Cerca tre numeri scritti a mano: sui pilastri e per terra. I pallini sotto ognuno dicono il posto.','Uno è in alto sul pilastro di sinistra, uno in basso su quello di destra, uno col gesso sul pavimento. Tocca l\'armadietto rosso per le rotelle (in alto +1, in basso -1).','La combinazione è 4 - 7 - 2.')};
A['c2-novoli']=()=>{const n=(T().NOV)||{};if(n.fase!=='gioco')return;return E('tram-orari','Anna deve sapere tra quanti minuti passa il suo tram. Guardati intorno alla fermata.','Tre cose da leggere: l\'orologio, il cartello strappato e il tabellone rotto. Toccale.','Guarda l\'ora e cerca sul cartello il primo passaggio dopo, sia per il Centro sia per Action.','Sono le 17:46. Per Action il prossimo è alle 17:58: mancano 12 minuti. Tocca il tabellone.')};
A['c2-tabellone']=()=>E('tabellone','Il display è a segmenti, come quelli degli orologi digitali. Alcuni sono spenti.','Tocca un segmento per accenderlo o spegnerlo, poi tira la leva. La riga del Centro funziona già.','Alla riga Action deve comparire il numero dei minuti che mancano: 12.','Prima cifra: accendi i due segmenti a destra (un 1). Seconda cifra: accendi in alto, in alto a destra, in basso a sinistra e in basso (con quello centrale fa 2). Poi la leva.');
A['c2-tram']=()=>{const m=(T().TRM)||{};if(m.fase!=='gioco')return;return E('tram-biglietto','Per timbrare bisogna sapere come infilare il biglietto. Chiedi ai due che si conoscono: Lillo e Greg.','Uno dice sempre il vero, l\'altro sempre il falso. Ascoltali e controlla nella scena se quello che dicono è vero.','Lillo parla della cupola che si vede dal finestrino (vero). Greg dice che nessuno sale con l\'impermeabile (falso: Nick ce l\'ha).','Lillo è sincero: la freccia va a destra o a sinistra. Greg mente: quindi a destra, dal lato del retro. Poi tocca l\'obliteratrice.')};
A['c2-obliteratrice']=()=>E('obliteratrice','Il biglietto può entrare in otto modi. Ripensa a cosa hanno detto Lillo e Greg.','GIRA mostra fronte o retro, RUOTA gira la freccia, INFILA lo timbra.','Metti il biglietto sul RETRO con la freccia verso DESTRA, poi INFILA.');

/* ---------- finale ---------- */
A['f-piazza']=()=>F().polizia===undefined?E('polizia','Qualcuno è di guardia al portone.','Parla con la poliziotta.'):E('piazza','La strada è libera.','Tocca il portone di Palazzo Vecchio.');
A['f-chiostro']=()=>{const f=F();
  if(!f.arazzo)return E('chiostro-scale','L\'arazzo è al piano di sopra.','Tocca le scale a sinistra per salire alla Sala Rossa.');
  if(!f.scheda)return E('chiostro-marty','Qualcuno che lavora in Comune può sapere chi ha fatto l\'arazzo.','Parla con Marty.');
  return E('chiostro-numeri','Marty aspetta tre numeri.','Sali a contare sull\'arazzo torri merlate, torce e colombe, poi parla con Marty.','Parla con Marty e scegli «Sì, li scrivo».')};
A['f-salarossa']=()=>E('salarossa','Ci sei venuto per l\'arazzo grande.','Tocca l\'arazzo sulla parete di sinistra per guardarlo da vicino.');
A['f-arazzo']=()=>{const f=F();
  if(!f.arazzo)return E('arazzo-nodo','Cerca qualcosa che hai già visto sul libro.','Guarda negli angoli dell\'arazzo.','Tocca il nodo in basso a destra.');
  if(!f.scheda)return E('arazzo-gia','Il nodo lo hai visto.','Torna indietro e scendi al chiostro.');
  return E('arazzo-conta','Devi contare tre cose: torri merlate, torce, colombe. Tocca ogni oggetto e Nick lo conta.','Il campanile col tetto a punta non è una torre merlata. Guarda bene anche le torce ai lati, sulle mura e sui cancelli.','Le torri merlate sono quelle con i denti in cima.','Torri merlate 3, torce 5, colombe 4. Poi premi INDIETRO: si va da Marty.')};
A['f-segnatura']=()=>E('segnatura','Sono i tre numeri contati sull\'arazzo.','L\'ordine è quello della frase di Marty: torri, torce, colombe. Tocca sopra e sotto ogni finestrella per cambiare cifra, poi CONFERMA.','La segnatura è 3 - 5 - 4.');
A['f-bibl-fuori']=()=>E('bibl-fuori','Le carte sono dentro.','Tocca il portone sotto le tre arcate.');
A['f-biblioteca']=()=>F().mac?E('bibl-mac','Il libro è bloccato nel montacarichi.','Tocca il montacarichi in fondo alla sala.'):E('bibl','Chiedi a chi se ne intende di guasti.','Parla con MacGyver, l\'uomo col giubbotto.');
A['f-montacarichi']=()=>{const f=F(),m=(T().MT)||{};if(m.fase>=2)return E('mont-libro','Lo sportello è aperto.','Tocca il libro dentro lo sportello.');if(m.fase!==0)return;
  if(!f.mtBloccato)return E('mont-perno','Il piatto dondola: alla mensola di ferro manca qualcosa.','Hai un regalo di MacGyver nell\'inventario. Gli oggetti si possono trascinare.','Trascina la graffetta sul foro della mensola di ferro.');
  return E('mont-peso','Il contrappeso d\'ottone deve toccare la tacca sul muro. Sul piatto si pesano solo libri.','Tocca i volumi a terra per metterli sul piatto e toccali di nuovo per toglierli. Non pesano tutti uguale.','Vale anche il libro che hai con te, nell\'inventario: si può trascinare sul piatto. È il più leggero.','Metti sul piatto solo il volume numero 3 e il libro blu del tuo inventario.')};
A['f-borgo']=()=>F().indiana?E('borgo-porta','La porta della torre è aperta.','Tocca la porta della torre.'):E('borgo','La torre è chiusa: chi ha la chiave?','Parla con l\'uomo col cappello.');
A['f-meccanismo']=()=>{const f=F();
  if(!f.sagoma)return E('mecc-guarda','L\'orologio è fermo. Guarda bene il meccanismo.','Tocca il meccanismo.');
  if(!f.ruota&&!f.montata)return E('mecc-cimitero','Manca una ruota col nodo.','Il registro dice che è nel cimitero: tocca la scala a sinistra.');
  if(!f.montata)return E('mecc-monta','Hai la ruota.','Trascinala dall\'inventario sul meccanismo.');
  return E('mecc-ora','Ora serve rimettere in moto le lancette.','Tocca il meccanismo.')};
A['f-cimitero']=()=>{const f=F();
  if(f.ruota)return E('cim-torna','Hai quello che cercavi.','Torna alla torre, a sinistra.');
  if(!f.lapidi)return E('cim-lapidi','Le lapidi col petalo hanno qualcosa da dire.','Tocca le lapidi, o segui la freccia a destra.');
  return E('cim-busti','Dopo le lapidi si è sbloccato qualcosa in fondo.','Segui la freccia a destra, fino ai due busti.')};
A['f-lapidi']=()=>{const f=F();if(f.lapidi)return;return E('lapidi','Prima leggi quello che c\'è scritto su ogni lapide: toccale tutte e quattro.','Ogni frase parla di un momento del giorno. Poi si premono i medaglioni in ordine, come passa una giornata.','Si comincia dal gallo, poi il sole alto, poi le campane, infine la lanterna.','Premi i medaglioni: terza lapide, seconda, quarta, prima (contando da sinistra).')};
A['f-busti']=()=>E('busti','Sono su piedistalli che girano: toccali.','Vogliono guardarsi in faccia. Attento: girando quello di destra si muove anche quello di sinistra.','Prima sistema il busto di destra finché guarda a sinistra, poi quello di sinistra finché guarda a destra.','Appena entri: tocca tre volte il busto di destra, poi due volte quello di sinistra.');
A['f-ora']=()=>E('ingranaggi','Il moto parte dal PESO e deve arrivare alle LANCETTE. Le ruote si trascinano dal cassetto sugli assi vuoti.','Ogni ruota deve toccare la vicina senza spazio e senza incastrarsi. Se gira, l\'aggancio è giusto: costruisci la catena da sinistra.','Sono cinque ruote per quattro assi: una non serve (la seconda più grande).','Da sinistra: sul primo asse la seconda più piccola, sul secondo la più grande, sul terzo la più piccola, sul quarto la media. Nel cassetto sono la quinta, la terza, la seconda e la prima.');
A['f-stazione']=()=>E('stazione','Il treno parte da qui.','Parla col controllore o tocca il treno.');
A['f-treno']=()=>E('treno','Prima del buio guarda bene il vagone. Dopo ogni galleria una sola cosa è cambiata: toccala.','Controlla valigie, ombrello, cappello, mela e finestrini. Se tocchi il controllore ti ripete lo scopo.',['Stavolta guarda le valigie sul portabagagli.','Stavolta guarda i sedili: qualcosa si è spostato.','Stavolta guarda i vetri.'][F().giro||0],['Tocca la valigia diventata rossa, in alto a sinistra.','Tocca l\'ombrello che ha cambiato sedile.','Tocca il simbolo disegnato sul vetro appannato, a sinistra.'][F().giro||0]);
A['f-chiesa-fuori']=()=>E('chiesa-fuori','La chiesa è quella del sogno.','Tocca il portone.');
A['f-chiesa']=()=>F().botola?E('botola','La botola è aperta.','Tocca l\'altare o il rosone per scendere.'):E('chiesa','Il rosone è coperto. La pergamena che hai nell\'inventario spiega che cosa fare: toccala per rileggerla.','Tocca il rosone, o l\'altare, per avvicinarti.');
A['f-rosone']=()=>{const r=(T().RO)||{};if(r.aperta)return;
  if(r.dr===0)return E('ros-drappo','La luce non può entrare.','Tocca il drappo (e la fune) sul rosone.');
  if(!r.pos)return E('ros-piatto','La luce cade a terra. Va raccolta e mandata altrove.','Premi la vaschetta di metallo sulla colonna, a sinistra: manda la luce allo specchio.');
  return E('ros-mattonelle','La pergamena dice dove mandare la luce e in che ordine. Si può rileggere toccandola nell\'inventario.','Toccando la vaschetta la luce va a sinistra o a destra; toccando lo specchio va più su o più giù. Non si azzera nulla.','Nasce il giorno = est, a sinistra; sole alto = in alto; muore il giorno = a destra; il buio = in basso.','Accendi le mattonelle in quest\'ordine: sinistra, alto, destra, basso.')};
A['f-cripta']=()=>E('cripta','Qualcuno tiene accesi quei calcolatori.','Tocca gli schermi.');
A['f-schermi']=()=>{const f=F().fase||1,d=Math.min(5,F().det||0);
  if(f===1)return E('schermi1','Gli schermi mostrano posti dove sei stato. In che ordine li hai vissuti?','Si comincia da dove ci siamo svegliati.','Baita, tram, Palazzo Vecchio, biblioteca, torre, treno.');
  if(f===2)return E('schermi2-'+d,'In questa immagine c\'è una cosa che dal vivo non c\'era.','Tocca l\'oggetto fuori posto.',['È per terra, nel tappeto.','Guarda in alto, nel tram.','Guarda i tetti.','C\'è un elettrodomestico di troppo, a sinistra.','Guarda in basso, nel vicolo.','Guarda fuori dai finestrini.'][d]);
  return E('schermi3','Sei lettere da mettere nel quadrante, dalla prima ora alla sesta.','Formano il nome di una cosa che gira e tira dentro.','La parola è VORTEX: tocca le lettere in quest\'ordine.')};

/* ---------- riquadro ---------- */
let box=null,nome=null,liv=null,aperto=null;const visti={};
function idScena(){const cur=window.__cur&&window.__cur(),s=window.__dbg&&window.__dbg.scenes;if(!cur||!s)return null;for(const k in s)if(s[k]===cur)return k;return null}
function voce(){const id=idScena();if(!id||!A[id])return null;try{const v=A[id]();return v&&v.h&&v.h.length?{id,k:id+':'+v.k,h:v.h}:null}catch(e){return null}}
function chiudi(){if(box)box.style.display='none';aperto=null}
function crea(){if(box)return;const wrap=document.getElementById('wrap');
  const st=document.createElement('style');st.textContent=`#bHint{opacity:1!important;border-color:#ffd23a!important;color:#ffd23a!important;font-weight:900}
  #aiuto{position:absolute;left:50%;top:6%;transform:translateX(-50%);z-index:55;width:min(78%,34em);box-sizing:border-box;padding:.7em 1em .8em;background:rgba(8,10,16,.96);border:2px solid #ffd23a;border-radius:4px;box-shadow:4px 4px 0 rgba(0,0,0,.6);color:#f4ecd2;font:700 clamp(12px,3.8vh,18px)/1.35 Verdana,'Trebuchet MS',Arial,sans-serif;text-align:center;cursor:pointer;display:none;max-height:86%;overflow:auto}
  #aiuto b{display:block;color:#ffd23a;font-size:.8em;letter-spacing:.14em;margin-bottom:.35em}
  #aiuto i{display:block;font-style:normal;font-size:.68em;opacity:.7;margin-top:.55em;letter-spacing:.06em}`;
  document.head.appendChild(st);
  box=document.createElement('div');box.id='aiuto';nome=document.createElement('b');liv=document.createElement('span');const piede=document.createElement('i');box.append(nome,liv,piede);box._piede=piede;
  box.addEventListener('pointerdown',e=>e.stopPropagation());box.addEventListener('click',e=>{e.stopPropagation();chiudi()});wrap.appendChild(box)}
window.AIUTO=()=>{const v=voce();if(!v)return;crea();
  const n=Math.min(v.h.length,(visti[v.k]||0)+1);visti[v.k]=n;aperto=v.k;
  nome.textContent=n===v.h.length?'SOLUZIONE':'AIUTO '+n+' DI '+v.h.length;liv.textContent=v.h[n-1];
  box._piede.textContent=n<v.h.length?'TOCCA QUI PER CHIUDERE · TOCCA ANCORA «?» PER UN INDIZIO PIÙ PRECISO':'TOCCA QUI PER CHIUDERE';box.style.display='block'};
setInterval(()=>{const b=document.getElementById('bHint');if(!b)return;const v=voce();const mostra=v?'':'none';if(b.style.display!==mostra)b.style.display=mostra;
  if(aperto&&(!v||v.k!==aperto))chiudi()},200);
crea();
})();
