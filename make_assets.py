import cv2, numpy as np, subprocess, os
from PIL import Image
SRC='/mnt/user-data/uploads/Cinematic_Red-Lit_Creative_Workspace.png'
OUT='public'
im=cv2.imread(SRC); h,w=im.shape[:2]
# --- optimized photo
Image.open(SRC).convert('RGB').save(f'{OUT}/media/portrait.webp',quality=86,method=6)
Image.open(SRC).convert('RGB').resize((700,int(700*h/w))).save(f'{OUT}/media/portrait-sm.webp',quality=82,method=6)
Image.open(SRC).convert('RGB').resize((1200,630),Image.LANCZOS).crop((0,0,1200,630)).save(f'{OUT}/og.jpg',quality=85)
# --- 2.5D depth estimate: GrabCut subject + chair, form-shaped with distance transform
mask=np.full((h,w),cv2.GC_PR_BGD,np.uint8)
mask[int(h*.22):int(h*.98), int(w*.17):int(w*.72)]=cv2.GC_PR_FGD
mask[int(h*.30):int(h*.88), int(w*.33):int(w*.62)]=cv2.GC_FGD
mask[:int(h*.15),:]=cv2.GC_BGD
bg=np.zeros((1,65)); fg=np.zeros((1,65))
small=cv2.resize(im,(w//2,h//2)); ms=cv2.resize(mask,(w//2,h//2),interpolation=cv2.INTER_NEAREST)
cv2.grabCut(small,ms,None,bg,fg,6,cv2.GC_INIT_WITH_MASK)
subj=((ms==cv2.GC_FGD)|(ms==cv2.GC_PR_FGD)).astype(np.uint8)
subj=cv2.morphologyEx(subj,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8))
subj=cv2.resize(subj,(w,h),interpolation=cv2.INTER_LINEAR).astype(np.float32)
subj=cv2.GaussianBlur(subj,(0,0),6)
dt=cv2.distanceTransform((subj>.5).astype(np.uint8),cv2.DIST_L2,5); dt=np.clip(dt/ (dt.max()*.55),0,1)**.6
yy=np.linspace(0,1,h,dtype=np.float32)[:,None]*np.ones((1,w),np.float32)
xx=np.ones((h,1),np.float32)*np.linspace(0,1,w,dtype=np.float32)[None,:]
depth=0.08+0.22*yy                      # wall far, desk near
depth+=subj*(0.30+0.32*dt)              # subject volume
# nearest props: desk-level objects (bottom band) pop forward
depth+=np.clip((yy-.80)/.2,0,1)*0.22
depth=cv2.GaussianBlur(depth,(0,0),5)
depth=(depth-depth.min())/(depth.max()-depth.min())
cv2.imwrite(f'{OUT}/media/depth.png',(depth*255).astype(np.uint8))
Image.open(f'{OUT}/media/depth.png').convert('L').save(f'{OUT}/media/depth.webp',quality=90)
os.remove(f'{OUT}/media/depth.png')
cv2.imwrite('/tmp/claude-0/-home-claude/ac6b719b-a6ef-5b1b-9fcf-f2cb895138c6/scratchpad/depth_preview.png',(depth*255).astype(np.uint8))

# --- seamless looping videos (all motion is periodic over loop length)
W,H,FPS,N=960,540,24,192
def encode(name,frames):
    p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(FPS),'-i','-',
        '-c:v','libx264','-crf','31','-preset','veryfast','-pix_fmt','yuv420p','-movflags','+faststart','-an',f'{OUT}/media/{name}.mp4'],stdin=subprocess.PIPE)
    first=None
    for i,f in enumerate(frames):
        if i==N//2: cv2.imwrite(f'{OUT}/media/{name}-poster.jpg',f,[cv2.IMWRITE_JPEG_QUALITY,70])
        p.stdin.write(f.tobytes())
    p.stdin.close(); p.wait()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'{OUT}/media/{name}.mp4','-c:v','libvpx-vp9','-b:v','0','-crf','40','-an',f'{OUT}/media/{name}.webm'])
rng=np.random.default_rng(7)
def particles():
    n=140
    x0=rng.random(n)*W; y0=rng.random(n)*H; r=rng.uniform(.6,2.6,n); sp=rng.integers(1,4,n); ph=rng.random(n)*6.283; red=rng.random(n)<.22
    yy_,xx_=np.mgrid[0:H,0:W].astype(np.float32)
    for i in range(N):
        t=i/N; a=t*6.283
        f=np.full((H,W,3),8,np.uint8)
        cx=W*(.72+.06*np.sin(a)); cy=H*(.62+.05*np.cos(a))
        g=np.exp(-(((xx_-cx)/(W*.38))**2+((yy_-cy)/(H*.55))**2))*(0.75+0.25*np.sin(a*2))
        f[...,2]=np.clip(8+g*70,0,255).astype(np.uint8); f[...,1]=np.clip(8+g*4,0,255).astype(np.uint8); f[...,0]=np.clip(8+g*10,0,255).astype(np.uint8)
        L=np.zeros((H,W,3),np.float32)
        for k in range(n):
            x=(x0[k]+sp[k]*W*t*1+ 18*np.sin(a*sp[k]+ph[k]))%W
            y=(y0[k]-sp[k]*H*t)%H
            tw=.5+.5*np.sin(a*2*sp[k]+ph[k])
            col=(40,40,230) if red[k] else (200,200,200)
            cv2.circle(L,(int(x),int(y)),int(np.ceil(r[k])),tuple(c*tw*(.55 if red[k] else .3) for c in col),-1,cv2.LINE_AA)
        L=cv2.GaussianBlur(L,(0,0),1.2)
        yield np.clip(f.astype(np.float32)+L,0,255).astype(np.uint8)
def industrial():
    yy_,xx_=np.mgrid[0:H,0:W].astype(np.float32)
    for i in range(N):
        t=i/N; a=t*6.283
        f=np.full((H,W,3),9,np.float32)
        # architectural vertical ribs with perspective-ish spacing
        for k in range(-2,22):
            x=(k*W/18.0+ (t*W/18.0))%(W+W/18)-W/36
            s=abs(x-W/2)/(W/2)
            wd=2+10*s
            f[:,max(0,int(x-wd)):max(0,int(x+wd)),:]+=np.array([10,10,12])*(0.6+s)
        # horizontal ceiling beams
        for k in range(6):
            y=H*(.1+.14*k)
            f[int(y):int(y)+2,:,:]+=np.array([14,14,16])
        # sweeping red light bar (periodic)
        bx=(t*W*1.0)%W
        g=np.exp(-((xx_-bx)/(W*.05))**2)
        f[...,2]+=g*90; f[...,1]+=g*6; f[...,0]+=g*10
        g2=np.exp(-((xx_-((bx+W/2)%W))/(W*.03))**2)*.5
        f[...,2]+=g2*60
        # floor glow
        gf=np.exp(-((yy_-H*.95)/(H*.12))**2)*(.6+.4*np.sin(a))
        f[...,2]+=gf*40
        # vignette
        v=1-.55*(((xx_-W/2)/(W/2))**2+((yy_-H/2)/(H/2))**2)/2
        f*=np.clip(v,0,1)[...,None]
        yield np.clip(f,0,255).astype(np.uint8)
encode('atmosphere',particles())
encode('industrial',industrial())
print('done')
