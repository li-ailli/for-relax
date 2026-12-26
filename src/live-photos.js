import * as T from 'three';

export function makeFilm(source){
  const video=document.createElement('video');
  video.muted=true;video.defaultMuted=true;video.playsInline=true;video.loop=true;video.preload='metadata';
  video.setAttribute('aria-hidden','true');video.disablePictureInPicture=true;
  const resume=source.live.playhead||0;
  if(resume>0)video.addEventListener('loadedmetadata',()=>{if(Number.isFinite(video.duration))video.currentTime=resume%video.duration},{once:true});
  video.src=source.live.url;
  return video;
}
export function playFilm(video){
  if(video.paused)video.play().catch(()=>{});
}
function paintFrame(state){
  const {video,source,ctx}=state;
  if(video.readyState<2||!video.videoWidth||state.time===video.currentTime)return;
  const [x,y,w,h]=source.live.rect;
  const scale=Math.max(w/video.videoWidth,h/video.videoHeight);
  const sw=w/scale,sh=h/scale;
  ctx.drawImage(video,(video.videoWidth-sw)/2,(video.videoHeight-sh)/2,sw,sh,x,y,w,h);
  state.time=video.currentTime;source.live.playhead=state.time;source.map.needsUpdate=true;
}
export class PageFilms{
  constructor(){
    this.states=new Map();this.host=document.createElement('div');
    this.host.className='film-reels';this.host.setAttribute('aria-hidden','true');document.body.append(this.host);
  }
  sync(active){
    for(const [source,state] of this.states){
      if(!active.has(source)&&state.running){state.running=false;state.video.pause()}
    }
    for(const source of active){
      if(!source.live?.url)continue;
      let state=this.states.get(source);
      if(!state){
        const video=makeFilm(source);
        const surface=document.createElement('canvas');surface.width=source.cut.width;surface.height=source.cut.height;
        const ctx=surface.getContext('2d');ctx.drawImage(source.cut,0,0);
        source.map.image=surface;source.map.generateMipmaps=false;source.map.minFilter=T.LinearFilter;source.map.needsUpdate=true;
        state={video,source,ctx,time:-1,running:false};this.states.set(source,state);this.host.append(video);
      }
      if(!state.running){
        state.running=true;
        const resume=source.live.playhead||0;
        if(state.video.readyState>=1&&Number.isFinite(state.video.duration)&&Math.abs(state.video.currentTime-resume)>.18)state.video.currentTime=resume%state.video.duration;
        playFilm(state.video);
      }
      paintFrame(state);
    }
  }
  retry(){for(const s of this.states.values())if(s.running)playFilm(s.video)}
}

