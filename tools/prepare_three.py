from pathlib import Path
import hashlib
# Optional maintainer tool. Normal builds use the checked-in, licensed JS.
# Regenerate from https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js
# with https://raw.githubusercontent.com/mrdoob/three.js/r128/LICENSE as second argument.
import sys
source,license_path=map(Path,sys.argv[1:])
s=source.read_text('utf8')
assert hashlib.sha256(s.encode()).hexdigest()=='9274bbcec8d96168626c732b5d31c775aa8cfb7eaa0599bec0c175908a2c1ce2'
def patch(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b)
# Queue the original diagnostics and GL cleanup only during the first visible
# scene pass. Never read uniforms before all link jobs have been submitted.
patch('if(a.attachShader(x,S),','a.attachShader(x,S),')
patch('a.linkProgram(x),t.debug.checkShaderErrors){','a.linkProgram(x);const finishLink=()=>{if(t.debug.checkShaderErrors){')
patch('let E,A;return a.deleteShader(S),a.deleteShader(T),this.getUniforms=', 'a.deleteShader(S),a.deleteShader(T)};if(t.hueBatch)t.hueBatch.push(finishLink);else finishLink();let E,A;return this.getUniforms=')
# Pt is r128 WebGLRenderer.getProgram. The second pass reuses the cached
# program and performs normal uniform and lighting setup before each draw.
patch('function Pt(t,e,n){!0!==e.isScene','function Pt(t,e,n,linkOnly){!0!==e.isScene')
patch('i.uniforms=o.uniforms;const u=i.uniforms;', 'i.uniforms=o.uniforms;if(linkOnly)return;const u=i.uniforms;')
patch('const s=u.opaque,a=u.transparent;s.length>0&&Rt(s,t,e)',"""const s=u.opaque,a=u.transparent;
if(t.hueBatchFirstFrame && (s.length+a.length)>0){
 t.hueBatchFirstFrame=false;
 const pending=this.hueBatch=[];
 try{
  const seen=new Set();
  for(const list of [s,a])for(const entry of list){
   const mat=entry.material;
   if(!seen.has(mat)){seen.add(mat);Pt(mat,t,entry.object,true)}
  }
 }finally{
  this.hueBatch=null;
  for(const check of pending)check();
 }
}
s.length>0&&Rt(s,t,e)""")

# Optional list of backdrop meshes. Queue their links without waiting for
# uniforms. Keep the normal compile() and CDN fallback untouched.
patch('this.compile=function(t,e){','this.compile=function(t,e,prelink){')
patch('d.setupLights(),t.traverse((function(e){const n=e.material;', '''d.setupLights();
if(prelink){
 this.hueDeferLink=true;
 try{for(const obj of prelink)Pt(obj.material,t,obj,true)}
 finally{this.hueDeferLink=false}
 return;
}
t.traverse((function(e){const n=e.material;''')
patch('if(t.hueBatch)t.hueBatch.push(finishLink);else finishLink();let E,A;return this.getUniforms=', '''let done=false;
const once=()=>{if(!done){done=true;finishLink()}};
if(t.hueBatch)t.hueBatch.push(once);
else if(!t.hueDeferLink)once();
let E,A;return this.getUniforms=''')
patch('this.getUniforms=function(){return void 0===E','this.getUniforms=function(){once();return void 0===E')
patch('this.getAttributes=function(){return void 0===A','this.getAttributes=function(){once();return void 0===A')
# Finish deferred links and free both shader handles before deleting a skipped program.
patch('this.destroy=function(){i.releaseStatesOfProgram(this),a.deleteProgram(x)','this.destroy=function(){if(!done&&!a.isContextLost())once();i.releaseStatesOfProgram(this),a.deleteProgram(x)')
license_text=license_path.read_text('utf8')
if 'Permission is hereby granted' not in license_text or '*/' in license_text:
    raise ValueError('Expected the original Three.js license')
vendor=Path(__file__).resolve().parents[1]/'vendor'
vendor.mkdir(exist_ok=True)
output='/* Three.js r128 with hue first-frame link batching. See tools/prepare_three.py.\n'+license_text+'\n*/\n'+s
(vendor/'three-r128-batch.min.js').write_bytes(output.encode('utf8'))
