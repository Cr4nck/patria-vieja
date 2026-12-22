/* SONIDO: todo se fabrica en el momento, sin archivos de audio. */
let ctx=null,sal=null,ruido=null,mudo=false;const ultimo={};
try{mudo=localStorage.getItem('pv-rancagua-mudo')==='1';}catch(e){}
export const estaMudo=()=>mudo;
export function silenciar(m){mudo=m;if(sal)sal.gain.value=m?0:.5;try{localStorage.setItem('pv-rancagua-mudo',m?'1':'0');}catch(e){}}
/* los navegadores solo dejan sonar después de un toque */
export function despertar(){try{if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();sal=ctx.createGain();sal.gain.value=mudo?0:.5;const c=ctx.createDynamicsCompressor();sal.connect(c);c.connect(ctx.destination);
    ruido=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const d=ruido.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}if(ctx.state==='suspended')ctx.resume().catch(()=>{});}catch(e){}}
const vol=(v,dur,t)=>{const g=ctx.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);g.connect(sal);return g;};
function soplido(v,dur,f0,f1,t=0,tipo='lowpass'){t+=ctx.currentTime;const s=ctx.createBufferSource();s.buffer=ruido;const f=ctx.createBiquadFilter();f.type=tipo;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);s.connect(f);f.connect(vol(v,dur,t));s.start(t,Math.random()*.5,dur);}
function nota(f,v,dur,t=0,tipo='triangle',f1){t+=ctx.currentTime;const o=ctx.createOscillator();o.type=tipo;o.frequency.setValueAtTime(f,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur);o.connect(vol(v,dur,t));o.start(t);o.stop(t+dur);}
const S={
  tiro:v=>{soplido(.35*v,.16,3800,500);},cañon:v=>{soplido(.9*v,.7,900,60);nota(95,.7*v,.5,0,'sine',32);},impacto:v=>soplido(.5*v,.4,700,80),golpe:v=>nota(1500+Math.random()*900,.05*v,.09,0,'square',700),
  'cae-barricada':()=>{soplido(1,1.1,600,50);nota(70,.6,.8,0,'sine',30);},toque:()=>nota(620,.1,.07,0,'triangle',760),orden:()=>{nota(420,.12,.08);nota(630,.12,.1,.07);},no:()=>nota(190,.15,.16,0,'square',140),
  refuerzo:()=>[523,659,784].forEach((f,i)=>nota(f,.12,.18,i*.08)),arenga:()=>[392,392,523,659].forEach((f,i)=>nota(f,.2,i===3?.6:.16,i*.14,'sawtooth')),clavado:()=>[523,659,784,1047].forEach((f,i)=>nota(f,.16,.25,i*.09)),
  llegan:()=>{for(let i=0;i<9;i++){soplido(.28,.09,1800,500,i*.11);nota(140,.2,.09,i*.11,'sine',90);}},
  campana:()=>[0,.9,1.8].forEach(t=>{nota(440,.25,1.6,t,'sine');nota(1108,.09,1,t,'sine');}),
  triunfo:()=>[392,494,587,784,784,988].forEach((f,i)=>nota(f,.18,i>4?.9:.22,i*.17,'triangle')),pena:()=>[392,349,311,294].forEach((f,i)=>nota(f,.18,.5,i*.32)),
  /* guitarra tranquila de la noche */
  noche:()=>[196,247,294,392,294,247,220,262,330,440,330,262].forEach((f,i)=>nota(f,.13,.9,i*.3)),
};
export function sonar(n,v=1){if(!ctx||mudo||!S[n]||v<.05)return;const t=ctx.currentTime;if(t-(ultimo[n]??-9)<(n==='tiro'?.05:n==='golpe'?.09:.04))return;ultimo[n]=t;try{S[n](v);}catch(e){}}
