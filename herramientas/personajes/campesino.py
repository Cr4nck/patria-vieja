"""Vecino de 1810: parte de la malla de O'Higgins y le quita la casaca de general.

Uso: python3 campesino.py CARPETA   (despues de pinta.py CARPETA oh; luego esqueleto.py CARPETA vc Vecino)
Saca los faldones y las hombreras, y pinta camisa de lino, faja, pantalon y zapatos.
"""
import sys,numpy as np
from PIL import Image
import scipy.ndimage as nd,scipy.sparse as sp
DIR=sys.argv[1]
def rgb_to_hsv(a):
    r,g,b=np.moveaxis(a,2,0);M=a.max(2);c=M-a.min(2);d=np.where(c>0,c,1);h=np.where(M==r,(g-b)/d%6,np.where(M==g,(b-r)/d+2,(r-g)/d+4))/6
    return np.dstack([np.where(c>0,h,0),c/np.maximum(M,1e-6),M])
def malla():
    d=dict(np.load(f'{DIR}/oh_lo.npz'));V=d['V0'].copy();F0=d['F0'];y0,H=V[:,1].min(),np.ptp(V[:,1]);t=(V[:,1]-y0)/H
    ax=np.abs(V[:,0])
    # faldones y punta de la faja: capas sueltas por fuera de las piernas
    c=V[F0].mean(1);tc=t[F0].mean(1);cx=np.interp(tc,[.18,.24,.28,.32],[.18,.178,.149,.13]);r=np.interp(tc,[.18,.24,.28,.32],[.105,.112,.105,.118])
    fuera=(tc>.15)&(tc<.338)&(np.abs(c[:,0])<.36)&(np.hypot(np.abs(c[:,0])-cx,c[:,2])>r+.014)&((c[:,2]<-.03)|(tc>.26))
    # el borde de abajo de la camisa queda parejo
    borde=.322;fv=np.unique(F0[fuera]);resto=np.unique(F0[~fuera&(tc<.30)]);fv=np.setdiff1d(fv,resto);V[fv,1]=np.maximum(V[fv,1],y0+borde*H);d['UV']=d['UV'].copy();u=np.isin(d['src'],fv);d['UV'][u,1]=np.minimum(d['UV'][u,1],.668)
    pierna=np.setdiff1d(np.where((t<.345)&(ax<.36))[0],fv);u=np.isin(d['src'],pierna);d['UV'][u,1]=np.maximum(d['UV'][u,1],.69)   # las piernas que tapaba la casaca
    fuera&=(t[F0].max(1)<borde+.004)|(c[:,2]>.1)
    fuera|=(tc>.335)&(tc<.43)&(c[:,2]>.05)&(np.abs(c[:,0])<.36)&(np.hypot(c[:,0]/np.interp(tc,[.30,.36,.44],[.235,.237,.209]),c[:,2]/np.interp(tc,[.30,.36,.44],[.115,.148,.166]))>1.055)&(c[:,0]>.08)
    # hombreras: se alisan hasta que queda un hombro
    e=np.vstack([F0[:,[0,1]],F0[:,[1,2]],F0[:,[2,0]]]);e=np.vstack([e,e[:,::-1]]);A=sp.csr_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(V),)*2);A.data[:]=1
    L=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A;ax=np.abs(V[:,0])
    w=np.clip((ax-.15)/.05,0,1)*np.clip((.47-ax)/.05,0,1)*np.clip((t-.60)/.03,0,1)*np.clip((.80-t)/.02,0,1)
    for _ in range(45):V+=w[:,None]*.6*(L@V-V)
    V[:,1]-=w*.012
    n=np.cross(V[F0[:,1]]-V[F0[:,0]],V[F0[:,2]]-V[F0[:,0]]);N=np.zeros_like(V)
    for i in range(3):np.add.at(N,F0[:,i],n)
    N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
    m=w>.02;src=d['src'];d['N']=np.where(m[src][:,None],N[src],d['N'])
    d['V0']=V;d['V']=V[src];viva=src[d['F']];clave={tuple(sorted(f)) for f in F0[fuera]};q=np.array([tuple(sorted(f)) not in clave for f in viva])
    d['F']=d['F'][q];d['F0']=F0[~fuera];print('caras',len(d['F']),'quitadas',fuera.sum());np.savez(f'{DIR}/vc_lo.npz',**d)
def pintura():
    a=np.asarray(Image.open(f'{DIR}/oh_tex.png').convert('RGB')).astype(np.float32)/255;h,s,v=np.moveaxis(rgb_to_hsv(a),2,0)
    yy,xx=np.mgrid[:1024,:1024]/1024.;at=xx>=.5;x=np.abs(np.where(at,xx-.75,xx-.2475))
    piel=(h>.015)&(h<.095)&(s>.12)&(s<.56)&(v>.55)&((yy<.30)|((yy>.54)&(x>.115)))
    piel=nd.binary_opening(piel,iterations=1);mano=(yy>.585)&(x>.115)&(h<.12)&(s<.6)&(v>.35)
    faja=(x<.104)&(yy>.468)&(yy<.537)
    ropa=((yy>.255)|(yy>.2)&(h>.075)&(h<.18)&(s>.42)&(x>.09))&~piel&~mano&~faja&((yy>.29)|(h>.5)|(s>.6)|(v<.35))
    def sombra(m,sg):
        m=nd.binary_erosion(m,iterations=2);n=nd.gaussian_filter(m.astype(np.float32),sg);q=nd.gaussian_filter(np.where(m,v,0),sg)/np.maximum(n,1e-4);b=np.median(v[m]);return np.where(n>1e-3,q/b,1)
    azul=(h>.55)&(h<.72)&(s>.45)&(yy>.27)
    S=sombra(azul,7);blanco=(s<.14)&(v>.55)&(yy>.52)&(yy<.76)&~at;P=np.where(at,S,sombra(blanco,6))
    o=a.copy();pinta=lambda m,c,k:o.__setitem__(m,(np.array(c)/255*np.clip(k,.5,1.18)[...,None])[m])
    abajo=(x<.135)&(yy>np.where(at,.675,.535))&((x<.088)|(yy>.675))|(yy>.675)&(x<.2)|(yy>.7)
    # pliegues suaves de la tela
    r=np.random.default_rng(3).normal(size=(1024,1024));pl=nd.gaussian_filter(r,(26,5));pl/=pl.std();tr=nd.gaussian_filter(r,.8);tr/=tr.std()
    pinta(ropa&~abajo,(240,230,210),.62+.38*np.clip(S,.3,1.5)+.03*pl+.012*tr)
    pinta(ropa&abajo,(134,92,58),.5+.5*np.clip(P,.3,1.4)+.045*pl+.02*tr)
    cu=np.clip(v/.16,.6,1.7);pinta((yy>.885)&ropa,(96,58,34),.55+.35*cu)
    # abertura del cuello, costura y botones de hueso
    f=~at;ab=f&(yy>.283)&(yy<.352)&(x<.03*(1-(yy-.283)/.069));o[ab]=np.array([222,166,130])/255
    bo=nd.binary_dilation(ab,iterations=3)&~ab&f&(yy>.29);o[bo]*=.72
    rojo=(h<.03)&(s>.6)&(v>.35);pinta(faja&~rojo,(176,30,38),np.ones_like(v))
    o[f&(np.abs(xx-.2475)<.0016)&(yy>.352)&(yy<.47)]*=.8
    for b in(.375,.41,.445):
        d=np.hypot(xx-.2525,yy-b);o[f&(d<.0052)]=np.array([172,140,104])/255
    # cara: piel triguena, ojos cafes, pelo castano
    cara=(yy<.30)&(h>.0)&(h<.11)&(s<.57)&(v>.5)&((x<.088)&(yy>.085)&~at|(yy>.17)&~at|(yy>.25));o[cara|piel|mano]*=np.array([.95,.87,.79])
    iris=f&(yy>.15)&(yy<.19)&(h>.45)&(h<.7)&(s>.15);o[iris]=(v[...,None]*np.array([.62,.38,.2]))[iris]
    pelo=(yy<.262)&((h<.06)|(h>.95));pelo&=~cara;o[pelo]=(v[...,None]*np.array([.62,.42,.29]))[pelo]
    o=np.dstack([np.where(nd.binary_dilation(ab,iterations=2),nd.gaussian_filter(o[...,i],.8),o[...,i]) for i in range(3)])
    Image.fromarray((o.clip(0,1)*255).astype(np.uint8)).save(f'{DIR}/vc_tex.png')
malla();pintura()
