/* Dix-huit feuilles. Un même profil extrudé, dix-huit repères locaux. */
const KPages=(()=>{
 const count=18, PI=Math.PI, {sin,cos,pow,sqrt,min,max}=Math
 const clamp=(a,l=0,h=1)=>max(l,min(a,h))
 function makeSheet(w,h,t,r){
  const pos=[],ind=[],steps=6, rings=5
  const cornerCount=4*(steps+1), bevel=min(.015,t*.82,r*.68)
  for(const s of [-1,1]){
    for(let i=0;i<=rings;i++){
      const a=s<0?(i/rings-1)*PI/2:i/rings*PI/2
      for(let j=0;j<4;j++)for(let k=0;k<=steps;k++){
        const theta=(j+k/steps)*PI/2, c=cos(theta),p=sin(theta)
        const o=(r-bevel)+bevel*cos(a)
        pos.push((j===0||j===3?1:-1)*(w-r)+c*o,(j<2?1:-1)*(h-r)+p*o,s*(t-bevel)+bevel*sin(a),c*cos(a),p*cos(a),sin(a))
      }
    }
  }
  const last=(rings*2+1)*cornerCount
  for(let i=0;i<cornerCount;i++){
    let j=(i+1)%cornerCount
    if(i>0&&i<cornerCount-1)ind.push(0,j,i,last,last+i,last+j)
    for(let ring=0;ring<2*rings+1;ring++){
      const a=ring*cornerCount+i,b=ring*cornerCount+j
      ind.push(a,b,a+cornerCount,a+cornerCount,b,b+cornerCount)
    }
  }
  return {vertices:new Float32Array(pos),indices:new Uint16Array(ind)}
 }
 const vertex=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 point;
 layout(location=1) in vec3 normal;
 uniform vec3 A[18],B[18],D[18],C[18];
 uniform vec3 lens;
 out vec3 vNorm;
 out vec3 vPos;
 out vec3 vLocal;
 flat out int instance;
 void main(){
  int i=gl_InstanceID;
  mat3 basis=mat3(A[i],B[i],D[i]);
  vNorm=basis*normal;
  vLocal=point;
  vPos=basis*point+C[i];
  instance=i;
  float w=1.0-vPos.z/lens.z;
  gl_Position=vec4((vPos.xy)/lens.xy,-vPos.z*.102,w);
 }`
 const fragment=`#version 300 es
 precision highp float;
 precision highp int;
 uniform vec3 A[18],B[18],D[18],C[18];
 uniform vec3 lens;
 uniform vec4 size;
 uniform vec4 tune;
 uniform float stamp;
 uniform vec3 studio;
 uniform sampler2D ink;
 uniform vec4 logo;
 in vec3 vNorm;
 in vec3 vPos;
 in vec3 vLocal;
 flat in int instance;
 out vec4 result;
 float hash(vec2 p){
   vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
   q+=dot(q,q.yzx+33.33);
   return fract((q.x+q.y)*q.z);
 }
 float rect(vec2 u,float rad) {
    vec2 d=abs(u)-size.xy+rad;
    return length(max(d,0.0))+min(max(d.x,d.y),0.0)-rad;
 }
 float gauss(float d,float s){return exp(-d*d*s);}
 void main(){
  vec3 n=normalize(vNorm),eye=normalize(vec3(0.,0.,lens.z)-vPos);
  vec3 key=normalize(vec3(-.84+studio.x*.72,1.52-studio.y*.52,1.13)-vPos*.13);
  vec3 fill=normalize(vec3(.86,.61,-.3)-vPos*.12);
  float limit=0.,shadow=0.,dark=0.,openToView=0.;
  float side=1.-abs(dot(n,D[instance]));
  float front=max(0.,dot(n,eye));
  for(int q=-3;q<=3;q++){
    int j=instance+q;
    if(j>=0&&j<18&&q!=0){
      vec3 off=vPos-C[j];
      vec3 rel=vec3(dot(off,A[j]),dot(off,B[j]),dot(off,D[j]));
      vec3 toP=rel-clamp(rel,-size.xyz,size.xyz);
      float dist=length(toP);
      vec3 reach=-mat3(A[j],B[j],D[j])*toP;
      float inside=max(0.,dot(reach,n)/max(.001,dist));
      float ao=inside*inside/(1.+dist*dist*4.1);
      limit=max(limit,ao);
      dark+=ao*.095;
      float dn=dot(key,D[j]);
      float ray=-rel.z/(dn+.00001);
      if(ray>.0&&ray<4.2){
        vec2 hit=rel.xy+ray*vec2(dot(key,A[j]),dot(key,B[j]));
        float sd=rect(hit,size.w);
        float penumbra=.007+ray*.47;
        shadow=max(shadow,(1.-smoothstep(-penumbra,penumbra,sd))/(1.+.38*ray));
      }
    }
  }
  float occ=min(1.,.84*limit+dark);
  float baseLight=clamp(.53+.33*dot(n,key)+.159*n.y+.060*vPos.y-.06*vPos.x+.22*max(0.,dot(n,fill)),.1,1.15);
  float specAccess=clamp(1.-shadow*.66-occ*.51,.02,1.);
  float light=clamp(baseLight*(1.-shadow*.41)*(1.-occ*.58),0.,1.05);
  vec3 col=mix(vec3(.009,.013,.128),vec3(.019,.065,.875),smoothstep(.0,.68,light));
  col=mix(col,vec3(.204,.285,1.),smoothstep(.55,1.08,light));
  float gradient=dot(vLocal.xy,vec2(.4,.6));
  col-=vec3(.055,.105,.227)*smoothstep(-1.11,1.52,vPos.x+.44*vPos.z)*light;
  vec3 refl=reflect(-eye,n);
  float strip=gauss(refl.y-.72+.18*refl.x+studio.y*.33,49.)*.39+gauss(refl.x+.7+refl.z*.1,180.)*.54;
  float panel=pow(max(0.,dot(refl,normalize(vec3(-.55,.97,.95)))),12.);
  float sky=max(.0,refl.y*.5+.5);
  float highlight=(strip*.75+panel*.85+sky*.16);
  float rim=pow(1.-front,4.);
  vec3 spec=mix(vec3(.245,.31,.89),vec3(.89,.97,1.),clamp(side*.85+rim*.64,.0,1.));
  col+=spec*(tune.x*highlight+.16*rim)*specAccess;
  col+=vec3(.075,.085,.20)*(.25+.75*sky)*side*(1.-occ*.6);
  col+=mix(vec3(.0),vec3(.35,.38,1.),clamp(.025+.065*gradient,.0,.10))*(1.-occ);
  float edge=smoothstep(.002,.017,rect(vLocal.xy,size.w)+.022);
  col+=vec3(.47,.52,.985)*edge*(.065+.45*rim+.205*sky)*(1.-occ*.65);
  col+=vec3(.09,.16,.27)*tune.z*gauss(vPos.x-.43*vPos.y-stamp,1.4)*(.12+light);
  // Réflexion de la boîte à lumière et contre-jour pour le fond sombre.
  float soft=gauss(vPos.x+vPos.y*.31-studio.x*2.85+.9,3.8);
  col+=vec3(.07,.105,.15)*soft*(.43+.58*side)*light*specAccess;
  vec3 rimLight=vec3(.22,.37,.98)*(.69+.26*sky);
  float high=gauss(vPos.x-.46*vPos.y+1.1,2.4);
  col+=studio.z*(rimLight*(.32*high+.18*rim+.27*edge+.09*side)*(.9-.42*occ)+vec3(.006,.009,.038));
  if(instance==17 && dot(n,D[17])>.995){
     vec2 st=(vLocal.xy-logo.xy)*vec2(1.,-1.)/vec2(logo.z,logo.z*.52)+.5;
     vec2 ds=vec2(0.,2.2/256.);
     float center=texture(ink,st).r;
     float ridge=texture(ink,st-ds).r-texture(ink,st+ds).r;
     float area=step(max(abs(st.x-.5),abs(st.y-.5)),.5);
     col=mix(col,col*vec3(.32,.33,.68),area*center*logo.w);
     col+=vec3(.42,.56,.71)*area*ridge*logo.w;
   }
   float dither=hash(gl_FragCoord.xy)-.5;
  float grain=hash(floor((vLocal.xy+float(instance)) * 360.))-.5;
  col+=tune.y*(dither*.026+grain*.037);
  col*=tune.w;
  result=vec4(col,1.);
 }`
 function drawKit(canvas){
  const g=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:false,depth:true,powerPreference:'low-power'})
  if(!g)throw new Error('WebGL2')
  const program=g.createProgram()
  for(const [kind,source] of [[g.VERTEX_SHADER,vertex],[g.FRAGMENT_SHADER,fragment]]){
    const sh=g.createShader(kind)
    g.shaderSource(sh,source)
    g.compileShader(sh)
    if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(sh))
    g.attachShader(program,sh)
    g.deleteShader(sh)
  }
  g.linkProgram(program)
  if(!g.getProgramParameter(program,g.LINK_STATUS))throw new Error(g.getProgramInfoLog(program))
  g.useProgram(program)
  const buffer=g.createBuffer(),inds=g.createBuffer()
  g.bindBuffer(g.ARRAY_BUFFER,buffer);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,inds)
  for(let i=0;i<2;i++){
    g.enableVertexAttribArray(i)
    g.vertexAttribPointer(i,3,g.FLOAT,false,24,i*12)
  }
  const badge=document.createElement('canvas')
  badge.width=512;badge.height=256
  const ink=badge.getContext('2d')
  ink.fillStyle='black';ink.fillRect(0,0,512,256)
  ink.fillStyle='white';ink.translate(27,8);ink.scale(6,6)
  ink.fill(new Path2D('M0 0H10V15.8L23.8 0H36.3L19.6 18.9 36.6 40H23.3L10 23.1V40H0ZM35.2 0H44.2L55.8 20.7 67.1 0H76.4V40H66.7V18.8L56.8 36.1H54.5L44.9 18.8V40H35.2Z'))
  const emb=g.createTexture()
  g.bindTexture(g.TEXTURE_2D,emb)
  g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,badge)
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE)
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE)
  g.generateMipmap(g.TEXTURE_2D)
  const u=Object.fromEntries(['A','B','C','D','size','tune','lens','stamp','logo','studio'].map(name=>[name,g.getUniformLocation(program,name)]))
  g.enable(g.DEPTH_TEST)
  g.enable(g.CULL_FACE)
  g.clearColor(0,0,0,0)
  const A=new Float32Array(count*3),B=A.slice(),C=B.slice(),D=B.slice()
  let key='',length=0
  return function paint({size=[1.26,1,.028,.066],lens=16,view=2.52,rx=.54,ry=-.5,rz=-.35,tw=2.35,dy=.168,radius=1.84,offset=0,style=0,ripple=0,amount=1,spin=0,bend=0,stamp=-5,logo=[0,0,.8,.82],tune=[.35,.83,.88,1],shift=[0,0],studio=[0,0,0],wind=0}={}){
    const skey=size.join('_')
    if(skey!==key){
      const shape=makeSheet(...size)
      g.bufferData(g.ARRAY_BUFFER,shape.vertices,g.STATIC_DRAW)
      g.bufferData(g.ELEMENT_ARRAY_BUFFER,shape.indices,g.STATIC_DRAW)
      key=skey;length=shape.indices.length
    }
    const cx=cos(rx),sx=sin(rx),cy=cos(ry),sy=sin(ry),cz=cos(rz),sz=sin(rz)
    function spinVector(x,y,z){
      const x1=cy*x+sy*z,z1=-sy*x+cy*z
      const y2=y*cx-z1*sx,z2=y*sx+z1*cx
      return [x1*cz-y2*sz,x1*sz+y2*cz,z2]
    }
    for(let i=0;i<count;i++){
      const t=i/(count-1),k=t-.5
      let x,y,z,a,b,d
      const lag=wind*(.5-t)
      const f=tw*k*(amount+lag)+spin+ripple*sin(t*4.51+offset)
      if(style===0||style===2){
        x=bend*sin(2*PI*k);y=dy*(count-1)*k;z=0
        a=[cos(f),0,-sin(f)]
        b=[-sin(f),0,-cos(f)]
        d=[0,1,0]
      }else if(style===1||style===3){
        const ca=cos(f),sa=sin(f),tilt=bend*k
        x=radius*sa;y=dy*17*k;z=radius*(ca-.5)
        a=[sa*cos(tilt),sin(tilt),ca*cos(tilt)]
        b=[-sa*sin(tilt),cos(tilt),-ca*sin(tilt)]
        d=[-ca,0,sa]
      }
      A.set(spinVector(...a),i*3)
      B.set(spinVector(...b),i*3)
      D.set(spinVector(...d),i*3)
      const centre=spinVector(x,y,z)
      centre[0]+=shift[0];centre[1]+=shift[1]
      C.set(centre,i*3)
    }
    g.viewport(0,0,canvas.width,canvas.height)
    g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT)
    g.uniform3fv(u.A,A);g.uniform3fv(u.B,B);g.uniform3fv(u.C,C);g.uniform3fv(u.D,D)
    g.uniform4fv(u.size,size);g.uniform4fv(u.logo,logo);g.uniform4fv(u.tune,tune)
    g.uniform3f(u.lens,view*canvas.width/canvas.height,view,lens)
    g.uniform1f(u.stamp,stamp);g.uniform3fv(u.studio,studio)
    g.drawElementsInstanced(g.TRIANGLES,length,g.UNSIGNED_SHORT,0,count)
  }
 }
 return drawKit
})()

