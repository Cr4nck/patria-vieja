"""Le pone a la malla pintada el esqueleto del juego (KayKit) y la guarda en web/m/.

Uso: python3 esqueleto.py CARPETA   [clave Nombre]   (despues de pinta.py)
PX: posicion de cada hueso en pixeles del dibujo de frente.
"""
import json,struct,io,sys,base64,numpy as np
from PIL import Image
from scipy.spatial import cKDTree
import scipy.sparse as sp
from pathlib import Path
DIR=sys.argv[1];WEB=Path(__file__).resolve().parents[2]/'web'/'m'
b=base64.b64decode(json.load(open(WEB/'Knight.json'))['glb']);g=json.loads(b[20:20+struct.unpack('<I',b[12:16])[0]]);N=g['nodes'];name={n.get('name'):i for i,n in enumerate(N)}
joints=[N[i]['name'] for i in g['skins'][0]['joints']]
par={}
for i,n in enumerate(N):
    for c in n.get('children',[]):par[N[c]['name']]=n['name']
def q2m(q):
    x,y,z,w=q;return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def glob(n):
    M=np.eye(4);nd_=N[name[n]];M[:3,:3]=q2m(nd_.get('rotation',[0,0,0,1]));M[:3,3]=nd_.get('translation',[0,0,0]);return glob(par[n])@M if n in par and par[n]!='Rig' else M
G={j:glob(j) for j in joints}
def rotab(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
# pixeles del dibujo (lado izquierdo de la imagen = derecha del personaje)
PX={'oh':dict(s=278.6,cx=231,cy=302,hips=(231,408),spine=(231,345),chest=(231,262),head=(231,186),upperarm=(163,222),lowerarm=(128,290),wrist=(97,352),hand=(90,376),handslot=(84,398),upperleg=(196,398),lowerleg=(182,462),foot=(163,545),toes=(150,566)),
    'la':dict(s=279.3,cx=231,cy=314,hips=(231,404),spine=(231,345),chest=(231,268),head=(231,196),upperarm=(163,228),lowerarm=(118,300),wrist=(94,362),hand=(88,384),handslot=(83,402),upperleg=(196,396),lowerleg=(180,470),foot=(164,550),toes=(152,570))}
def qm(R):
    from scipy.spatial.transform import Rotation as Q;return Q.from_matrix(R).as_quat()
def hacer(k,out):
    d=np.load(f'{DIR}/{k}_lo.npz');V0,F0=d['V0'],d['F0'];p=PX[k];A=2.2/(V0[:,1].max()-V0[:,1].min());y0=V0[:,1].min()
    w=lambda P:np.c_[P[:,0]*A,(P[:,1]-y0)*A,P[:,2]*A]
    V=w(V0);J={}
    for b in ('hips','spine','chest','head','upperarm','lowerarm','wrist','hand','handslot','upperleg','lowerleg','foot','toes'):
        x=(p[b][0]-p['cx'])/p['s'];y=(p['cy']-p[b][1])/p['s'];q=w(np.array([[x,y,0]]))[0]
        near=V[np.hypot(V[:,0]-q[0],V[:,1]-q[1])<.09]
        z=(near[:,2].min()+near[:,2].max())/2 if len(near) else 0
        if b in('hips','spine','chest','head'):J[b]=np.array([0,q[1],np.clip(z,-.06,.06)])
        else:
            q[2]=z+(.10 if b=='toes' else 0);J[b+'.r']=q;J[b+'.l']=q*[-1,1,1]
    J['root']=np.zeros(3)
    # enlace: orientacion de reposo KayKit girada hacia el hueso real
    B={}
    hijo={'upperarm':'lowerarm','lowerarm':'wrist','wrist':'hand','hand':'handslot','upperleg':'lowerleg','lowerleg':'foot','foot':'toes'}
    for j in joints:
        M=np.eye(4);b,_,sd=j.partition('.')
        if j in J:
            R=np.eye(3)
            if b in hijo:
                a=G[hijo[b]+'.'+sd][:3,3]-G[j][:3,3]
                if b in('hand','wrist'):a=G['hand.'+sd][:3,3]-G['wrist.'+sd][:3,3]
                R=rotab(a,J[hijo[b]+'.'+sd]-J[j])
                if b=='foot':R=np.eye(3)
            elif b in('handslot',):R=B['hand.'+sd][:3,:3]@np.linalg.inv(G['hand.'+sd][:3,:3])
            M[:3,:3]=R@G[j][:3,:3];M[:3,3]=J[j]
        else:M=G[j].copy()
        B[j]=M
    # pesos por distancia a cada hueso, por lado
    seg={'hips':(J['hips']+[0,-.05,0],J['spine']),'spine':(J['spine'],J['chest']),'chest':(J['chest'],J['head']-[0,.08,0]),'head':(J['head']+[0,.12,0],J['head']+[0,.6,0])}
    for sd in 'lr':
        for b,c in(('upperarm','lowerarm'),('lowerarm','wrist'),('hand','handslot'),('upperleg','lowerleg'),('lowerleg','foot')):seg[f'{b}.{sd}']=(J[f'{b}.{sd}'],J[f'{c}.{sd}'])
        seg['foot.'+sd]=(J['foot.'+sd],J['toes.'+sd]);seg['toes.'+sd]=(J['toes.'+sd],J['toes.'+sd]+[0,0,.12])
    names=list(seg);D=np.zeros((len(V),len(names)))
    rad={'hips':.24,'spine':.26,'chest':.27,'head':.33,'upperarm':.12,'lowerarm':.12,'hand':.1,'upperleg':.15,'lowerleg':.13,'foot':.1,'toes':.09}
    hy=J['head'][1]
    for i,n in enumerate(names):
        a,b=seg[n];t=np.clip(((V-a)@(b-a))/((b-a)@(b-a)),0,1);D[:,i]=np.linalg.norm(V-(a+t[:,None]*(b-a)),axis=1)/rad[n.split('.')[0]]
        if n.endswith('.l'):D[V[:,0]<-.01,i]+=9
        if n.endswith('.r'):D[V[:,0]>.01,i]+=9
        if n=='head':D[V[:,1]<hy-.02,i]+=(0 if k=='la' else 4)
        elif n!='chest':D[V[:,1]>hy+.05,i]+=9
        if n=='chest':D[V[:,1]>hy+.04,i]+=6
        if n[:5] in('upper',) and 'leg' in n or n[:8]=='lowerleg':D[V[:,1]>J['hips'][1]+.12,i]+=5
    T=np.asarray(Image.open(f'{DIR}/{k}_tex.png').convert('RGB')).astype(int);col=np.zeros((len(V),3));c=T[(d['UV'][:,1]*1023).astype(int),(d['UV'][:,0]*1023).astype(int)];col[d['src']]=c
    if k=='la':# el pelo largo va con la cabeza, el poncho no
        pelo=(col.max(1)<75)&(col.max(1)-col.min(1)<22)&(V[:,1]>hy-.28)&(np.abs(V[:,0])<.36);h=names.index('head')
        D[(V[:,1]<hy+.02)&~pelo,h]+=6;D[pelo]+=6;D[pelo,h]=0
    if k=='oh':# los faldones de la casaca siguen a la cadera
        fal=(V[:,2]<-.06)&(V[:,1]<J['hips'][1]+.2)&(V[:,1]>J['lowerleg.r'][1]-.1)&(col[:,2]>col[:,0]+25);h=names.index('hips');D[fal]+=1.2;D[fal,h]=.35;print('faldon',fal.sum())
    W=np.exp(-3.2*(D-D.min(1,keepdims=True))**1.0*1.6)
    W/=W.sum(1,keepdims=True)
    e=np.vstack([F0[:,[0,1]],F0[:,[1,2]],F0[:,[2,0]]]);e=np.vstack([e,e[:,::-1]]);Ad=sp.csr_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(V),)*2);Ad.data[:]=1;L=sp.diags(1/np.maximum(np.asarray(Ad.sum(1)).ravel(),1))@Ad
    for _ in range(4):W=.5*W+.5*(L@W)
    o=np.argsort(-W,1)[:,:4];w4=np.take_along_axis(W,o,1);w4[w4<.03]=0;w4/=w4.sum(1,keepdims=True)
    ji=np.array([joints.index(n) for n in names]);J4=ji[o];J4[w4==0]=0
    src=d['src'];P=V[src].astype('<f4');Nn=d['N'].astype('<f4');UV=d['UV'].astype('<f4');JJ=J4[src].astype(np.uint8);w8=np.round(w4[src]*255).astype(int);w8[:,0]+=255-w8.sum(1);WW=w8.astype(np.uint8);F=d['F'].astype('<u2')
    Nq=np.c_[np.round(Nn*127),np.zeros(len(Nn))].astype(np.int8);Uq=np.round(UV*65535).astype('<u2')
    IB=np.stack([np.linalg.inv(B[j]).T for j in joints]).astype('<f4')
    im=io.BytesIO();Image.open(f'{DIR}/{k}_tex.png').convert('RGB').save(im,'JPEG',quality=86,subsampling=0)
    buf=b'';bv=[];ac=[]
    def add(a,ct,ty,tg=None,norm=False,mm=False,stride=None):
        nonlocal buf
        buf+=b'\0'*(-len(buf)%4);v={'buffer':0,'byteOffset':len(buf),'byteLength':a.nbytes}
        if tg:v['target']=tg
        if stride:v['byteStride']=stride
        bv.append(v);buf+=a.tobytes();x={'bufferView':len(bv)-1,'componentType':ct,'count':len(a) if ty!='SCALAR' else a.size,'type':ty}
        if norm:x['normalized']=True
        if mm:x['min']=a.min(0).tolist();x['max']=a.max(0).tolist()
        ac.append(x);return len(ac)-1
    at={'POSITION':add(P,5126,'VEC3',34962,mm=True),'NORMAL':add(Nq,5120,'VEC3',34962,True,stride=4),'TEXCOORD_0':add(Uq,5123,'VEC2',34962,True),'JOINTS_0':add(JJ,5121,'VEC4',34962),'WEIGHTS_0':add(WW,5121,'VEC4',34962,True)}
    ix=add(F,5123,'SCALAR',34963);ib=add(IB,5126,'MAT4');buf+=b'\0'*(-len(buf)%4);bv.append({'buffer':0,'byteOffset':len(buf),'byteLength':len(im.getvalue())});buf+=im.getvalue();buf+=b'\0'*(-len(buf)%4)
    nodes=[{'name':'Rig','children':[1,2]},{'name':'Cuerpo','mesh':0,'skin':0}]
    for j in joints:
        M=B[j] if j not in par or par[j]=='Rig' else np.linalg.inv(B[par[j]])@B[j];nodes.append({'name':j,'translation':M[:3,3].round(5).tolist(),'rotation':qm(M[:3,:3]).round(6).tolist(),**({'scale':[.68]*3} if j.startswith('handslot') else {})})
    for j in joints:
        c=[2+joints.index(x) for x in joints if par.get(x)==j]
        if c:nodes[2+joints.index(j)]['children']=c
    G2={'asset':{'version':'2.0','generator':'patria-vieja','copyright':'Modelo creado con Meshy, CC BY 4.0'},'extensionsUsed':['KHR_mesh_quantization'],'extensionsRequired':['KHR_mesh_quantization'],'scene':0,'scenes':[{'nodes':[0]}],'nodes':nodes,'meshes':[{'name':'Cuerpo','primitives':[{'attributes':at,'indices':ix,'material':0}]}],'skins':[{'joints':[2+i for i in range(len(joints))],'inverseBindMatrices':ib,'skeleton':2}],
     'materials':[{'name':k,'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0}}],'textures':[{'source':0,'sampler':0}],'samplers':[{'magFilter':9729,'minFilter':9987,'wrapS':33071,'wrapT':33071}],'images':[{'bufferView':len(bv)-1,'mimeType':'image/jpeg'}],'bufferViews':bv,'accessors':ac,'buffers':[{'byteLength':len(buf)}]}
    js=json.dumps(G2,separators=(',',':')).encode();js+=b' '*(-len(js)%4)
    glb=struct.pack('<III',0x46546C67,2,28+len(js)+len(buf))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(buf),0x4E4942)+buf
    open(f'{DIR}/{out}.glb','wb').write(glb);json.dump({'glb':base64.b64encode(glb).decode()},open(WEB/f'{out}.json','w'))
    print(out,len(P),'vert',len(F),'tri',len(glb)//1024,'KB glb',{a:b.round(2).tolist() for a,b in J.items() if not a.endswith('.l')})
PX['vc']=PX['oh']
if len(sys.argv)>3:hacer(sys.argv[2],sys.argv[3])
else:hacer('oh','OHiggins');hacer('la','Mapuche')
