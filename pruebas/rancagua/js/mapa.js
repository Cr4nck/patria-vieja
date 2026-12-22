/* =========================================================
   MAPA: qué partes de la villa se pueden pisar y cómo encontrar el camino.
   No dibuja nada (eso está en villa.js), así se puede probar sin pantalla.
   ========================================================= */
import {MAPA as M,FRENTES} from './datos.js';

export const CELDA=2,N=M.lado;                      // 150 x 150 celdas de 2 m
/* Cuadras con casas: [x0,z0,x1,z1]. Todo lo que queda entre ellas es calle. */
export const CUADRAS=[];
for(const sx of [-1,1])for(const sz of [-1,1]){
  const r=(a,b,c,d)=>CUADRAS.push([Math.min(sx*a,sx*c),Math.min(sz*b,sz*d),Math.max(sx*a,sx*c),Math.max(sz*b,sz*d)]);
  r(M.calle,M.plaza,M.anillo0,M.anillo0);r(M.plaza,M.calle,M.anillo0,M.plaza);         // la cuadra en L que abraza la plaza
  r(M.calle,M.anillo1,M.anillo0,M.afuera-8);r(M.anillo1,M.calle,M.afuera-8,M.anillo0); // las cuadras de afuera
}
const casa=(x,z)=>CUADRAS.some(q=>x>q[0]&&x<q[2]&&z>q[1]&&z<q[3]);
const muro=new Uint8Array(N*N);
export const cel=v=>Math.max(0,Math.min(N-1,Math.floor((v+M.lado)/CELDA)));
const centro=c=>c*CELDA-M.lado+CELDA/2;
for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=centro(i),z=centro(j);if(casa(x,z)||Math.max(Math.abs(x),Math.abs(z))>M.lado-3)muro[j*N+i]=1;}
export const libre=(x,z)=>!muro[cel(z)*N+cel(x)];

/* ¿Se ve de un punto a otro sin casas en medio? */
export function seVe(x0,z0,x1,z1){const d=Math.hypot(x1-x0,z1-z0),n=Math.ceil(d/1.4);for(let i=1;i<n;i++)if(!libre(x0+(x1-x0)*i/n,z0+(z1-z0)*i/n))return false;return true;}
/* Lo mismo, pero dejando espacio a los lados para que un soldado no se enganche en las esquinas. */
export function sePasa(x0,z0,x1,z1){const d=Math.hypot(x1-x0,z1-z0)||1,a=(z1-z0)/d,b=-(x1-x0)/d;return seVe(x0,z0,x1,z1)&&seVe(x0+a,z0+b,x1+a,z1+b)&&seVe(x0-a,z0-b,x1-a,z1-b);}
export function cercaLibre(x,z){if(libre(x,z))return[x,z];for(let r=2;r<50;r+=2)for(let a=0;a<16;a++){const X=x+Math.cos(a*.3927)*r,Z=z+Math.sin(a*.3927)*r;if(libre(X,Z))return[X,Z];}return[0,0];}

/* ---------- Caminos ----------
   En vez de calcular una ruta por soldado, se calcula una vez la distancia de TODO el mapa al destino
   (como agua que se va extendiendo) y cada soldado baja por el camino más corto. Se guardan los últimos destinos usados. */
const CAMPOS=new Map(),VEC=[[1,0,10],[-1,0,10],[0,1,10],[0,-1,10],[1,1,14],[1,-1,14],[-1,1,14],[-1,-1,14]];
function campo(x,z){const k=cel(z)*N+cel(x);let c=CAMPOS.get(k);if(c){CAMPOS.delete(k);CAMPOS.set(k,c);return c;}
  c=new Int32Array(N*N).fill(1e9);c[k]=0;const cubos=[[k]];
  for(let d=0;d<cubos.length;d++){const q=cubos[d];if(!q)continue;
    for(const p of q){if(c[p]!==d)continue;const i=p%N,j=(p-i)/N;
      for(const [a,b,w] of VEC){const I=i+a,J=j+b;if(I<0||J<0||I>=N||J>=N)continue;const n=J*N+I;if(muro[n]||(a&&b&&(muro[j*N+I]||muro[J*N+i])))continue;
        if(d+w<c[n]){c[n]=d+w;(cubos[d+w]||(cubos[d+w]=[])).push(n);}}}}
  CAMPOS.set(k,c);if(CAMPOS.size>40)CAMPOS.delete(CAMPOS.keys().next().value);return c;}
/* Hacia dónde dar el próximo paso para llegar a (tx,tz). */
export function paso(x,z,tx,tz){const c=campo(tx,tz),i=cel(x),j=cel(z);let m=c[j*N+i],mejor=null;
  for(const [a,b] of VEC){const I=i+a,J=j+b;if(I<0||J<0||I>=N||J>=N||muro[J*N+I]||(a&&b&&(muro[j*N+I]||muro[J*N+i])))continue;const v=c[J*N+I];if(v<m){m=v;mejor=[I,J];}}
  return mejor?[centro(mejor[0])-x,centro(mejor[1])-z]:[tx-x,tz-z];}

/* ---------- Trincheras ---------- */
/* Coordenadas propias de cada frente: r = distancia desde la plaza hacia afuera, l = hacia el lado. */
export const aFrente=(f,x,z)=>{const F=FRENTES[f];return{r:x*F.dx+z*F.dz,l:x*F.dz-z*F.dx};};
export const deFrente=(f,r,l)=>{const F=FRENTES[f];return[r*F.dx+l*F.dz,r*F.dz-l*F.dx];};
/* ¿Este punto está sobre la barricada de algún frente? */
export function barricadaEn(x,z){for(const f in FRENTES){const {r,l}=aFrente(f,x,z);if(Math.abs(r-M.trinchera)<1.6&&Math.abs(l)<=M.calle+1)return f;}return null;}
/* Zona a la que pertenece un punto, para agrupar a la gente en los botones: N, S, E, O o P (plaza). */
export function zonaDe(x,z){for(const f in FRENTES){const {r,l}=aFrente(f,x,z);if(r>M.plaza+4&&Math.abs(l)<r)return f;}return'P';}
