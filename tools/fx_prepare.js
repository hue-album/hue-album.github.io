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
      const prior=renderer.getRenderTarget();
      try{
        if(target)renderer.setRenderTarget(target);
        renderer.compile(world,view,meshes);
      }finally{if(target)renderer.setRenderTarget(prior);}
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
