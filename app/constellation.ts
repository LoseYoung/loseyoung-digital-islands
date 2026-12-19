// 两幅图只采样一次。GPU 对每颗亮点分别计算自由落体、弧形航迹、景深和受光。
const vs = `
precision highp float;
attribute vec4 point;
attribute vec4 pigment;
uniform vec2 size, cursor;
uniform vec4 plate, printBox;
uniform float time, progress, pixel, energy;
varying vec4 light;
varying float streak;
void main(){
  float i=pigment.w, rnd=fract(i*719.38), z=fract(i*147.32);
  float phase=i*925.;
  float t=time*(.45+z*.55);
  float wave=sin(phase+t*2.7)*.5+.5;
  float u=smoothstep(.032+.12*i,.49+.16*rnd, progress);
  float spread=sin(u*3.1415926);
  vec2 start=plate.xy+point.xy*plate.zw;
  vec2 end=printBox.xy+point.zw*printBox.zw;
  float ratio=point.z>.001 ? 1.:0.;
  float waterfall=step(.95,z);
  float edge=smoothstep(.0,.22,progress);
  float drift=fract(t*.48+i*181.);
  float flicker=pow(wave,6.);
  vec2 spray=vec2(4.*sin(phase+t), (28.+126.*i)*drift*drift);
  vec2 ripple=(start-cursor);
  float lens=exp(-dot(ripple,ripple)/18600.)*energy;
  // 分成宽窄不同的光带。中间交汇，末端向塔尖收拢。
  float strand=floor(z*9.)/9.;
  float curve=sin(strand*6.28+.32+u*5.);
  vec2 stream=vec2(size.x*(.10*sin(strand*6.28+u*5.)+.075*curve),size.y*(curve*.18+.1*sin(u*6.28)))*spread;
  vec2 offset=vec2(sin(phase+u*5.+t*.21),cos(phase*12.+u*6.+t*.3)) * (i*.023*size.y);
  vec2 knot=mix(start,end,u);
  knot.y=mix(knot.y,.47*size.y,spread*spread*.89);
  vec2 p=knot+stream+offset*spread;
  p+=mix(vec2(1.6*sin(t+phase),-wave*2.8),spray,waterfall)*(1.-edge);
  p+=(.31*ripple+vec2(0.,-23.*wave))*lens*(1.-edge);
  float shimmer=mix((.025+.94*flicker)*step(.89,rnd),sin(drift*3.14159)*.66,waterfall);
  float intensity=mix(shimmer+lens*(.15+.76*wave),.38+.58*wave,edge);
  intensity*=1.-smoothstep(.635,.92,progress);
  vec3 ice=vec3(.55,.78,1.)+.32*vec3(wave);
  vec3 hue=mix(ice,pigment.xyz*1.52+vec3(.25,.058,.024),smoothstep(.54,.96,u));
  float radius=mix(1.25+3.4*flicker+2.7*lens,2.1+z*2.6,edge);
  streak=(1.-edge)*waterfall*drift;
  light=vec4(hue,intensity*ratio);
  gl_PointSize=(radius+streak*6.+pow(z,6.)*spread*6.)*pixel;
  gl_Position=vec4((p/size*2.-1.)*vec2(1.,-1.),0.,1.);
}`;
const fs=`
precision mediump float;
varying vec4 light;
varying float streak;
void main(){
  vec2 xy=gl_PointCoord*2.-1.;
  xy.x*=1.+5.*streak;
  float d=dot(xy,xy);
  float g=exp(-4.2*d)*.53+exp(-14.*d)*.8;
  gl_FragColor=vec4(light.rgb,light.a*g);
}`;

// 以亮度和局部反差决定采样密度，鲸腹纹理与铁塔桁架保留更多采样点。
function sample(img:HTMLImageElement,n:number,source:boolean) {
  const pad=document.createElement("canvas");
  const ctx=pad.getContext("2d",{willReadFrequently:true})!;
  const tall=img.naturalHeight>img.naturalWidth;
  const w=pad.width=tall?416:880;
  const h=pad.height=Math.round(w*img.naturalHeight/img.naturalWidth);
  ctx.drawImage(img,0,0,w,h);
  const bytes=ctx.getImageData(0,0,w,h).data;
  const points:number[][]=[];
  let seed=217;
  const roll=()=> (seed=Math.imul(seed,16807)>>>0)/4294967296;
  for(let tries=0;points.length<n && tries<n*(source?60:95);tries++) {
    const x=roll(),y=roll();
    if(source && (tall ? y<.363||y>.579 : x<.39||y<.113||y>.653)) continue;
    const k=4*(Math.floor(x*w)+w*Math.floor(y*h));
    const r=bytes[k],g=bytes[k+1],b=bytes[k+2];
    const contrast=Math.abs(g-bytes[k+5]);
    if(!source && (x<.58-y*.177 || x>.62+y*.18) && roll()>.005) continue;
    const weight=source ? (g-48)*.006+contrast*.025 : (r>g*1.10 && y<.93 ? .92 : .0006+contrast*.002+Math.max(0,104-g)*.0004);
    if(roll()<weight) points.push([x,y,r/255,g/255,b/255]);
  }
  return points.sort((a,b)=>a[1]-b[1]);
}

export function constellation(canvas:HTMLCanvasElement,img:HTMLImageElement,photograph:HTMLImageElement,front:HTMLElement) {
  const gl=canvas.getContext("webgl",{alpha:true,antialias:false,premultipliedAlpha:true,depth:false,powerPreference:"low-power"});
  if(!gl) return;
  const program=gl.createProgram(), vbo=gl.createBuffer();
  if (!program || !vbo) return;
  const release=()=>{gl.deleteBuffer(vbo);gl.useProgram(null);gl.deleteProgram(program);delete canvas.dataset.running;};
  for (const [type,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]] as const) {
    const shader=gl.createShader(type);
    if(!shader) { release();return; }
    gl.shaderSource(shader,source);gl.compileShader(shader);gl.attachShader(program,shader);gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) {release();return;}
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
  for (const [name,offset] of [["point",0],["pigment",16]] as const) {
    const loc=gl.getAttribLocation(program,name);
    gl.vertexAttribPointer(loc,4,gl.FLOAT,false,32,offset);gl.enableVertexAttribArray(loc);
  }
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const uniform=(name:string)=>gl.getUniformLocation(program,name);
  const time=uniform("time"),mouse=uniform("cursor"),energy=uniform("energy"),scroll=uniform("progress");
  let frame=0, last=-100, p=0, count=0, x=-900, y=0, touched=-8000, gone=false;
  const n=innerWidth<740?9000:19700;
  const from=sample(img,n,true);
  let live=true;
  const upload=()=>{
    if(gone || !from.length) return;
    const to=photograph.naturalWidth ? sample(photograph,n,false) : [];
    count=from.length;
    const data=new Float32Array(count*8);
    for(let i=0;i<count;i++){
      const a=from[i];
      const b=to[Math.floor(i/count*to.length)] ?? a;
      data.set([a[0],a[1],b[0],b[1],b[2],b[3],b[4],(i*.618034)%1],i*8);
    }
    gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
    if(live) canvas.dataset.running="true";
  };
  upload();
  if(!photograph.naturalWidth) photograph.addEventListener("load",upload,{once:true});
  const rect=()=>{
    const r=canvas.getBoundingClientRect();
    const a=img.getBoundingClientRect(), b=photograph.getBoundingClientRect();
    const dpr=Math.min(devicePixelRatio,1.5,2048/Math.max(r.width,r.height));
    canvas.width=Math.round(r.width*dpr);canvas.height=Math.round(r.height*dpr);
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform2f(uniform("size"),r.width,r.height);
    gl.uniform1f(uniform("pixel"),dpr);
    gl.uniform4f(uniform("plate"),a.left-r.left,a.top-r.top,a.width,a.height);
    // 最终落点相对摄影版面，和文档滚动位置无关。
    const box=photograph.closest(".photo-layout")!.getBoundingClientRect();
    gl.uniform4f(uniform("printBox"),b.left-box.left,b.top-box.top,b.width,b.height);
  };
  const observer=new ResizeObserver(rect);
  observer.observe(canvas);observer.observe(photograph);observer.observe(img);rect();
  const touch=(e:PointerEvent)=>{
    const r=front.getBoundingClientRect();
    x=e.clientX-r.left;y=e.clientY-r.top;touched=performance.now();
  };
  front.addEventListener("pointermove",touch,{passive:true});
  front.addEventListener("pointerdown",touch,{passive:true});
  const render=(now:number)=>{
    if(gone) return;
    if(!live) return;
    const awake=(now-touched)<800 || (p>0 && p<.99);
    if(count && now-last>(awake?15:31)) {
      last=now;gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(mouse,x,y);gl.uniform1f(energy,Math.max(0,1-(now-touched)/1300));
      gl.uniform1f(scroll,p);gl.uniform1f(time,now/1000);
      gl.drawArrays(gl.POINTS,0,count);
    }
    frame=requestAnimationFrame(render);
  };
  frame=requestAnimationFrame(render);
  return {
    setProgress:(value:number)=>{
      p=value;
      if(p>=.99 && live) {
        live=false;
        delete canvas.dataset.running;
        gl.clear(gl.COLOR_BUFFER_BIT);
        cancelAnimationFrame(frame);
      } else if(p<.99 && !live) {
        live=true;
        canvas.dataset.running="true";
        frame=requestAnimationFrame(render);
      }
    },
    dispose:()=>{gone=true;cancelAnimationFrame(frame);observer.disconnect();release();
      front.removeEventListener("pointermove",touch);front.removeEventListener("pointerdown",touch);
      photograph.removeEventListener("load",upload);
    }
  };
}
