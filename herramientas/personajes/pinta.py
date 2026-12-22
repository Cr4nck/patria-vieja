"""Aligera un modelo gris (.glb) y lo pinta con sus dibujos de frente y espalda.

Uso: python3 pinta.py CARPETA oh|la
Lee CARPETA/{k}.glb, {k}_f.jpg y {k}_b.jpg (462x616). Deja {k}_lo.npz y {k}_tex.png.
Necesita: numpy scipy pillow trimesh fast-simplification
"""
import trimesh,numpy as np,sys
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from scipy.optimize import minimize
from scipy.spatial import cKDTree
import fast_simplification as fs
DIR=sys.argv[1]
H,W=616,462
def mask(k,f,a):
    sat=a.max(2)-a.min(2);lum=a.mean(2);c=(sat>24)|(lum<135)
    if k=='oh':
        im=Image.new('L',(W,H));d=ImageDraw.Draw(im)
        if f=='f':d.polygon([(172,325),(290,325),(298,400),(296,434),(256,444),(238,392),(226,392),(207,444),(160,434),(163,400)],fill=1)
        else:d.polygon([(158,430),(205,458),(207,462),(158,440)],fill=1);d.polygon([(304,430),(256,458),(256,462),(304,440)],fill=1)
        c|=np.asarray(im)>0
    else:
        im=Image.new('L',(W,H));ImageDraw.Draw(im).polygon([(165,205),(140,222),(118,240),(106,265),(155,338),(230,300),(306,338),(355,265),(343,240),(320,222),(296,205)],fill=1);c|=np.asarray(im)>0
    c[:12]=0;c[-12:]=0;c[:,:12]=0;c[:,-12:]=0
    c=nd.binary_fill_holes(nd.binary_closing(c,iterations=1));l,n=nd.label(c);c=l==1+np.argmax(nd.sum(c,l,range(1,n+1)))
    return nd.binary_opening(c,iterations=2)
def proj(V,p,f):
    s,cx,cy,q,yc=p;X=V[:,0]*(1 if f=='f' else -1);Z=V[:,2]*(1 if f=='f' else -1);w=1/(1-Z*q)
    return np.c_[cx+s*X*w,cy-s*((V[:,1]-yc)*w+yc)],Z
def ras(uv):
    R=np.zeros((H,W),bool);R[uv[:,1].astype(int).clip(0,H-1),uv[:,0].astype(int).clip(0,W-1)]=1;return R
def hacer(k,target):
    m=trimesh.load(f'{DIR}/{k}.glb').to_geometry();P,_=trimesh.sample.sample_surface(m,900000,seed=1);dbg=[]
    v,fc=fs.simplify(m.vertices.astype(np.float32),m.faces.astype(np.int32),target_reduction=1-target/len(m.faces),agg=4)
    lo=trimesh.Trimesh(v,fc,process=True);hn=m.vertex_normals;t=cKDTree(m.vertices);N=hn[t.query(lo.vertices,k=6)[1]].mean(1);N/=np.linalg.norm(N,axis=1)[:,None]
    V=np.asarray(lo.vertices);F=np.asarray(lo.faces);S=t.data
    res={}
    for f in 'fb':
        a=np.asarray(Image.open(f'{DIR}/{k}_{f}.jpg').convert('RGB')).astype(np.float32);M=mask(k,f,a)
        sub=P[::12];di=nd.distance_transform_edt(~M);do=nd.distance_transform_edt(M)
        ys,xs=np.where(M);tgt=np.c_[xs,ys][::7]
        def cost(p):
            uv,_=proj(sub,p,f);R=nd.binary_closing(ras(uv),iterations=2);return (R^M).sum()/M.sum()
        best=None
        for q in (0,.1,.2,.3):
            r=minimize(cost,[282,231,310,q,0],method='Nelder-Mead',options=dict(initial_simplex=np.array([282,231,310,q,0])+np.vstack([np.zeros(5),np.diag([6,3,4,.08,.3])]),maxiter=160))
            if best is None or r.fun<best.fun:best=r
        p=best.x
        R=nd.binary_closing(ras(proj(P,p,f)[0]),iterations=1);R=nd.binary_fill_holes(R) if 0 else R
        # ajuste fino: borde de la silueta del modelo -> borde del dibujo
        bR=R&~nd.binary_erosion(R);bM=M&~nd.binary_erosion(M);yr,xr=np.where(bR);ym,xm=np.where(bM);tm=cKDTree(np.c_[xm,ym]);d,i=tm.query(np.c_[xr,yr]);ok=d<14
        D=np.zeros((2,H,W));C=np.zeros((H,W));D[0][yr[ok],xr[ok]]=(xm[i]-xr)[ok];D[1][yr[ok],xr[ok]]=(ym[i]-yr)[ok];C[yr[ok],xr[ok]]=1
        num=sum(np.stack([nd.gaussian_filter(D[j],s) for j in(0,1)])*w for s,w in((3,1),(8,1),(20,.6)));den=sum(nd.gaussian_filter(C,s)*w for s,w in((3,1),(8,1),(20,.6)))+2e-4
        warp=num/den
        def full(X):
            uv,Z=proj(X,p,f);c=[uv[:,1].clip(0,H-1),uv[:,0].clip(0,W-1)]
            return uv+np.c_[nd.map_coordinates(warp[0],c,order=1),nd.map_coordinates(warp[1],c,order=1)],Z
        uv,Z=full(P);R2=nd.binary_closing(ras(uv),iterations=1);iou=lambda A:(A&M).sum()/(A|M).sum()
        print(k,f,p.round(3),'iou',iou(R).round(3),'->',iou(R2).round(3))
        # profundidad para saber que se ve
        zb=np.full((H,W),-9.);np.maximum.at(zb,(uv[:,1].astype(int).clip(0,H-1),uv[:,0].astype(int).clip(0,W-1)),Z);zb=nd.grey_closing(zb,3)
        uvV,ZV=full(V);z0=zb[uvV[:,1].astype(int).clip(0,H-1),uvV[:,0].astype(int).clip(0,W-1)]
        # imagen con el fondo reemplazado por el color de borde
        din=nd.distance_transform_edt(M);E=din>4.5
        if k=='la':
            yy,xx=np.mgrid[:H,:W];E&=~(nd.binary_dilation(a.min(2)>84,iterations=2)&(yy>215)&(yy<300)&((xx<146)|(xx>316)))   # el blanco del borde del poncho no se estira al costado
            E&=~((a.min(2)>95)&(yy>60)&(yy<215)&((xx<182)|(xx>280))&(a.max(2)-a.min(2)<30))    # brillo del pelo
        if k=='oh' and f=='f':
            yy,xx=np.mgrid[:H,:W];E&=~((yy>335)&(yy<432)&(xx>286)&(xx<312))                              # la punta de la faja
        idx=nd.distance_transform_edt(~E,return_distances=False,return_indices=True);img=a[idx[0],idx[1]]
        bl=np.stack([nd.gaussian_filter(nd.median_filter(img[...,c],size=(7,3)),(3.2,2)) for c in range(3)],2)
        w=np.clip((din-4)/3.5,0,1)*E;w=nd.gaussian_filter(w.astype(np.float32),.6)[...,None];img=img*w+bl*(1-w)
        res[f]=dict(uv=uvV,vis=ZV>z0-.035,img=img,nz=N[:,2]*(1 if f=='f' else -1));dbg.append(np.dstack([M*255,R2*255,a[...,0]*.5]).astype(np.uint8))
    Image.fromarray(np.hstack(dbg)).save(f'{DIR}/{k}_aj.png')
    # cada cara: frente o espalda
    fn=N[F].mean(1)[:,2]; fv={f:res[f]['vis'][F].mean(1) for f in 'fb'}
    lab=(fn+.25*(fv['f']-fv['b'])+.05)>0
    adj=lo.face_adjacency
    for _ in range(6):
        s=np.zeros(len(F));np.add.at(s,adj[:,0],lab[adj[:,1]]*2-1.);np.add.at(s,adj[:,1],lab[adj[:,0]]*2-1.);lab=np.where(s>1,True,np.where(s<-1,False,lab))
    if k=='oh':
        c=V[F].mean(1);lab&=~((c[:,2]<-.05)&(c[:,1]<-.1)&(c[:,1]>-.56))   # los faldones se pintan con la espalda
    nv,nn,nu,nf,src=[],[],[],[],[]
    x0,y0,bw,bh=56,34,350,555
    for j,f in enumerate('fb'):
        fs_=F[lab if f=='f' else ~lab];ids=np.unique(fs_);mp=np.full(len(V),-1);mp[ids]=np.arange(len(ids))+sum(map(len,nv))
        r=res[f];uv=r['uv'][ids].copy();vis=r['vis'][ids]&(r['nz'][ids]>-.35)
        tv=cKDTree(V[ids][vis]);q=tv.query(V[ids][~vis])[1];uv[~vis]=uv[vis][q]
        u=((uv[:,0]-x0)/bw).clip(.004,.996)*.5+j*.5;w=((uv[:,1]-y0)/bh).clip(.002,.998)
        nv.append(V[ids]);nn.append(N[ids]);nu.append(np.c_[u,w]);nf.append(mp[fs_]);src.append(ids)
        print('  ',f,len(fs_),'ocultos',(~vis).sum())
    T=np.hstack([np.asarray(Image.fromarray(res[f]['img'].clip(0,255).astype(np.uint8)[y0:y0+bh,x0:x0+bw]).resize((512,1024),Image.LANCZOS)) for f in 'fb'])
    Image.fromarray(T).save(f'{DIR}/{k}_tex.png')
    np.savez(f'{DIR}/{k}_lo.npz',V=np.vstack(nv),N=np.vstack(nn),UV=np.vstack(nu),F=np.vstack(nf),src=np.concatenate(src),V0=V,F0=F)
if __name__=='__main__':hacer(sys.argv[2],9000)
