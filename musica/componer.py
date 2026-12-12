"""Renderiza la banda sonora con Python, numpy y ffmpeg. Ejecutar desde la raíz."""
import numpy as np, subprocess, pathlib
R=32000
pi=np.pi
# tempo, bajo, acordes (intervalos desde la tónica), motivo de dos compases
songs=[
('salitre',102,41,[0,5,7,0,9,2,7,0],'MMDMmmDM',[16,19,21,24,21,19,16,14,17,21,19,17,14,12,9,12]),
('tribuna',119,38,[0,10,3,5,0,10,8,7],'mMMmmMMD',[12,12,15,19,19,17,15,12,10,14,17,22,17,15,14,10]),
('prisma',84,41,[0,4,9,7,5,4,2,7],'MmmmMmmD',[16,23,26,28,24,23,19,16,19,23,26,31,28,26,23,19]),
('disfraz',108,39,[0,5,0,7,0,5,7,0],'DDDDDDDD',[12,16,19,22,21,19,16,12,17,21,24,27,24,21,19,17]),
('nitro',138,40,[0,0,8,10,0,3,8,10],'mmMMmMMM',[12,19,24,26,27,26,24,19,15,19,22,26,24,22,19,15]),
('azotea',106,42,[0,8,3,10,0,8,3,10],'mMMMmMMM',[19,19,17,15,19,22,24,22,20,19,15,12,15,19,15,12]),
('terciopelo',93,38,[0,5,10,3,8,2,7,0],'mDMMMmDm',[15,19,22,26,24,22,19,15,17,21,24,27,26,24,21,17]),
('paseo',116,43,[0,9,2,7,4,9,2,7],'MmmDmmmD',[16,19,24,23,21,19,14,16,12,16,19,21,24,21,19,16]),
('cometa',152,38,[0,8,10,3,8,10,0,7],'mMMMMMmD',[19,19,17,15,14,15,19,24,20,19,15,12,15,19,20,24])]
def render(idx,s):
 name,bpm,key,roots,kinds,hook=s
 anime=name=="cometa"
 if anime:idx=4
 rng=np.random.default_rng(42+idx)
 tick=15/bpm
 N=round(512*tick*R)
 out=np.zeros((N,2))
 def put(pos,y,pan=0):
  a=round((pos+(.32 if idx==6 else .08 if idx in [0,3] else 0)*(pos%4==2))*tick*R)%N
  v=y[:,None]*np.sqrt([1-pan,1+pan])
  n=min(len(y),N-a)
  out[a:a+n]+=v[:n]
  if n<len(y):out[:len(y)-n]+=v[n:]
 def play(i,n,d,vol,kind,pan=0):
  t=np.arange(int(R*d*tick))/R
  x=2*pi*440*2**((n-69)/12)*t
  env=np.minimum(1,t/.008)*np.minimum(1,(t[-1]-t)/.055)
  if kind=='bass':
   y=np.tanh(1.35*np.sin(x)+.4*np.sin(x*2)+.18*np.sin(x*3)*np.exp(-15*t))*np.exp(-2*t)
  elif kind=='chord':
   y=(np.sin(x+.65*np.sin(2*x)*np.exp(-7*t))+.42*np.sin(1.004*x)+.3*np.sin(2*x))*np.exp(-(2 if idx==2 else 5)*t)
  elif anime:
   x+=.08*np.sin(35*t)*np.minimum(1,t*6)
   y=np.tanh(1.5*np.sin(x)+.42*np.sin(2*x)+.22*np.sin(3*x))*.9*np.exp(-2*t)
  elif idx in (0,2,7):
   y=(np.sin(x)+.5*np.sin(2.003*x)*np.exp(-8*t)+.42*np.sin(4.01*x)*np.exp(-24*t))*np.exp(-(4 if idx==2 else 7)*t)
  elif idx in (3,6):
   y=(np.sin(x+.9*np.sin(x)*np.exp(-10*t))+.26*np.sin(3*x))*np.exp(-4*t)
  else:
   x+=.045*np.sin(31*t)
   y=(np.sin(x)+.45*np.sin(x*1.005)+.3*np.sin(2*x)+.18*np.sin(3*x))*np.exp(-3*t)
  put(i,env*y*vol,pan)
 def drum(i,k,v):
  t=np.arange(int(.36*R))/R
  w=rng.normal(size=len(t))
  if k=='kick': y=np.sin(2*pi*(51*t+2.7*(1-np.exp(-49*t))))*np.exp(-13*t)+.1*w*np.exp(-180*t)
  if k=='snap':
   y=.35*np.sin(2*pi*182*t)*np.exp(-28*t)
   for lag in (0,.011,.022): y+=.24*w*(t>=lag)*np.exp(-27*(t-lag))
  if k=='hat':y=np.diff(w,prepend=0)*np.exp(-65*t)*.3
  if k=='rim':y=(np.sin(2*pi*790*t)+.45*np.sin(2*pi*1120*t))*np.exp(-53*t)
  put(i,y*v,.32 if k=='hat' else -.25 if k=='rim' else 0)
 for bar in range(32):
  b=16*bar
  root=key+roots[bar%8]
  kind=kinds[bar%8]
  chord=[0,3 if kind=='m' else 4,7,11 if kind=='M' else 10]
  drop=bar in (16,17,31)
  kicks=[[0,6,10],[0,4,8,12],[0,10],[0,7,10],[0,4,8,12],[0,8,11],[0,10],[0,6,8,14]][idx]
  if anime:
   kicks=[0,3,6,8,10,14]
   if not drop:
    for j in [0,2,4,6,8,10,12,14]:
     for k in (0,7):play(b+j,root+12+k,1.8,.069,'lead',.46 if k else -.46)
  for j in ([0] if drop else kicks):drum(b+j,'kick',.6 if idx!=2 else .34)
  if not drop:
   for j in ([6,12,14] if idx==5 else [4,12]):drum(b+j,'snap',.32 if idx in [2,6] else .55)
   for j in range(0,16,1 if bar%8>=6 else 2):drum(b+j,'hat',rng.uniform(.08,.14) if j%4==2 else .055)
   if idx in [0,3,5,7]:
    for j in [3,6,10,15]:drum(b+j,'rim',.095)
   if bar%8==7:
    for j in [13,14,15]:drum(b+j,'snap',.24+(j-13)*.11)
  for j in ([0,8] if drop else [[0,6,10,14],[0,3,6,10,14],[0,10],[0,6,8,14],range(2,16,4),[0,6,8,11],[0,4,8,12],[0,3,8,10,14]][idx]):
   play(b+j,root+(7 if j in [6,12] else 12 if j in [3,14] else 0),4 if idx in [2,6] else 2.2,.35,'bass')
  for j in ([0] if drop else [[2,5,10,13],[2,6,10,14],[0,10],[2,6,11],[0,6,12],[2,5,10,13],[0,6,14],[0,6,10]][idx]):
   for k,h in enumerate(chord):
    note=root+12+h
    if note>69:note-=12
    play(b+j+.045*k,note,7 if idx==2 or drop else 2.9,.082,'chord',-.55+.34*k)
  if bar in range(8,16) or bar>=20:
   for j in range(0,16,2):
    play(b+j,root+24+chord[(j//2+bar)%4],2,.042,'lead',.53)
  if bar%8 in (0,1,4,5) and bar!=16 or 24<=bar<31:
   rhythm=[[0,3,6,7,10,12,14],[0,2,4,7,10,12],[0,4,6,10,14],[0,2,6,8,10,14],[0,3,4,6,8,11,14,15],[0,3,6,10,11,14],[0,2,6,8,10,14],[0,3,4,8,10,12,15]][idx]
   for k,j in enumerate(rhythm):
    n=key+12+hook[bar%2*8+k]
    if bar%8>1 or idx==4 and bar%2:
     n=min([root+12+z+h for z in [0,12,24] for h in chord],key=lambda a:abs(a-n))
    play(b+j,n,4 if idx==2 else 2.6,.124,'lead',-.14)
    play(b+j+3,n,2.4,.026,'lead',.5)
  elif bar%8 in (2,6):
   for j,h in zip([6,9,12],chord[::-1]):play(b+j,root+24+h,3,.1,'lead',.23)
 # Reflexiones estéreo y saturación suave
 for delay,g in [(.053,.081),(.097,.058),(.171,.046),(.247,.04)]:
  out+=np.roll(out[:,::-1],int(delay*R),axis=0)*g
 out=np.tanh(out*.135/out.std())*.93
 subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(R),'-ac','2','-i','-','-b:a','112k','musica/'+name+'.mp3'],input=out.astype('<f4').tobytes(),check=True)
if __name__=='__main__':
 pathlib.Path('musica').mkdir(exist_ok=True)
 for i,s in enumerate(songs):render(i,s)
