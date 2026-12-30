import * as THREE from 'three';
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.autoClear = true;
export const U = { time: { value: 0 }, night: { value: 0 }, wind: { value: 1 } };
const NOISE = `float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ return vn(p)*.5+vn(p*2.1+7.)*.27+vn(p*4.3+3.)*.15+vn(p*8.7)*.08; }
`;
export { NOISE };
export const X = { cine: { value: 0 }, extra: {}, glsl: '' };
// flat colour plus drawn-on surface marks: bricks, tiles, windows, leaves, strata, planks, spots, stripes, water, sand
export function paint(o = {}) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: !!o.flat });
  m.onBeforeCompile = s => {
    s.uniforms.uT = U.time; s.uniforms.uN = U.night; s.uniforms.uCine = X.cine; Object.assign(s.uniforms, X.extra);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float tx; varying float vT; varying vec3 vO; varying vec3 vM; varying vec3 vW3;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvT=tx; vO=position; vM=normal; vW3=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vT; varying vec3 vO; varying vec3 vM; varying vec3 vW3; uniform float uT,uN,uCine; float bump=0.; float leaf=0.;\n' + NOISE + X.glsl + `
float ln(float v,float w){ float f=fwidth(v); float d=abs(fract(v-.5)-.5); return (1.-smoothstep(w,w+f*1.4,d))*(1.-smoothstep(.12,.45,f)); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
  vec3 a=abs(vM); vec2 q=a.y>.75?vO.xz:(a.x>a.z?vO.zy:vO.xy); int T=int(vT+.5); float M=fbm(q*1.7+vO.y*.3); float glowW=0.;
  diffuseColor.rgb*=.9+.2*M;
  if(uCine>.5){ float big=fbm(vO.xz*.35+vO.y*.21); diffuseColor.rgb*=.84+.32*big; if(T!=4&&T!=11&&T!=9&&T!=7&&T!=8){ float fine=vn(q*11.)*.5+vn(q*23.)*.3+vn(q*4.)*.5; bump=fine*(T==0?.012:.03); float st=vn(vec2(q.x*5.,q.y*.45+3.)); if(a.y<.6) diffuseColor.rgb*=1.-.26*smoothstep(.52,.85,st)*vn(q*1.3); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.62,.66,.5),smoothstep(.9,.0,vW3.y)*vn(q*2.2)*.6*(1.-uIn)); } }
  if(T==1){ vec2 b=q*vec2(1.55,3.1); float r=floor(b.y); b.x+=mod(r,2.)*.5+vn(vec2(r,3.))*.2; float L=max(ln(b.y,.03),ln(b.x,.02)); float id=h21(floor(b)+3.); float k=1.-smoothstep(.1,.5,fwidth(b.y)); diffuseColor.rgb*=mix(1.,.86+.26*id,k); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.58,L*mix(.75,.5,uCine)); bump+=(1.-L)*.05*k+id*.022*k; }
  else if(T==2){ vec2 b=vec2(q.x*4.,vO.y*3.+q.y*.6); if(a.x>a.z) b.x=vO.z*4.; else b.x=vO.x*4.; float tl=abs(fract(b.x)-.5); bump+=(.5-tl)*.1*(1.-smoothstep(.1,.5,fwidth(b.x))); diffuseColor.rgb*=1.-.3*ln(b.x,.08)-.22*ln(b.y,.05); diffuseColor.rgb*=.86+.28*h21(floor(b)); }
  else if(T==3&&a.y<.6){ vec2 b=vec2(q.x*2.1,q.y*2.); vec2 c=abs(fract(b)-.5); float k=1.-smoothstep(.25,.7,max(fwidth(b.x),fwidth(b.y))); float w=step(c.x,.33)*step(c.y,.3)*k; float on=step(.55,h21(floor(b)+1.7)); diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.12,.2,.28),vec3(.3,.42,.5),h21(floor(b))),w*.8); glowW=w*on; diffuseColor.rgb*=1.-.35*ln(q.y*2.,.03); }
  else if(T==4){ float l=vn(q*7.)*.6+vn(q*15.)*.4; diffuseColor.rgb*=mix(1.,.68+.6*smoothstep(.3,.62,l),1.-smoothstep(.2,.9,fwidth(q.x)*8.)); }
  else if(T==5){ float s=vO.y*2.6+fbm(q*.8)*2.2; bump+=vn(vec2(s*.8,q.x*.7))*.13+fbm(q*2.4)*.16; diffuseColor.rgb*=1.-.26*ln(s,.05)*mix(1.,.45,uCine); diffuseColor.rgb*=.92+.16*vn(q*vec2(1.2,5.)); float cr=vn(q*vec2(2.6,.7)+9.); diffuseColor.rgb*=1.-.3*(1.-smoothstep(.0,.03,abs(cr-.5)))*(1.-smoothstep(.1,.5,fwidth(q.x)*3.)); }
  else if(T==6){ float s=(a.x>a.z?vO.z:vO.x)*4.5; if(a.y>.75) s=vO.x*4.5; diffuseColor.rgb*=1.-.35*ln(s,.05); diffuseColor.rgb*=.9+.2*vn(vec2(floor(s),2.)); }
  else if(T==7){ float v=vn(vO.zy*9.+vO.x*5.); diffuseColor.rgb*=mix(1.,.55,smoothstep(.55,.62,v)); }
  else if(T==8){ float v=sin(vO.z*24.+vn(vO.zy*4.)*3.+vO.y*4.); diffuseColor.rgb*=mix(.25,1.,smoothstep(-.1,.15,v)); }
  else if(T==9){ float v=vn(vec2(vO.x*5.+vO.z*2.,vO.y*1.5+uT*3.2)); diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.72,.88,.96),vec3(1.),smoothstep(.35,.62,v)); }
  else if(T==10){ diffuseColor.rgb*=1.-.13*ln(vO.x*1.1+vO.z*1.7+fbm(vO.xz*.6)*3.,.08); }
  else if(T==11){ leaf=1.; diffuseColor.rgb*=.85+.3*vn(vO.xz*3.); }
  else if(T==0){ diffuseColor.rgb*=.94+.12*vn(q*5.); }`)
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
  if(leaf>.5) normal=normalize(vNormal);`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  if(uCine>.5&&bump>0.){ vec3 sX=dFdx(-vViewPosition),sY=dFdy(-vViewPosition); vec2 dB=vec2(dFdx(bump),dFdy(bump)); vec3 R1=cross(sY,normal),R2=cross(normal,sX); float dt=dot(sX,R1); vec3 gr=sign(dt)*(dB.x*R1+dB.y*R2); vec3 nn=abs(dt)*normal-gr*1.5; float ok=1.-smoothstep(18.,60.,length(vViewPosition)); normal=normalize(mix(normal,normalize(nn+normal*1e-6),ok)); }`)
      .replace('#include <opaque_fragment>', X.glsl.replace(/[\s\S]*/, '') + `#ifdef IN_ON
  outgoingLight+=diffuseColor.rgb*thru(vW3,0.)*1.5*uIn;
#endif
  if(leaf>.5&&uCine>.5){ vec3 V=normalize(vW3-cameraPosition); outgoingLight+=diffuseColor.rgb*uSunC*pow(max(dot(V,uSunD),0.),2.5)*1.1; }
  if(uCine>.5){ vec3 V=normalize(vW3-cameraPosition); float rim=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),3.); outgoingLight+=diffuseColor.rgb*uSunC*rim*pow(max(dot(V,uSunD)*.5+.5,0.),3.)*.5*(1.-uIn); }
` + 'outgoingLight+=vec3(1.,.62,.26)*glowW*uN*mix(1.1,2.6,uCine); outgoingLight+=diffuseColor.rgb*vec3(.03,.04,.1)*uN;\n#include <opaque_fragment>');
  };
  return m;
}
export const matte = paint({ flat: false });
export const lit = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
lit.onBeforeCompile = s => { s.uniforms.uN = U.night; s.uniforms.uCine = X.cine; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uN,uCine;').replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb*=mix(.86+.5*uN,1.15+2.*uN,uCine);'); };

const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); rt.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
export const post = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { tC: { value: rt.texture }, tD: { value: rt.depthTexture }, res: { value: new THREE.Vector2(1, 1) }, px: { value: 1 }, far: { value: .0011 }, fade: { value: 0 }, night: U.night },
  vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }',
  fragmentShader: 'uniform sampler2D tC,tD; uniform vec2 res; uniform float px,far,fade,night; varying vec2 u;\n' + NOISE + `
float D(vec2 p){ return 1.-texture2D(tD,p).x; }
float ink(vec2 p,float w){ vec2 e=w/res; float c=D(p); float m=max(c,1e-5);
  float l=D(p-vec2(e.x,0.)),r=D(p+vec2(e.x,0.)),t=D(p+vec2(0.,e.y)),b=D(p-vec2(0.,e.y)); float a1=D(p+e),a2=D(p-e),a3=D(p+vec2(e.x,-e.y)),a4=D(p+vec2(-e.x,e.y));
  float k=max(max(abs(l+r-2.*c)-.5*abs(l-r),abs(t+b-2.*c)-.5*abs(t-b)),max(abs(a1+a2-2.*c)-.5*abs(a1-a2),abs(a3+a4-2.*c)-.5*abs(a3-a4)))/max(m,max(max(l,r),max(t,b))*.5);
  return smoothstep(.007,.03,k)*smoothstep(far*.35,far*1.6,max(c,max(max(l,r),max(t,b)))); }
void main(){ vec2 f=u*res/px; vec2 wob=(vec2(vn(f/13.),vn(f/13.+40.))-.5)*1.7*px/res; vec2 p=u+wob;
  vec3 c=texture2D(tC,p).rgb; vec3 s=texture2D(tC,p+vec2(1.6,.8)*px/res).rgb; c=mix(c,s,.25);
  c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c)); c=clamp(c,0.,1.);
  float wash=fbm(f/150.),g=vn(f/1.5)*.5+vn(f/3.2)*.5; float lum=dot(c,vec3(.3,.59,.11));
  c=mix(vec3(lum),c,1.12); c*=.93+.15*wash; c=mix(c,c*c*(3.-2.*c),.16); c+=(g-.5)*.06*(1.-.4*night);
  c=mix(c,vec3(.985,.965,.92),(1.-smoothstep(.0,.55,wash))*.08*(1.-night));
  float k=ink(p,1.1*px); k=k*.72+ink(p+wob*.8,.9*px)*.28; k*=.72+.4*vn(f/22.);
  vec3 ik=mix(vec3(.2,.15,.15),vec3(.07,.06,.13),night); c=mix(c,mix(ik,c*.35,.35),clamp(k,0.,1.)*.88);
  c=mix(c,vec3(.98,.96,.915),fade); gl_FragColor=vec4(c,1.); }` });
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post), qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; qs.add(quad);
export let W = 1, H = 1;
export function resize(w, h, dpr) { W = w; H = h; renderer.setPixelRatio(dpr); renderer.setSize(w, h); const a = Math.round(w * dpr), b = Math.round(h * dpr); rt.setSize(a, b); post.uniforms.res.value.set(a, b); post.uniforms.px.value = Math.max(1, dpr); }
export function draw(scene, cam) { renderer.setRenderTarget(rt); renderer.render(scene, cam); renderer.setRenderTarget(null); renderer.render(qs, qc); }
export const skyMat = () => new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, low: { value: new THREE.Color() }, cl: { value: new THREE.Color() }, sun: { value: new THREE.Vector3(.4, .3, -.8).normalize() }, sc: { value: new THREE.Color() }, aur: { value: 0 }, amt: { value: .5 }, time: U.time, night: U.night },
  vertexShader: 'varying vec3 w; void main(){ w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }',
  fragmentShader: 'varying vec3 w; uniform vec3 top,mid,low,cl,sun,sc; uniform float aur,amt,time,night;\n' + NOISE + `void main(){ vec3 d=normalize(w-cameraPosition); float h=max(d.y,0.); float az=atan(d.x,-d.z);
  vec3 c=mix(low,mid,smoothstep(0.,.2,h+.05*fbm(vec2(az*3.,h*9.)))); c=mix(c,top,smoothstep(.14,.75,h)); float s=max(dot(d,sun),0.); c+=sc*(pow(s,14.)*.2+pow(s,220.)*.35); c=mix(c,sc*1.15,smoothstep(.9986,.9989,s));
  vec2 q=vec2(az*2.6+time*.004,h*7.); float n=fbm(q+fbm(q*2.)*.6); float base=smoothstep(.62-amt*.24,.66-amt*.24,n)*smoothstep(.02,.1,h)*(1.-smoothstep(.42,.62,h)); float sh=fbm(q+vec2(.05,-.22)); c=mix(c,mix(cl*.84,cl,smoothstep(.42,.6,n-sh*.3+.2)),base*.92);
  vec3 g=d*90.,i=floor(g); float r=h21(i.xy+i.z*7.1); c+=night*(1.-base)*step(.972,r)*smoothstep(.3,.05,length(fract(g)-.5))*smoothstep(.02,.2,h)*(.5+.5*sin(time*2.+r*900.));
  if(aur>0.){ float x=az*5.; float b=sin(x+time*.15+sin(x*1.9-time*.1)); float a=exp(-pow((h-.26-b*.06)*9.,2.))*(.5+.5*sin(x*13.+time*.7+b*3.)); a+=.7*exp(-pow((h-.42+b*.05)*11.,2.))*(.5+.5*sin(x*17.-time*.5)); c+=aur*night*a*mix(vec3(.05,.6,.36),vec3(.4,.12,.55),smoothstep(.24,.5,h))*.8; }
  gl_FragColor=vec4(c,1.); }` });
