import numpy as np,soundfile as sf,subprocess,os,sys,json
from scipy.signal import butter,sosfiltfilt,sosfilt,stft,istft,resample_poly
from scipy.ndimage import maximum_filter1d,uniform_filter1d
SR=44100; W='/tmp/lib/snd/raw/fsd/wav/'; O='/tmp/lib/snd/work/out/'; os.makedirs(O,exist_ok=True); A='/home/user/unstable/library/web/audio/'; os.makedirs(A,exist_ok=True)
R=np.random.default_rng(7); USED={}; cur=[None]
def seg(i,a,b):
    USED.setdefault(cur[0],set()).add(str(i)); x,sr=sf.read(W+f'{i}.wav',always_2d=True); assert sr==SR; return x[int(a*SR):int(b*SR)].mean(1).copy()
def fil(x,t,f,o=2): return sosfiltfilt(butter(o,f,t,fs=SR,output='sos'),np.pad(x,2000))[2000:-2000]
lp=lambda x,f,o=2:fil(x,'low',f,o); hp=lambda x,f,o=2:fil(x,'high',f,o)
def shelf(x,f,db): l=lp(x,f,1); return l+(x-l)*10**(db/20)          # tilt above f
def fade(x,a,b):
    x=x.copy(); n=max(2,int(a*SR)); m=max(2,int(b*SR)); x[:n]*=.5-.5*np.cos(np.linspace(0,np.pi,n)); x[-m:]*=.5+.5*np.cos(np.linspace(0,np.pi,m)); return x
def env(x,pts): t=np.arange(len(x))/len(x); return x*np.interp(t,[p[0] for p in pts],[p[1] for p in pts])
def tame(x,k=2.2,win=.12):                                            # hold crackles down to k times their surroundings
    a=np.abs(x); f=maximum_filter1d(a,int(.004*SR)); s=np.sqrt(uniform_filter1d(x*x,int(win*SR)))*2+1e-6; g=np.minimum(1,k*s/f.clip(1e-9)); return x*uniform_filter1d(g,int(.004*SR))
def dn(x,noise,k=1.6,floor=.05):                                      # gentle spectral subtraction with a noise sample
    n=1024; _,_,N=stft(noise,SR,nperseg=n); m=np.sqrt((np.abs(N)**2).mean(1))[:,None]; _,_,X=stft(x,SR,nperseg=n); g=np.clip(1-k*m/np.abs(X).clip(1e-9),floor,1); g=uniform_filter1d(uniform_filter1d(g,3,axis=1),3,axis=0); return istft(X*g,SR,nperseg=n)[1][:len(x)]
def pk(x,db=-6): return x*(10**(db/20)/np.abs(x).max())
def mix(L,*p):
    y=np.zeros(int(L*SR)); 
    for x,t,g in p: i=int(t*SR); n=min(len(x),len(y)-i); y[i:i+n]+=pk(x,0)[:n]*g
    return y
def noise(L): return R.standard_normal(int(L*SR))
knock=[(104002,.27,.48),(104002,.49,.70),(104002,.73,1.0),(103998,.09,.35),(103998,.42,.7),(103998,.76,1.05),(103998,1.09,1.38),(103998,1.41,1.75)]
def thud(j,f,a=.004,L=.2): x=seg(*knock[j]); return fade(hp(lp(x,f,2),55),a,.12)[:int(L*SR)]
out={}
def put(n,x,sr=32000,br=48,peak=-6):
    x=pk(x,peak); out[n]=x; sf.write(O+n+'.wav',x,SR); subprocess.run(['ffmpeg','-v','error','-y','-i',O+n+'.wav','-ac','1','-ar',str(sr),'-c:a','libmp3lame','-b:a',f'{br}k','-map_metadata','-1','-id3v2_version','0',A+n+'.mp3'],check=True)
def S(n): cur[0]=n
nz=lambda: seg(413028,.02,.28)
# ---- books
S('bookSlideOut')
fr=[(413027,.45,1.5),(413028,.75,1.8),(413026,1.45,2.45)]; lea=[(127555,1.25,1.5),(14186,3.72,4.1),(127555,1.0,1.2)]
def rub(q,L): x=seg(*q); x=dn(x,nz()) if q[0] in(413027,413028,413026) else x; return x[:int(L*SR)]
for j in range(3):
    L=[.82,.9,.74][j]; f=env(tame(shelf(hp(rub(fr[j],L),110),1600,-3)),[(0,0),(.12,.55),(.35,1),(.62,.62),(.86,.18),(1,0)]); l=env(tame(lp(hp(rub(lea[j],.5),320),3800)),[(0,0),(.3,1),(1,0)])
    put(f'bookSlideOut{j+1}',fade(lp(mix(L+.12,(f,0,1),(l,.03,.32),(thud(j,420),L*.80,.20)),6500),.03,.14))
S('bookSlideIn')
fr=[(413028,1.7,2.65),(413027,1.45,2.4),(413026,1.5,2.4)]
for j in range(3):
    L=[.62,.7,.56][j]; f=env(tame(shelf(hp(rub(fr[j],L),110),1600,-3)),[(0,0),(.25,.4),(.7,1),(.93,.5),(1,.1)])
    put(f'bookSlideIn{j+1}',fade(lp(mix(L+.26,(f,0,.75),(thud(j,520),L-.05,.55)),6000),.03,.12))
S('bookPutDown')
for j in range(3):
    p=fade(tame(lp(seg(211246,.3+j*.2,.5+j*.2),3000)),.01,.16); put(f'bookPutDown{j+1}',fade(mix(.42,(thud(j,[650,560,600][j],.006,.28),.01,1),(lp(thud(3+j,900,.004),900),[.055,.07,.05][j],.3),(p,.03,.10)),.004,.15))
S('bookOpen')
for j in range(2):
    l=fade(tame(lp(hp(seg(14186,[2.02,2.8][j],[2.35,3.08][j]),260),2600)),.05,.14); r=fade(tame(lp(seg(382654,[3.75,6.65][j],[4.3,7.35][j]),6500),1.3),.12,.3)
    put(f'bookOpen{j+1}',fade(mix(.85,(thud(j,380),.02,.35),(l,.04,.55),(r,.16,.5)),.01,.2))
S('bookClose')
for j in range(3):
    r=env(tame(lp(seg(211246,[.35,.62,1.2][j],[.63,.95,1.6][j]),4500)),[(0,0),(.7,1),(1,0)]); put(f'bookClose{j+1}',fade(mix(.62,(r,0,.4),(thud([2,0,1][j],480,.008,.28),len(r)/SR-.05,1),(fade(lp(noise(.16),900),.02,.13),len(r)/SR-.05,.22)),.03,.2))
S('pageTurn')
P=[(211246,.3,1.05),(382654,6.7,7.5),(382654,8.75,9.6),(382654,2.05,2.85),(332112,.12,.95),(211246,1.15,1.62)]
for j,q in enumerate(P):
    x=tame(tame(hp(seg(*q),170),1.25,.09),1.3,.05); L=len(x)/SR; x=shelf(lp(x,8000),2600,-3); put(f'pageTurn{j+1}',fade(env(x,[(0,.25),(.25,.8),(.6,1),(.85,.5),(1,0)]),.07,.22),br=56)
S('pageSettle')
for j,q in enumerate([(382654,14.05,14.5),(211246,.78,1.12),(382654,17.0,17.38)]): put(f'pageSettle{j+1}',fade(tame(lp(hp(seg(*q),140),3400),1.2,.06),.06,.24))
S('bookTouch')
for j,q in enumerate([(14186,4.0,4.2),(14186,3.75,3.98),(211246,.4,.6),(14186,2.1,2.3)]): put(f'bookTouch{j+1}',fade(tame(lp(hp(seg(*q),300),2400),1.2,.05),.05,.12)[:int(.24*SR)])
# ---- lamp: a small brass switch; two tiny contacts of a real catch, with a little body from the wooden table
S('lampOn')
def tick(L=.05,f=(1450,2350,3700),a=(1,.6,.28),d=.007): t=np.arange(int(L*SR))/SR; return sum(k*np.sin(2*np.pi*q*t+R.uniform(0,6))*np.exp(-t/(d*1450/q)) for q,k in zip(f,a))*np.minimum(1,t/.0008)
def click(q): x=seg(*q); i=np.argmax(np.abs(x)); return fade(lp(x[max(0,i-60):i+int(.05*SR)],5200),.0012,.035)
CL=[(413028,.25,.4),(413026,3.5,3.62)]
for j in range(2):                                                    # a real button: the faint give, then the catch; the metal only as a trace
    x=seg(340084,.50,.76); x=x[int([.082,.09][j]*SR):]; x=np.concatenate([fade(seg(340084,.527,.545),.004,.008),x]); i=np.argmax(np.abs(x)); y=lp(hp(x,240),[4600,3900][j],2); g=np.full(len(y),1.); g[:i-120]=2.2; t0=i/SR
    put(f'lampOn{j+1}',fade(mix(.24,(y*uniform_filter1d(g,200),0,1),(tick(f=(1180,1960,3150),d=.006),t0,.10),(thud(4+j,650,.002,.12),t0,.42)),.004,.09),44100,64)
for j in range(2): put(f'lampOff{j+1}',fade(mix(.2,(fade(lp(hp(seg(414763,.146,.26),240),[3400,2900][j],2),.004,.06),0,1),(fade(lp(hp(seg(340084,.605,.70),300),3000),.003,.05),.036+.007*j,.3),(thud(6-j,560,.002,.12),.008,.5)),.003,.09),44100,64)
# ---- door
S('doorSlide')
for j,q in enumerate([(378866,.62,2.38),(378866,3.75,5.7)]): x=tame(hp(seg(*q),70),1.6); put(f'doorSlide{j+1}',lp(shelf(fade(env(x,[(0,.4),(.2,.9),(.55,1),(.85,.6),(1,.15)]),.22,.45),2500,-3),7500),br=56)
S('doorClose')
for j,q in enumerate([(376407,6.98,7.45),(376407,1.32,1.75)]):
    x=seg(*q); x=lp(x,850,2); x=tame(x,1.3,.05); s=fade(lp(hp(seg(378866,1.9,2.2),200),1500),.08,.2); put(f'doorClose{j+1}',fade(mix(.55,(s,0,.22),(fade(x,.02,.2),.10,1),(thud(j,300,.012),.13,.5)),.03,.22))
S('ladderRoll')
x=seg(325585,.12,2.3)
for j in range(2): y=x[j*int(.5*SR):j*int(.5*SR)+int(1.5*SR)]; y=tame(hp(y,75),1.5); y=y/2+hp(y,300)*.9; put(f'ladderRoll{j+1}',lp(fade(y,.25,.4),3800))
S('cup')
c=lp(seg(60470,.0,.5),6000); sa=seg(418523,2.17,2.36); sb=seg(418523,2.36,2.62)
for j,(s,g) in enumerate([(sa,.5),(sb,.45),(sa,.3)]): put(f'cup{j+1}',fade(mix(.55,(fade(lp(s,1700),.004,.1),.012,g),(fade(c,.0015,.25),[.012,.012,.045][j],.5),(thud(j+3,600,.004),.01,.55)),.002,.2),br=56)
S('chairLeather')
for j,(a,b) in enumerate([((127555,4.2,4.52),(127555,3.55,3.95)),((127555,2.55,2.95),(127555,3.28,3.52))]):
    f=lambda q:fade(tame(lp(hp(seg(*q),150),1900),1.3),.08,.16); air=env(lp(hp(noise(1.1),90),420),[(0,0),(.25,1),(.6,.4),(1,0)]); put(f'chairLeather{j+1}',fade(mix(1.15,(air,0,.5),(f(a),.12,.7),(f(b),.5+.08*j,.42)),.05,.3))
S('curtain')
for j,(a,b) in enumerate([(1.4,2.45),(1.55,2.4)]):
    c=[fade(tame(hp(seg(14186,*q),260),1.2,.06),.12,.16) for q in [(1.98,2.42),(2.72,3.12),(3.66,4.2)]]; x=dn(seg(413026,a,b),nz(),1.2,.1); c=c if j==0 else c[::-1]
    put(f'curtain{j+1}',fade(lp(mix(1.25,(fade(hp(tame(x,1.3),300),.3,.5),.05,.4),(c[0],.08,.6),(c[1],.36,1),(c[2],.62,.6)),5200),.1,.4))
S('footstep')
for j,(a,b) in enumerate([(.10,.34),(.52,.78),(1.36,1.62),(1.85,2.1),(2.93,3.2)]):
    x=seg(388518,a,b); i=np.argmax(np.abs(x)); x=x[max(0,i-int(.02*SR)):]; put(f'footstep{j+1}',fade(tame(lp(hp(x,60),1300),1.8,.05),.012,.1)[:int(.24*SR)])
S('uiSoft')
for j in range(3): put(f'uiSoft{j+1}',fade(lp(thud(j,480,.005,.09),700),.005,.06))
# ---- birds: only the fluted part of each phrase is near; the twitter at the end sinks into the distance, as it does far away
S('bird')
B=[(189539,0,1.02),(189540,0,1.0),(189546,0,1.62),(189553,0,1.36),(189531,0,1.62),(189532,0,1.12),(189534,0,.86),(189548,0,.92),(189544,0,1.32),(189542,0,2.05),(189551,0,1.5),(189550,0,1.38),(189529,0,1.0),(189536,0,1.08)]
def outdoors(x):                                                      # a little of the garden: sparse reflections from trees and walls
    y=np.zeros(len(x)+int(.55*SR)); y[:len(x)]=x
    for k in range(26): d=int(R.uniform(.03,.5)*SR); g=.16*np.exp(-d/SR/.16)*R.choice([-1,1]); y[d:d+len(x)]+=g*lp(x,3200,1)
    return y
for j,(i,a,b) in enumerate(B):
    x=seg(i,a,b); x=lp(hp(x,1100,3),5200,2); x=fade(x,.02,.06); s=np.sqrt(uniform_filter1d(x*x,int(.1*SR)))+1e-4; x=x*np.minimum(1,(np.percentile(s,75)/s))**.5; put(f'bird{j+1:02d}',fade(outdoors(x),.01,.2),24000,40)
# ---- beds
def even(x,win=2.5): s=np.sqrt(uniform_filter1d(x*x,int(win*SR),mode='reflect')); return x*(s.mean()/s)
def bed(n,x,sr=32000,br=56): put('bed_'+n,fade(x,.03,.03),sr,br,peak=-7)
S('bed_light')
x=even(seg(333509,8.2,24.6)); x=hp(x,170); x=tame(tame(x,1.8,.5),1.55,.3); bed('light',shelf(lp(x,8500),3000,-2),32000,64)
S('drop')
q=hp(seg(333509,8.2,24.6),500); e=maximum_filter1d(np.abs(q),int(.12*SR)); c=np.array([i for i in np.nonzero((np.abs(q)==e))[0] if 3000<i<len(q)-6000]); c=c[np.argsort(-np.abs(q[c]))][:8]
for j,i in enumerate(sorted(c)): put(f'drop{j+1}',fade(lp(q[i-160:i+2600],5200),.0025,.04),32000,48)
S('bed_steady')
x=even(seg(323427,.1,11.3)); x=tame(hp(x,140),1.8,.2); y=even(seg(243774,3,14.2)); y=tame(hp(y,170),1.8,.2); n=min(len(x),len(y)); bed('steady',lp(shelf(x[:n]/x.std()+.55*y[:n]/y.std(),1500,-5),8500),32000,64)
S('bed_crickets')
x=seg(210585,.2,14.2); bed('crickets',tame(sosfiltfilt(butter(3,[2900,4100],'band',fs=SR,output='sos'),x),1.6),24000,32)
S('bed_leaves')
a,b=seg(405140,.3,7.3),seg(405140,9.95,19.2); n=int(1.4*SR); u=np.linspace(0,np.pi/2,n); x=even(np.concatenate([a[:-n],a[-n:]*np.cos(u)+b[:n]*np.sin(u),b[n:]])); x=tame(tame(hp(x,300,3),1.3,.3),1.1,.1)
bed('leaves',shelf(lp(x,6500),2500,-2),32000,48)
json.dump({k:sorted(v) for k,v in USED.items() if k},open('/tmp/lib/snd/work/used.json','w'),indent=0)
fs=sorted(f for f in os.listdir(A) if f[:-4] in out); 
for f in os.listdir(A):
    if f[:-4] not in out: os.remove(A+f)
import base64
sz=sum(os.path.getsize(A+f) for f in fs)
with open('/home/user/unstable/library/web/audio.js','w') as h:
    h.write('// made by the sound helper from web/audio/*.mp3; sources and licences in library/CREDITS.md\nexport const AUDIO = {\n'+''.join(f"  {f[:-4]}: 'data:audio/mpeg;base64,{base64.b64encode(open(A+f,'rb').read()).decode()}',\n" for f in fs)+'};\n')
print(len(fs),'files',sz,'bytes; beds',sum(os.path.getsize(A+f) for f in fs if f.startswith('bed')),'birds',sum(os.path.getsize(A+f) for f in fs if f.startswith('bird')))
