(()=>{
  'use strict';
  // Retry only idempotent reads of local effect assets. No global fetch hook.
  window.__hueFxAsset=async function(url){
    for(let attempt=0;;attempt++){
      try{
        const r=await fetch(url);
        if(r.ok||attempt>=2||!(r.status>=500||r.status===408))return r;
      }catch(err){if(attempt>=2||err.name==='AbortError')throw err;}
      await new Promise(ok=>setTimeout(ok,550*(attempt+1)));
    }
  };
  // Factories only construct hidden objects. Never tick or hide the playing scene.
  const factories=window.__hueFXFactories=Object.create(null);
  // Keep the expensive aquarium resident. For other tracks recycle only
  // private shader programs. Meshes, animation state and textures stay intact.
  const slots=new Map();
  let previous='',current='',sweep;
  // Only free private resources after the outgoing shot has faded.
  // Keep CPU data for the next visit; Three will upload it on demand.
  function evict(slot,id){
    const seen=new Set(),meshes=[];
    for(const root of slot.roots){
      if(root.visible && root.parent)return;
      root.traverse(o=>{
        if(o.geometry && o.geometry.isBufferGeometry)meshes.push(o);
        if(o.material && o.material.isShaderMaterial)slot.materials.add(o.material);
      });
    }
    for(const m of slot.materials){
      const props=slot.renderer.properties.get(m);
      if(!props.programs||!props.programs.size)continue;
      if(Array.from(props.programs.values()).some(p=>p.usedTimes>1))continue;
      m.dispose();m.needsUpdate=true;
    }
    // These scenes own their mesh buffers. Album geometry and cross-song
    // material uniforms are not owned by this cache.
    if(['01','03','07','08','09'].includes(id)){
      for(const o of meshes)if(!seen.has(o.geometry)){
        seen.add(o.geometry);o.geometry.dispose();
      }
    }
    slot.cold=true;
    document.dispatchEvent(new CustomEvent('hue:fxcold',{detail:id}));
  }
  document.addEventListener('hue:glready',()=>{
    for(const [id,slot] of slots){
      slot.cold=true;
      document.dispatchEvent(new CustomEvent('hue:fxcold',{detail:id}));
    }
  });
  document.addEventListener('hue:trackchange',e=>{
    const n=e.detail&&e.detail.num;
    if(!n||n===current)return;
    previous=current;current=n;
    clearTimeout(sweep);
    sweep=setTimeout(()=>{
      const next=window.__hueAudioPreloadState&&window.__hueAudioPreloadState.nextFX;
      for(const [id,slot] of slots){
        if(slot.cold||id===current||id===next||id==='04'||id==='06')continue;
        if(id===previous&&!window.__hueLite&&!slot.mobile)continue;
        if(!slot.renderer.getContext().isContextLost())evict(slot,id);
      }
    },12000);
  });
  window.__prepareHueFX=function(track,T,scene,camera,renderer,mobile){
    if(!factories[track])return false;
    const start=scene.children.length;
    let slot=slots.get(track);
    if(!slot||slot.renderer!==renderer){
      slot={renderer,mobile,materials:new Set(),roots:[],cold:false};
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
      if(track!=='06')for(const obj of scene.children.slice(start)){
        if(!roots.includes(obj))roots.push(obj);
      }
      if(ready)ready.then(()=>{
        if(track==='07')prelink(scene,camera,roots);
      }).catch(warn);
      prelink(scene,camera,roots);
      return true;
    }catch(e){warn(e);return false;}
  };
})();
