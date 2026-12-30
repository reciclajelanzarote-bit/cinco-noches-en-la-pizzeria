# Descarga larga, chispazo corto. Uso: python chispas_sonidos.py CARPETA
import sys, subprocess, numpy as np, wave, os
R=44100; rng=np.random.default_rng(5); out=sys.argv[1]
def guarda(n,x):
    x=np.tanh(x*1.4); x=x/np.abs(x).max()*.92
    w=wave.open('/tmp/_c.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((x*32767).astype('<i2').tobytes()); w.close()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/_c.wav','-b:a','96k',os.path.join(out,n+'.mp3')],check=True)
def paso_alto(x,k=.9):
    y=np.zeros_like(x); y[1:]=np.diff(x); return y*k
def descarga(d,dens):
    t=np.arange(int(d*R))/R
    f=50*(1+.03*np.sin(t*37)); ph=np.cumsum(f)/R
    zum=sum(np.sign(np.sin(2*np.pi*ph*k+k))/k for k in (1,2,3,6,9,14))
    puerta=(np.sin(2*np.pi*ph*2)>.1).astype(float)
    ruido=paso_alto(rng.normal(size=len(t)))
    # el arco se corta y vuelve
    cor=np.interp(t,np.linspace(0,d,int(d*22)),np.clip(rng.normal(.75,.4,int(d*22)),0.05,1))
    x=(zum*.35+ruido*puerta*1.1)*cor
    for _ in range(int(d*dens)):
        i=rng.integers(0,len(t)-3000); n=rng.integers(300,2800)
        x[i:i+n]+=rng.normal(size=n)*np.exp(-np.arange(n)/(n*.16))*rng.uniform(.8,2.8)
    x[:900]+=rng.normal(size=900)*np.linspace(5,0,900)
    env=np.minimum(1,(d-t)/.18)
    return x*env
guarda('descarga',descarga(2.05,34))
c=descarga(.42,60); t=np.arange(len(c))/R
guarda('chispa',c*np.exp(-t*6))
