/* Música original hecha con código: no usa grabaciones de nadie.
   hazMusica({dur, cortes:[s…], hito:s|null, fin:s, modo:'animada'|'tranquila', tono:semitonos}) -> AudioBuffer
   El compás se ajusta para que el remate caiga justo cuando entra el cierre. */
/* biblioteca: b = segundos por compás, bom = golpes de bombo, pal = palmas, hat = platillos por compás, desde = compás en que entra la batería */
{const mayor=[[50,[62,66,69,74]],[45,[61,64,69,73]],[47,[62,66,71,74]],[43,[62,67,71,74]]],menor=[[47,[62,66,71,74]],[43,[62,67,71,74]],[50,[62,66,69,74]],[45,[61,64,69,73]]],suave=[[43,[62,66,71,74]],[50,[61,66,69,73]],[40,[62,66,67,71]],[45,[61,64,67,71]]];
window.MUSICAS={
 animada:{n:'Animada',b:2.05,ac:mayor,pat:[0,2,1,3,2,1,3,2],osc:'triangle',corte:3200,col:850,bajo:[0,1.5,2.5],lb:1.3,bom:[0,1,2,3],pal:[1,3],hat:4,desde:1},
 energica:{n:'Enérgica',b:1.88,ac:menor,pat:[0,3,0,2,1,3,1,2],osc:'sawtooth',corte:1700,col:1100,bajo:[.5,1.5,2.5,3.5],lb:.7,bom:[0,1,2,3],pal:[1,3],hat:8,desde:0},
 elegante:{n:'Elegante',b:2.7,ac:suave,pat:[0,1,2,3,2,3,1,2],osc:'triangle',corte:2200,col:700,bajo:[0,2.5],lb:1.8,bom:[0,2.5],pal:[1,3],hat:8,desde:1},
 urbana:{n:'Urbana',b:3.1,ac:menor,pat:[0,2,3,2,0,2,1,2],osc:'triangle',corte:1500,col:600,bajo:[0,1.5,2.75],lb:1.5,bom:[0,1.5,2.75],pal:[2],hat:16,desde:0},
 tranquila:{n:'Tranquila',b:2.6,ac:mayor,pat:[0,2,1,3,2,1,3,2],osc:'triangle',corte:2000,col:650,bajo:[0,2],lb:2,bom:[],pal:[],hat:0,desde:1}}}
window.hazMusica=async({dur,cortes=[],hito=null,fin,golpe=0,modo='animada',tono=0})=>{
const SR=48000,ac=new OfflineAudioContext(2,Math.ceil(dur*SR),SR),E=MUSICAS[modo]||MUSICAS.animada,alegre=E.bom.length>0;
const compases=Math.max(1,Math.round(fin/E.b)),bar=fin/compases,neg=bar/4,hz=n=>440*2**((n+tono-69)/12);
/* ruido fijo: la misma pista sale siempre igual */
let sem=7;const azar=()=>(sem=(sem*16807)%2147483647)/2147483647*2-1;
const ruido=ac.createBuffer(1,SR*2,SR),rd=ruido.getChannelData(0);for(let i=0;i<rd.length;i++)rd[i]=azar();
const eco=ac.createBuffer(2,SR*2,SR);for(let c=0;c<2;c++){const d=eco.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=azar()*(1-i/d.length)**3.2}
const comp=ac.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=3;comp.connect(ac.destination);
const seco=ac.createGain();seco.connect(comp);const sala=ac.createConvolver();sala.buffer=eco;const vs=ac.createGain();vs.gain.value=.32;sala.connect(vs).connect(comp);
const sale=(n,mojado,pan=0)=>{const p=ac.createStereoPanner();p.pan.value=pan;n.connect(p);p.connect(seco);if(mojado){const m=ac.createGain();m.gain.value=mojado;p.connect(m).connect(sala)}};
const nota=(tipo,f,t,largo,vol,{corte=6000,ataque=.005,mojado=.4,pan=0,desafina=0}={})=>{if(t>=dur)return;const o=ac.createOscillator(),l=ac.createBiquadFilter(),g=ac.createGain();o.type=tipo;o.frequency.value=f;o.detune.value=desafina;l.type='lowpass';l.frequency.value=corte;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+ataque);g.gain.exponentialRampToValueAtTime(.0004,t+largo);o.connect(l).connect(g);sale(g,mojado,pan);o.start(t);o.stop(t+largo+.02)};
const colchon=(f,t,largo,vol,pan)=>{for(const d of[-7,7]){const o=ac.createOscillator(),l=ac.createBiquadFilter(),g=ac.createGain();o.type='sawtooth';o.frequency.value=f;o.detune.value=d;l.type='lowpass';l.frequency.value=E.col;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.25);g.gain.setValueAtTime(vol,t+largo-.1);g.gain.linearRampToValueAtTime(0,t+largo+.25);o.connect(l).connect(g);sale(g,.5,pan);o.start(t);o.stop(t+largo+.3)}};
const soplo=(t,largo,vol,tipo,f1,f2,q=1,mojado=.2)=>{if(t<0||t>=dur)return;const s=ac.createBufferSource(),l=ac.createBiquadFilter(),g=ac.createGain();s.buffer=ruido;s.loop=true;l.type=tipo;l.Q.value=q;l.frequency.setValueAtTime(f1,t);l.frequency.exponentialRampToValueAtTime(f2,t+largo);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0004,t+largo);s.connect(l).connect(g);sale(g,mojado);s.start(t);s.stop(t+largo)};
const sube=(t,largo,vol)=>{const a=Math.max(0,t-largo);if(a>=t)return;const s=ac.createBufferSource(),l=ac.createBiquadFilter(),g=ac.createGain();s.buffer=ruido;s.loop=true;l.type='bandpass';l.Q.value=.8;l.frequency.setValueAtTime(500,a);l.frequency.exponentialRampToValueAtTime(5000,t);g.gain.setValueAtTime(.0004,a);g.gain.exponentialRampToValueAtTime(vol,t);g.gain.linearRampToValueAtTime(0,t+.12);s.connect(l).connect(g);sale(g,.3);s.start(a);s.stop(t+.13)};
const bombo=(t,vol)=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(46,t+.11);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0004,t+.3);o.connect(g);sale(g,0);o.start(t);o.stop(t+.32)};
const campana=(t,n,vol)=>{nota('sine',hz(n),t,1.8,vol,{mojado:.8});nota('sine',hz(n)*2.756,t,.7,vol*.3,{mojado:.8})};
for(let b=0;b<compases;b++){const t=b*bar,[ba,ch]=E.ac[b%4],lleno=b>=compases/2,sierra=E.osc==='sawtooth'?.5:1;
 ch.slice(0,3).forEach((n,i)=>colchon(hz(n),t,bar,.02,(i-1)*.5));
 for(let k=0;k<8;k++){const n=ch[E.pat[k]]+(lleno&&k%4===3?12:0);nota(E.osc,hz(n),t+k*neg/2,.55,(k%2?.1:.14)*sierra,{corte:E.corte,pan:k%2?.35:-.35});nota('sine',hz(n)*2,t+k*neg/2,.2,.03)}
 if(b>=E.desde){for(const k of E.bajo)nota('triangle',hz(ba),t+k*neg,neg*E.lb,.26,{corte:420,mojado:0});
  for(const k of E.bom)bombo(t+k*neg,.5);for(let k=0;k<E.hat;k++){const h=E.hat===4?k+.5:k*4/E.hat;soplo(t+h*neg,.05,k%2||E.hat===4?.09:.05,'highpass',8000,9000,1,.05)}
  if(lleno||b>=E.desde+1)for(const k of E.pal)soplo(t+k*neg,.15,.2,'bandpass',1800,1500,.9,.3)}}for(const c of cortes)if(c>.3&&Math.abs(c-fin)>.05)sube(c,.3,.05);
if(hito!=null){sube(hito,.7,.09);campana(hito,86,.13);campana(hito+.09,90,.1)}
/* arranque con fuerza */
sube(golpe,.5,.16);if(alegre){bombo(golpe,.8);soplo(golpe,.5,.16,'lowpass',5000,300,.7,.6)}for(const[i,n]of[50,62,66,69,74].entries())nota('triangle',hz(n),golpe+i*.012,1.1,.16,{corte:3800,mojado:.6,pan:(i-2)*.2});
/* remate */
sube(fin,.6,.09);if(alegre)bombo(fin,.6);nota('triangle',hz(38),fin,2.2,.3,{corte:400,mojado:.1});for(const[i,n]of[62,66,69,74,78].entries())nota('triangle',hz(n),fin+i*.045,2.4,.13,{corte:3500,mojado:.7,pan:(i-2)*.25});campana(fin+.25,86,.1);
const B=await ac.startRendering();let mx=0;for(let c=0;c<2;c++)for(const v of B.getChannelData(c))mx=Math.max(mx,Math.abs(v));const k=2.4/(mx||1),cola=Math.min(.9,dur-fin);
for(let c=0;c<2;c++){const d=B.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=Math.tanh(d[i]*k)*.86*Math.min(1,(d.length-i)/(cola*SR))}
return B};
