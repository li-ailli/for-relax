"""Render the nine silent, seamless Christmas picture loops from the local art plates."""
from pathlib import Path
import math
import sys
import cv2 as cv
import numpy as np
from PIL import Image

ART = Path(__file__).resolve().parents[1] / 'assets' / 'christmas'
OUT = ART / 'motion'
OUT.mkdir(exist_ok=True)
N, FPS, FRAMES = 480, 20, 120
Y, X = np.mgrid[:N, :N].astype(np.float32) / N
TAU = math.tau


def plates(name, cols, rows):
    sheet = Image.open(ART / (name + '.webp')).convert('RGB')
    w, h = sheet.size
    tiles = []
    for row in range(rows):
        for col in range(cols):
            tile = sheet.crop((w*col//cols+2, h*row//rows+2, w*(col+1)//cols-2, h*(row+1)//rows-2))
            tiles.append(np.array(tile.resize((N, N), Image.Resampling.LANCZOS)))
    return tiles


def brush(x, y, rx, ry):
    return np.exp(-2*((X-x)/rx)**2-2*((Y-y)/ry)**2)


def lamp(frame, x, y, radius, color, strength, star=False):
    rr = max(3, int(radius*N))
    cx, cy = int(N*x), int(N*y)
    x1, x2 = max(0, cx-rr), min(N, cx+rr+1)
    y1, y2 = max(0, cy-rr), min(N, cy+rr+1)
    if x2 <= x1 or y2 <= y1:
        return
    sy, sx = np.mgrid[y1:y2, x1:x2].astype(np.float32)
    sx = (sx-cx)/rr
    sy = (sy-cy)/rr
    mag = sx*sx + sy*sy
    a = np.exp(-5*mag)*.60+np.exp(-65*mag)*.50
    if star:
        a += np.exp(-23*np.abs(sx)-3.8*np.abs(sy))*.72 + np.exp(-23*np.abs(sy)-3.8*np.abs(sx))*.72
    frame[y1:y2, x1:x2] += (a*strength)[:, :, None]*color


def locomotive():
    im=Image.open(ART/'winter-locomotive.webp').convert('RGBA')
    bounds=im.getchannel('A').point(lambda a: 255 if a>15 else 0).getbbox()
    im=im.crop(bounds)
    im.thumbnail((226,75),Image.Resampling.LANCZOS)
    # The near rail rises to the right by five degrees in the photographed window.
    im=im.rotate(5.1,Image.Resampling.BICUBIC,expand=True)
    return np.array(im).astype(np.float32)


train = locomotive()


def overlay(frame, sprite, x, y):
    h,w=sprite.shape[:2]
    x1,y1,x2,y2=max(0,x),max(0,y),min(N,x+w),min(N,y+h)
    if x2<=x1 or y2<=y1: return
    part=sprite[y1-y:y2-y,x1-x:x2-x]
    a=part[:,:,3:]/255
    frame[y1:y2,x1:x2]=frame[y1:y2,x1:x2]*(1-a)+part[:,:,:3]*a


def snow(frame,t,dots,density=1):
    layer=frame.copy()
    for x,y,fall,r in dots[:density]:
        xx=int(((x+.047*math.sin(TAU*(t+x))+.031*math.sin(TAU*(t*fall+y)))%1)*N)
        yy=int(((y+fall*t)%1)*N)
        cv.circle(layer,(xx,yy),int(r),(224,235,242),-1,cv.LINE_AA)
    cv.addWeighted(layer,.50,frame,.50,0,frame)


def film(key, base, seed):
    rng=np.random.default_rng(seed)
    dots=[(rng.random(),rng.random(),int(rng.integers(1,3)),rng.choice([1,1,2,3])) for _ in range(140)]
    fire=[(.349,.171),(.515,.303)]
    tree=[(.54,.093),(.51,.267),(.45,.334),(.58,.31),(.62,.42),(.38,.47),(.52,.51),(.68,.57),(.43,.64),(.57,.70),(.74,.67)]
    zones={
        'frost':brush(.12,.5,.4,1), 'market':brush(.72,.54,.6,.7),
        'ribbon':brush(.49,.72,.47,.50), 'supper':brush(.35,.17,.16,.23)+brush(.52,.30,.14,.21),
        'morning':brush(.53,.71,.77,.43), 'tree':brush(.50,.56,.57,.82),
        'glass':brush(.27,.5,.39,.23), 'railway':brush(.39,.14,.90,.55),
        'post':brush(.63,.15,.38,.30)}
    zone=zones[key]
    writer=cv.VideoWriter(str(OUT/(key+'.webm')),cv.VideoWriter_fourcc(*'VP80'),FPS,(N,N))
    if not writer.isOpened(): raise RuntimeError('VP8 WebM encoder unavailable')
    gold=np.array([198,133,56],np.float32)
    for k in range(FRAMES):
        t=(k/FRAMES+(.36 if key=='railway' else 0))%1
        a=TAU*t
        sway=np.sin(a+Y*4)
        amp={'ribbon':.029,'frost':.023,'glass':.016,'market':.018,'morning':.026}.get(key,.009)
        xx=(X+amp*zone*sway)*N
        yy=(Y+amp*.53*zone*np.cos(a+X*5))*N
        frame=cv.remap(base,xx.astype('f'),yy.astype('f'),cv.INTER_LINEAR,borderMode=cv.BORDER_REFLECT_101).astype(np.float32)
        if key in ('market','railway','post'):
            snow(frame,t,dots,90 if key=='post' else 65)
        if key=='frost':
            for i,(x,y,_,r) in enumerate(dots[:75]):
                if x>.40 and .40<y<.79:
                    lamp(frame,x,y,.012+r*.005,np.array([117,165,208]), max(0,math.sin(2*a+i*2.1))**4, i%3==0)
            for i in range(4):
                q=(t+i*.27)%1
                cx=.44+i*.123
                cv.ellipse(frame,(int(cx*N),int((.40+q*.35)*N)),(2,4),10,0,360,(164,178,184),1,cv.LINE_AA)
        elif key in ('supper','market','tree','morning'):
            points=fire if key=='supper' else tree if key=='tree' else [(.36,.32),(.43,.28),(.72,.21),(.89,.19)] if key=='market' else [(.10,.1),(.17,.11),(.074,.17),(.16,.22),(.02,.12)]
            for i,(x,y) in enumerate(points):
                v=.46+.54*(.5+.5*math.sin(2*a+i*1.8))**2
                col=gold if key!='tree' or i%3==0 else np.array([184,79,102]) if i%3==1 else np.array([73,154,126])
                lamp(frame,x,y,.077 if key=='supper' else .087,col,v,True)
                if key=='supper':
                    tipx=int(x*N+3*math.sin(a*3+i))
                    tipy=int(y*N-8-2*math.cos(a*2+i))
                    cv.ellipse(frame,(tipx,tipy),(3,7+int(2*math.sin(a*2))),-11*math.sin(a),0,360,(255,227,164),-1,cv.LINE_AA)
        elif key=='ribbon':
            band=np.exp(-((X-(.40+.24*np.sin(a)+.30*(Y-.60)))/.026)**2)*zone
            frame+=band[:,:,None]*np.array([30,12,14])
        elif key=='glass':
            mask=np.maximum(0,1-((X-.55)/.229)**2-((Y-.478)/.31)**2)
            band=np.exp(-((X-(.55+.19*np.sin(a)+.12*(Y-.48)))/.038)**2)*np.sqrt(mask)
            frame+=band[:,:,None]*np.array([111,66,63])
            lamp(frame,.55+.17*math.sin(a),.43+.067*math.cos(a),.088,gold,.68,True)
        elif key=='railway':
            pos=int(-train.shape[1]-22+t*(N+train.shape[1]+50))
            height,width=train.shape[:2]
            by=int((.797-.091*pos/N)*N)-height+1
            for i in range(8):
                q=(t*3+i/8)%1
                cx=(pos+.913*width-54*q)/N
                cy=(by+.02*height-37*q)/N
                lamp(frame,cx,cy,.012+.034*q,np.array([111,120,117]),(1-q)*.34)
            overlay(frame,train,pos,by)
            lamp(frame,(pos+.956*width)/N,(by+.31*height)/N,.042,gold,.77)
        elif key=='post':
            lamp(frame,.745,.25,.08,gold,.46+.16*math.cos(a),True)
            q=(t-.06)%1
            if q<.68:
                u=q/.68
                px=int((.94-.72*u)*N);py=int((.31-.19*math.sin(math.pi*u)+.067*u)*N)
                ww=max(4,int(17*(1-.80*u**5))); hh=max(2,int(ww*(.32+.27*abs(math.sin(2*a)))))
                rot=.42*math.sin(2*a)-.12
                pts=np.array([[px+xx*math.cos(rot)-yy*math.sin(rot),py+xx*math.sin(rot)+yy*math.cos(rot)] for xx,yy in [(-ww,-hh),(ww,-hh),(ww,hh),(-ww,hh)]],np.int32)
                cv.fillConvexPoly(frame,pts,(240,219,174),cv.LINE_AA);cv.polylines(frame,[pts],True,(111,75,55),1,cv.LINE_AA)
                cv.polylines(frame,[np.array([pts[0],[px,py+1],pts[1]],np.int32)],False,(154,98,64),1,cv.LINE_AA)
        writer.write(cv.cvtColor(np.clip(frame,0,255).astype('uint8'),cv.COLOR_RGB2BGR))
    writer.release()
    if key=='railway':
        capture=cv.VideoCapture(str(OUT/'railway.webm'))
        capture.set(cv.CAP_PROP_POS_FRAMES,23)
        ok,still=capture.read();capture.release()
        if ok: Image.fromarray(cv.cvtColor(still,cv.COLOR_BGR2RGB)).save(ART/'railway-print.webp',quality=89)
    print(key, (OUT/(key+'.webm')).stat().st_size,flush=True)


if __name__=='__main__':
    original=plates('keepsakes-photos',3,2)
    extra=plates('december-scenes',2,2)
    for index,(slug,plate) in enumerate(zip(['frost','market','ribbon','supper','morning','tree','glass','railway','post'],[*original[:4],extra[3],original[5],*extra[:3]])):
        if len(sys.argv)==1 or slug in sys.argv[1:]:
            film(slug,plate,1298+index)

