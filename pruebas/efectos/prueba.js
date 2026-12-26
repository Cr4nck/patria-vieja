/* ---------- PRUEBA DE EFECTOS: parte directo en la huida, muestra los cuadros por segundo y si cargó Effekseer ---------- */
LLAVE='pv3d-prueba-efectos';
const _emE=empieza;empieza=function(cls){_emE(cls,{n:4,t:0,intentos:1,alarma:0});};
{const e=document.createElement('div');e.style.cssText='position:fixed;z-index:160;left:50%;top:6px;transform:translateX(-50%);font:600 13px system-ui;color:#fff;background:#0b1428d0;border-radius:12px;padding:6px 10px;white-space:nowrap;pointer-events:none';document.body.append(e);
  let n=0,t=performance.now();const c=m=>{n++;if(m-t>700){e.textContent=`${Math.round(n*1000/(m-t))} cuadros/s · efectos nuevos: ${EFE.ctx?(efePuede()?'sí':'apagados'):EFE.pide?'no cargaron':'cargando'}`;n=0;t=m;}requestAnimationFrame(c);};requestAnimationFrame(c);}
