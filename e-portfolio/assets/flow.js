/* The flowing glass behind the page. Moves slowly and follows the pointer a little. */
(()=>{const c=document.getElementById('flow'),g=c.getContext('webgl',{antialias:false,alpha:false,preserveDrawingBuffer:true});
if(!g){c.style.background='linear-gradient(115deg,#0A111C 35%,#24425A 70%,#8FB6C9 88%,#24425A)';return}
const vs='attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}',fs=`precision highp float;uniform vec2 r;uniform float t;uniform vec2 m;uniform vec3 ink,steel,ice,gold,hc;uniform vec4 hz;
float h(vec2 p){float a=sin(p.x*.95+p.y*.5+t*.2+1.1*sin(p.y*.8-t*.12));float b=sin(p.y*1.15-p.x*.7+t*.15+1.1*a);return .62*b+.5*sin(p.x*.8+p.y*.95+1.2*b-t*.09);}
void main(){vec2 u=(gl_FragCoord.xy*2.-r)/r.y;float w=r.x/r.y;vec2 p=u*.74+m*.06;p=mat2(.82,.57,-.57,.82)*p;float e=.006;float k=h(p);
vec2 d=vec2(h(p+vec2(e,0))-k,h(p+vec2(0,e))-k)/e;float gl=length(d)+1e-4;
float N=4.2;float sN=k*N;float b=fract(sN)*2.-1.;float aw=clamp(gl*N*3.2/r.y,.004,.5);
float z=sqrt(max(1.-b*b*.985,0.));vec3 n=normalize(vec3(-(d/gl)*b*1.02,z+.10));

float q=h(p+n.xy*.55);float id=floor(sN);float alt=.5+.5*sin(id*2.4+1.);
vec3 c=mix(ink,steel,smoothstep(-1.,1.,q)*.75+alt*.18);
float fr=pow(max(1.-n.z,0.),2.2);c+=ice*fr*.52;
vec3 l1=normalize(vec3(-.45,.8,.6)),l2=normalize(vec3(.75,-.45,.55));vec3 v=vec3(0,0,1);
float s1=pow(max(dot(reflect(-l1,n),v),0.),44.),s2=pow(max(dot(reflect(-l2,n),v),0.),20.);
float lit=.45+.55*sin(q*3.+t*.12);c+=ice*s1*1.25*lit;c+=gold*s2*.42*(1.-lit*.5);
float edge=smoothstep(1.,1.-aw*2.,abs(b));c=mix(ink*1.1,c,edge);
float x=smoothstep(-.42*w,.5*w,u.x+u.y*.16);if(w<1.)x=.42;c=mix(ink,c,.07+.93*x);
c*=1.-.16*dot(u/vec2(w,1.),u/vec2(w,1.))*.6;vec2 hv=(gl_FragCoord.xy-hz.xy)/hz.z;c+=hc*hz.w*exp(-dot(hv,hv)*1.5)*(1.+.12*sin(hv.x*2.+t*.3));gl_FragColor=vec4(c,1);}`;
const mk=(T,s)=>{const o=g.createShader(T);g.shaderSource(o,s);g.compileShader(o);return o};
const pr=g.createProgram();g.attachShader(pr,mk(g.VERTEX_SHADER,vs));g.attachShader(pr,mk(g.FRAGMENT_SHADER,fs));g.linkProgram(pr);
window.FlowOn=true;window.Haze={x:0,y:0,r:1,k:0,c:[0,0,0]};
/* the graphics chip gets ready in the background, so the page never waits for it */
const par=g.getExtension('KHR_parallel_shader_compile'),wait=()=>{if(par&&!g.getProgramParameter(pr,par.COMPLETION_STATUS_KHR))return setTimeout(wait,20);if(!g.getProgramParameter(pr,g.LINK_STATUS))return console.error(g.getProgramInfoLog(pr));go()},go=()=>{g.useProgram(pr);
g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=g.getAttribLocation(pr,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
const R=g.getUniformLocation(pr,'r'),Tm=g.getUniformLocation(pr,'t'),M=g.getUniformLocation(pr,'m'),HZ=g.getUniformLocation(pr,'hz'),HC=g.getUniformLocation(pr,'hc');let mx=0,my=0,tx=0,ty=0;
const still=matchMedia('(prefers-reduced-motion:reduce)');let last=0,time=14;
const size=()=>{const q=Math.min(devicePixelRatio||1,1.5)*.8;c.width=Math.max(2,innerWidth*q);c.height=Math.max(2,innerHeight*q);g.viewport(0,0,c.width,c.height)};
const U=['ink','steel','ice','gold'].map(n=>[n,g.getUniformLocation(pr,n)]),tone=()=>U.forEach(([n,u])=>g.uniform3fv(u,LOOK[n]));tone();
const draw=()=>{g.uniform2f(R,c.width,c.height);g.uniform1f(Tm,time);g.uniform2f(M,mx,my);{const z=window.Haze,s=c.width/innerWidth;g.uniform4f(HZ,z.x*s,c.height-z.y*s,z.r*s,z.k);g.uniform3fv(HC,z.c)}g.drawArrays(g.TRIANGLES,0,3)};
addEventListener('resize',()=>{size();draw()});addEventListener('look',()=>{tone();draw()});addEventListener('pointermove',e=>{tx=e.clientX/innerWidth*2-1;ty=1-e.clientY/innerHeight*2},{passive:true});
const loop=n=>{if(window.FlowOn&&!document.hidden&&!still.matches){time+=Math.min(50,n-last)/1000;mx+=(tx-mx)*.03;my+=(ty-my)*.03;draw()}last=n;requestAnimationFrame(loop)};size();draw();requestAnimationFrame(loop)};wait()})();
