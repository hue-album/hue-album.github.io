(()=>{
  'use strict';
  // Factories only construct hidden objects. Never tick or hide the playing scene.
  const factories=window.__hueFXFactories=Object.create(null);
  // Keep the expensive aquarium resident. For other tracks recycle only
  // private shader programs. Meshes, animation state and textures stay intact.
  const slots=new Map();
  let previous='',current='',sweep;
  document.addEventListener('hue:trackchange',e=>{
    const n=e.detail&&e.detail.num;
    if(!n||n===current)return;
    previous=current;current=n;
    clearTimeout(sweep);
    sweep=setTimeout(()=>{
      const next=window.__hueAudioPreloadState&&window.__hueAudioPreloadState.nextFX;
      for(const [id,slot] of slots){
        if(id===current||id===previous||id===next||id==='04')continue;
        let released=false;
        for(const m of slot.materials){
          const props=slot.renderer.properties.get(m);
          if(!props.programs||!props.programs.size)continue;
          if(Array.from(props.programs.values()).some(p=>p.usedTimes>1))continue;
          m.dispose();
          m.needsUpdate=true;
          released=true;
        }
        if(released){
          slot.cold=true;
          document.dispatchEvent(new CustomEvent('hue:fxcold',{detail:id}));
        }
      }
    },12000);
  });
  window.__prepareHueFX=function(track,T,scene,camera,renderer,mobile){
    if(!factories[track])return false;
    const start=scene.children.length;
    let slot=slots.get(track);
    if(!slot||slot.renderer!==renderer){
      slot={renderer,materials:new Set(),roots:[],cold:false};
      slots.set(track,slot);
    }
    slot.cold=false;
    function warn(e){console.warn('Backdrop preparation',track,e);}
    const fromTrain=track==='07' && window.__hueCurrentTrack &&
      window.__hueCurrentTrack.num==='06' && !window.__hueLite;
    const work=[];
    let pumping=false;
    function send(world,view,meshes,target){
      const prior=renderer.getRenderTarget();
      try{
        if(target)renderer.setRenderTarget(target);
        renderer.compile(world,view,meshes);
      }finally{if(target)renderer.setRenderTarget(prior);}
    }
    function pump(){
      pumping=false;
      const gl=renderer.getContext(),now=window.__hueCurrentTrack;
      if(slot.cold||gl.isContextLost()||!now||!['06','07'].includes(now.num)||document.hidden||
         (window.__hueScreensaver&&window.__hueScreensaver.isFxOff())){
        work.length=0;
        return;
      }
      // If the listener skips just as preloading begins, submit the
      // remaining work inside the existing crossfade rather than abandon it.
      if(now.num==='07'){
        try{
          for(const a of work)send(a.world,a.view,[a.mesh],a.target);
          if(work.length)gl.flush();
        }catch(problem){warn(problem);}
        work.length=0;return;
      }
      // Submit one program, then hand control back to the window. r128
      // can force the driver to finish *all* pending programs when it
      // reads uniforms / shader logs even if one link reports complete.
      // Leave all reads to the first real draw of that program.
      try{
        if(work.length){
          const a=work.shift();
          send(a.world,a.view,[a.mesh],a.target);
          gl.flush();
        }
      }catch(problem){warn(problem);}
      if(work.length){pumping=true;setTimeout(pump,96);}
    }
    function prelink(world,view,roots,target){
      // Stock CDN r128 has no selective asynchronous compile path.
      if(slot.cold||renderer.compile.length!==3||renderer.getContext().isContextLost())return;
      const meshes=[],seen=new Set();
      for(const root of roots)root.traverse(obj=>{
        const m=obj.material;
        if(!m||!m.isShaderMaterial||seen.has(m)||!obj.geometry)return;
        seen.add(m);slot.materials.add(m);meshes.push(obj);
      });
      if(!meshes.length)return;
      if(!fromTrain){send(world,view,meshes,target);return;}
      for(const mesh of meshes)work.push({world,view,mesh,target});
      if(window.__hueCurrentTrack && window.__hueCurrentTrack.num==='07')pump();
      else if(!pumping){pumping=true;setTimeout(pump,37);}
    }
    try{
      const ready=factories[track](T,scene,mobile,renderer,prelink,camera);
      const roots=slot.roots;
      roots.push(...scene.children.slice(start));
      if(ready)ready.then(()=>{
        if(track==='07')prelink(scene,camera,roots);
      }).catch(warn);
      prelink(scene,camera,roots);
      return true;
    }catch(e){warn(e);return false;}
  };
})();
