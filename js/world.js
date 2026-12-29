/* Renderer, Earth + atmosphere, deep sky, smoke, engine plumes, guide lines and the final HDR pass.
   World axes at the launch site: x east, y up, z south. Lengths in metres on the CPU, kilometres inside the Earth shader. */
const WORLD=(()=>{
const T=THREE,R=PH.RE,TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const SUN=new T.Vector3(.5,.5,.72).normalize(),SUN0=SUN.clone(),MOON=new T.Vector3(.5,.42,-.75).normalize(),LIGHT=2.7;
const qs=new URLSearchParams(location.search),testScale=+qs.get('q')||0;
let rd,cam,rt,earthQ,scale=1,W=1,H=1,mips=[],quad,qcam=new T.OrthographicCamera(-1,1,1,-1,0,1),qscene=new T.Scene();
const lineScene=new T.Scene(),lineM=[];
const VS=`out vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const sm=(fs,u,o={})=>new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:o.vs||VS,fragmentShader:'precision highp float;'+(o.vs?'':'in vec2 vUv;')+(o.out||'out vec4 o;')+fs,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false,...o.m});
const pass=(m,target)=>{quad.material=m;rd.setRenderTarget(target);rd.render(qscene,qcam)};

/* ── deep sky: stars, Milky Way, nebulas and galaxies, painted once into a panorama */
const skyFS=`uniform vec4 uTile;
float h1(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.52;}return s;}
vec3 stars(vec3 d,float n,float dens,float sz){vec3 p=d*n,i=floor(p),c=vec3(0);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 q=i+vec3(x,y,z),r=h3(q);if(h1(q+7.7)>dens)continue;vec3 s=normalize(q+r);float a=length(d-s)*n;float m=pow(h1(q+3.3),9.);float g=exp(-a*a/(sz*sz*(.5+m)));vec3 t=mix(vec3(1.,.72,.5),mix(vec3(1),vec3(.62,.76,1.),smoothstep(.5,1.,r.y)),smoothstep(0.,.5,r.y));c+=t*g*(.18+4.*m);}return c;}
void bas(vec3 c,float rot,out vec3 u,out vec3 v){u=normalize(cross(c,abs(c.y)<.9?vec3(0,1,0):vec3(1,0,0)));v=cross(c,u);float a=cos(rot),b=sin(rot);vec3 t=u*a+v*b;v=v*a-u*b;u=t;}
vec3 nebula(vec3 d,vec3 c,float r,float s,vec3 A,vec3 B,vec3 C){c=normalize(c);float k=dot(d,c);if(k<.4)return vec3(0);vec3 u,v;bas(c,s,u,v);vec2 q=vec2(dot(d,u),dot(d,v)*1.25)/(r*k);float e=1.-length(q);if(e<-.6)return vec3(0);vec3 p=d*(3.1/r)+s*9.;vec3 w=vec3(fbm(p),fbm(p+5.2),fbm(p+9.7))-.5;float n=fbm(p*1.3+w*2.6),f=fbm(p*2.4+w*3.4+3.),du=fbm(p*1.9+w*4.2+21.);
 float m=smoothstep(-.35,.75,e+(w.x)*1.1);float g=pow(smoothstep(.34,.82,n),1.5)*m,fil=pow(smoothstep(.42,.72,f),3.)*m;vec3 col=mix(A,B,smoothstep(.38,.6,fbm(p*.8+w*1.6+40.)))*g*.62+C*fil*.55*g+C*pow(max(e,0.),3.)*.12;return col*(1.-.86*smoothstep(.5,.62,du)*smoothstep(1.,.2,e));}
vec3 galaxy(vec3 d,vec3 c,float r,float rot,float tilt,float arms,float wind,vec3 A,vec3 B){c=normalize(c);float k=dot(d,c);if(k<.8)return vec3(0);vec3 u,v;bas(c,rot,u,v);vec2 q=vec2(dot(d,u),dot(d,v))/r;float qr=length(q);if(qr>1.6)return vec3(0);vec2 g=vec2(q.x,q.y/tilt);float l=length(g),a=atan(g.y,g.x);
 vec3 np=vec3(g*7.,arms*3.);float n=fbm(np),n2=fbm(np*3.1+8.);float sp=arms>0.?pow(.5+.5*cos(arms*a-wind*log(l+.05)+(n-.5)*3.2),1.7):.6;float disc=exp(-l*3.3)*smoothstep(1.35,.5,l);vec3 col=mix(A,B,smoothstep(.05,.5,l))*disc*(.25+1.9*sp*(.35+n2))*1.25;col+=vec3(1.,.36,.5)*pow(sp,3.)*smoothstep(.62,.75,n2)*disc*1.6;float dust=arms>0.?smoothstep(.5,.9,.5+.5*cos(arms*a-wind*log(l+.05)+1.25+(n-.5)*3.))*smoothstep(.08,.25,l):0.;col*=1.-.62*dust;
 float b=length(vec2(q.x,q.y/max(tilt,.62)));col+=vec3(1.,.84,.62)*(exp(-b*13.)*2.2+exp(-b*5.)*.25);if(arms==0.)col*=1.-.9*smoothstep(.05,.015,abs(q.y+.02+(n-.5)*.02))*smoothstep(1.1,.25,abs(q.x));return col;}
void main(){vec2 uv=uTile.xy+vUv*uTile.zw;float lo=(uv.x-.5)*6.2831853,la=(uv.y-.5)*3.14159265;vec3 d=vec3(cos(la)*cos(lo),sin(la),cos(la)*sin(lo));
 vec3 c=stars(d,46.,.16,.03)*1.3+stars(d,110.,.2,.055)*.42+stars(d,230.,.3,.11)*.2;
 vec3 mn=normalize(vec3(.35,.62,.7));float b=dot(d,mn);vec3 w=vec3(fbm(d*3.),fbm(d*3.+7.),fbm(d*3.+13.))-.5;float band=exp(-pow((b+w.x*.16)*4.4,2.)),core=pow(max(dot(d,normalize(vec3(.86,-.5,0.))),0.),3.);
 float dust=smoothstep(.44,.66,fbm(d*5.+w*3.))*exp(-pow((b+w.y*.12)*9.,2.));vec3 mw=mix(vec3(.34,.42,.62),vec3(.95,.74,.52),core)*band*(.09+.2*core)*(.45+1.1*fbm(d*8.+w*2.));c+=mw*(1.-.85*dust)+stars(d,320.,.5*band,.14)*.2*band*(1.-.7*dust);
 c+=nebula(d,vec3(.35,.34,-.86),.42,1.3,vec3(.95,.18,.3),vec3(.1,.42,.62),vec3(1.,.72,.5));
 c+=nebula(d,vec3(.93,.16,-.42),.36,2.7,vec3(.9,.34,.12),vec3(.16,.5,.58),vec3(1.,.86,.62));
 c+=nebula(d,vec3(-.6,.3,-.74),.38,4.1,vec3(.2,.3,.95),vec3(.72,.16,.5),vec3(.75,.86,1.));
 c+=nebula(d,vec3(.1,-.62,-.78),.4,5.9,vec3(.95,.25,.2),vec3(.5,.14,.55),vec3(1.,.62,.6));
 c+=nebula(d,vec3(-.93,-.2,.3),.44,7.3,vec3(.08,.5,.5),vec3(.85,.2,.32),vec3(.8,1.,.9));
 c+=nebula(d,vec3(.3,.2,.93),.36,8.8,vec3(.85,.2,.4),vec3(.15,.3,.85),vec3(1.,.8,.7));
 c+=nebula(d,vec3(.72,-.68,.12),.38,3.4,vec3(.2,.45,.8),vec3(.9,.35,.2),vec3(.9,.9,1.));
 c+=galaxy(d,vec3(-.05,.2,-.98),.15,.5,.42,2.,5.2,vec3(1.,.82,.62),vec3(.5,.66,1.));
 c+=galaxy(d,vec3(.72,.33,-.6),.085,1.1,.86,2.,6.4,vec3(1.,.8,.6),vec3(.55,.7,1.));
 c+=galaxy(d,vec3(.62,-.12,-.77),.1,-.35,.17,0.,0.,vec3(1.,.8,.55),vec3(.9,.66,.5));
 c+=galaxy(d,vec3(-.86,.06,-.5),.12,2.2,.6,3.,5.,vec3(1.,.8,.6),vec3(.6,.6,1.));
 c+=galaxy(d,vec3(.96,-.24,.14),.13,.9,.5,2.,5.6,vec3(1.,.82,.6),vec3(.5,.7,1.));
 c+=galaxy(d,vec3(-.4,-.55,-.73),.1,1.7,.75,2.,6.,vec3(1.,.8,.6),vec3(.6,.72,1.));
 c+=galaxy(d,vec3(-.5,.3,.8),.13,.2,.36,2.,5.,vec3(1.,.82,.62),vec3(.55,.68,1.));
 c+=galaxy(d,vec3(.5,-.6,.62),.11,2.6,.8,4.,4.5,vec3(1.,.8,.6),vec3(.6,.7,1.));
 for(int i=0;i<26;i++){vec3 r=h3(vec3(float(i)*3.7,2.,9.))*2.-1.;c+=galaxy(d,r,.012+.014*h1(r),r.x*9.,.3+.6*abs(r.y),2.,5.,vec3(1.,.8,.6),vec3(.6,.7,1.))*.7;}
 o=vec4(c,1.);}`;

/* ── Earth, ocean, clouds, atmosphere, sun and moon in one full-screen pass */
/* The Earth is drawn in two steps. The air and the clouds are soft, so AIR works them out in a small picture: light the air
   adds (rgb) + is it ground (a), and what it lets through (rgb) + cloud shadow (a). GROUND then draws land, sea and stars at
   full size, and only where nothing else is in front of them. */
const earthLib=`uniform vec3 uCam,uUp,uSun,uMoon,uF,uR,uU;uniform float uH,uT,uStar,uCl;uniform vec2 uTan;uniform sampler2D tE,tM,tS,tN;uniform mat3 uG;
const float R=640.,RT=R+60.,SE=${LIGHT.toFixed(2)};const vec3 BR=vec3(5.8,13.5,33.1)*1.55e-3;const float BM=6.5e-3,HR=5.,HM=1.3;
float sph(float b,float c){float D=b*b-c;if(D<0.||b>0.)return -1.;return c/(-b+sqrt(D));}
float air(float mu){return mu>0.?1./(mu+.1*exp(-9.*mu)):10.+900.*mu*mu;}
vec3 sunT(float h,float mu){float a=air(mu);return exp(-(BR*HR*exp(-h/HR)+BM*1.1*HM*exp(-h/HM))*a);}
vec4 n4(vec2 p){return texture(tN,p);}
vec2 geoUv(vec3 n){vec3 g=uG*n;return vec2(atan(-g.z,g.x)/6.2831853+.5,asin(clamp(g.y,-1.,1.))/3.14159265+.5);}
float cloudD(vec3 p,vec3 n,vec2 uv,vec2 dx,vec2 dy){float near=(1.-smoothstep(120.,260.,length(p.xz)))*step(0.,n.y);float g=textureGrad(tM,uv,dx,dy).r;vec2 q=uv*vec2(2.,1.);float d1=textureGrad(tN,q*46.,dx*vec2(92.,46.),dy*vec2(92.,46.)).r,d2=textureGrad(tN,q*230.+.3,dx*vec2(460.,230.),dy*vec2(460.,230.)).g;float a=smoothstep(.08,.85,g*(.55+.9*d1)+(d2-.5)*.35*g*2.);
 vec2 s=p.xz*.011+vec2(uT*.00012,0.);float c=n4(s).r*.62+n4(s*3.7+.4).g*.27+n4(s*15.).b*.13;float l=smoothstep(.55,.74,c)*.95;return clamp(mix(a,max(l,a*.0),near),0.,1.);}
`,groundLib=`uniform sampler2D tA,tB;
vec3 ground(vec3 p,vec3 n,vec3 d,float t,vec2 uv,vec2 dx,vec2 dy,out float wat){wat=0.;float ds=length(p.xz),w=n.y>0.&&ds<30.?1.-smoothstep(10.,24.,ds+n4(p.xz*.02).r*10.-5.):0.;vec3 far=vec3(0);
 if(w<.999){far=textureGrad(tE,uv,dx,dy).rgb;float det=textureGrad(tN,uv*vec2(400.,200.),dx*vec2(400.,200.),dy*vec2(400.,200.)).r;vec4 m=textureGrad(tM,uv,dx,dy);wat=smoothstep(.35,.65,m.b);far=mix(far*(.7+.75*det)*1.25,far*vec3(.62,.8,.95)+vec3(0.,.004,.008),wat);
 /* close to the ground anywhere on Earth: fields, woods and dry patches */
 float nr=smoothstep(14.,.8,t)*(1.-wat);if(nr>0.){vec2 q=uv*vec2(4021.,2010.);vec4 b=n4(q*.31),c=n4(q*2.3),e=n4(q*9.);vec3 g=far*(.5+(b.r*.5+c.g*.35+e.r*.3)*.9);g=mix(g,far*vec3(.5,.64,.42),smoothstep(.54,.62,c.b*.6+e.b*.4)*.7);g=mix(g,far*vec3(1.35,1.2,.9),smoothstep(.6,.68,b.g*.7+c.r*.3)*.6);far=mix(far,g,nr);}}
 if(w>0.){vec2 q=p.xz;vec4 a=n4(q*.045),b=n4(q*.31+.2),c=n4(q*2.3+.7),e=n4(q*17.),f=n4(q*83.+.1);
  float coast=1.15+(a.g-.5)*1.4*smoothstep(1.,5.,abs(q.y))+(b.r-.5)*.12+sin(q.y*.7)*.12;float s=q.x-coast+(c.r-.5)*.015;float lag=smoothstep(.6,.64,a.r+.12*(b.g-.5)+.03*(c.g-.5))*smoothstep(.75,1.4,ds);
  float veg=b.r*.5+c.g*.35+e.r*.3;vec3 grass=mix(vec3(.105,.12,.036),vec3(.21,.2,.075),smoothstep(.35,.75,veg));vec3 scrub=mix(vec3(.022,.04,.012),vec3(.05,.075,.022),e.g);vec3 l=mix(grass,scrub,smoothstep(.5,.6,b.b*.6+c.b*.3+e.b*.16)*smoothstep(.12,.32,ds));float y=t<.35?n4(q*390.).r:.5;l*=.42+.75*f.r+.5*mix(y,.5,smoothstep(.05,.35,t))+.3*(e.r-.5);
  l=mix(l,vec3(.42,.36,.26)*(.75+.5*f.g),smoothstep(-.075,-.045,s+(e.b-.5)*.03));l=mix(l,vec3(.25,.2,.14),smoothstep(-.012,-.004,s));float sea=max(smoothstep(-.004,.003,s),lag);vec3 water=mix(mix(vec3(.03,.13,.14),vec3(.006,.045,.09),smoothstep(0.,1.2,s)),vec3(.02,.045,.04),lag*step(s,0.));
  float fo=0.;if(s>=0.&&s<.6)fo=smoothstep(.62,.8,n4(q*vec2(9.,3.)+vec2(uT*.012,0.)).r+.35*exp(-abs(s-.02-.012*sin(uT*.4+q.y*7.))*70.))*exp(-max(s,0.)*16.)*step(0.,s);water+=fo*.7;vec3 lc=mix(l,water,sea);far=mix(far,lc,w);wat=mix(wat,sea,w);}
 return far;}
`,groundFS=`/* rolling waves: slope in x and y, height in z. Short ones fade out first with distance */
vec3 wave(vec2 p,float t){vec3 o=vec3(0);for(int i=0;i<6;i++){float f=float(i),L=96.*pow(.6,f),k=6.2831853/L,a=2.5+f*1.9+sin(f*4.3)*.9,A=L*.0125;vec2 e=vec2(cos(a*.35+2.6),sin(a*.9)*.75);e=normalize(e);float s=k*dot(e,p)-sqrt(9.8*k)*uT*1.05,w=A*exp(-t*62./L),c=sin(s);o+=vec3(e*w*k*cos(s)*(1.+.5*c),w*(c+.28*cos(2.*s)));}return o;}
void main(){vec2 sc=vUv*2.-1.;vec3 d=normalize(uF+uR*sc.x*uTan.x+uU*sc.y*uTan.y);float mu=dot(uUp,d),b=(R+uH)*mu;
 float tg=sph(b,uH*(2.*R+uH));float tb=tg>0.?tg:max(-b,0.);vec3 p=uCam+d*tb,n=normalize(p+vec3(0.,R,0.));vec2 uv=geoUv(n),dx=dFdx(uv),dy=dFdy(uv);dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);if(tg<0.){dx=dy=vec2(.0005);}dx=clamp(dx,-.02,.02);dy=clamp(dy,-.02,.02);
 /* the air from the small picture, taken only from points on the same side of the horizon */
 vec2 ap=vUv*vec2(textureSize(tA,0))-.5,af=fract(ap);ivec2 ai=ivec2(floor(ap)),am=textureSize(tA,0)-1;float own=tg>0.?1.:0.;float ws=0.,sh=0.;vec3 tr=vec3(0),acc=vec3(0);
 for(int i=0;i<4;i++){ivec2 k=ivec2(i&1,i>>1),c=clamp(ai+k,ivec2(0),am);vec4 x=texelFetch(tA,c,0),y=texelFetch(tB,c,0);vec2 q=mix(1.-af,af,vec2(k));float w=(q.x*q.y+1e-4)*(abs(x.a-own)<.5?1.:1e-4);acc+=x.rgb*w;tr+=y.rgb*w;sh+=y.a*w;ws+=w;}
 acc/=ws;tr/=ws;sh/=ws;
 /* what lies behind the air */
 vec3 bg=vec3(0);float sd=dot(d,uSun);
 if(tg>0.){float nl=dot(n,uSun),wat;vec3 al=ground(p,n,d,tg,uv,dx,dy,wat);vec3 st=sunT(0.,nl);vec3 amb=vec3(.2,.31,.5)*.62*smoothstep(-.14,.35,nl);bg=al*(SE*max(nl,0.)*st*sh+amb);
  if(wat>.01){vec2 q=length(p.xz)<60.&&n.y>0.?p.xz:uv*vec2(4021.,2010.);float far=smoothstep(.5,30.,tg);vec4 w1=n4(q*3.1+uT*.004),w2=n4(q*13.-uT*.011);vec3 sea=vec3(0);if(tg<14.){sea=wave(q*1000.+(n4(q*1.9).rg-.5)*46.,tg)*mix(.55,1.35,n4(q*.13+uT*.0004).r);}vec3 wn=normalize(n+vec3(w1.r-w1.g+(w2.r-w2.g)*.6,0.,w1.b-w1.g+(w2.b-w2.r)*.6)*mix(.28,.03,far)*(.12+.88*exp(-tg*.45))-vec3(sea.x,0.,sea.y)*1.15);float fr=.02+.98*pow(1.-max(dot(-d,wn),0.),5.);vec3 rf=reflect(d,wn);float gl=pow(max(dot(rf,uSun),0.),mix(420.,70.,far));bg=mix(bg,mix(bg,vec3(.3,.46,.7)*smoothstep(-.1,.4,nl),min(fr,.6)),wat);bg+=wat*st*sh*SE*gl*mix(5.,.55,far)*smoothstep(0.,.1,nl);
   /* light through the crests, and white caps */float day=smoothstep(-.05,.35,nl),cr=sea.z+(w2.b-.5)*.9;bg+=wat*vec3(.012,.085,.08)*smoothstep(.1,2.2,cr)*day*st;float caps=wat*smoothstep(1.35,2.1,cr+(w1.g-.5)*1.2);if(caps>0.)caps*=smoothstep(.42,.6,n4(q*41.+uT*.01).r);bg=mix(bg,vec3(.8,.86,.9)*(SE*max(nl,0.)*st*sh*.75+vec3(.2,.28,.4)*day),caps*.85);}
  if(nl<.07){float city=textureGrad(tM,uv,dx,dy).g;float k=smoothstep(26.,1.,tg);vec2 q=uv*vec2(4021.,2010.);vec4 a=n4(q*26.),b=n4(q*1.7);city*=mix(1.,smoothstep(.58,.74,a.r*.75+a.g*.35)*(.4+b.r)*.9+.05*b.g,k);bg+=vec3(1.,.6,.26)*pow(city,1.3)*2.2*smoothstep(.06,-.12,nl);}
 }else{vec2 suv=vec2(atan(d.z,d.x)/6.2831853+.5,asin(clamp(d.y,-1.,1.))/3.14159265+.5);bg=textureLod(tS,suv,0.).rgb*uStar;
  float md=dot(d,uMoon);if(md>.99965){vec3 u=normalize(cross(uMoon,vec3(0,1,0))),v=cross(u,uMoon);vec2 q=vec2(dot(d,u),dot(d,v))/.0262;float r2=dot(q,q);if(r2<1.){vec3 mn=normalize(u*q.x+v*q.y-uMoon*sqrt(1.-r2));float cr=n4(q*.11+.3).r*.6+n4(q*.45).g*.4;bg=vec3(.92,.9,.86)*mix(.32,1.,smoothstep(.36,.6,cr))*(1.6*max(dot(mn,normalize(uSun+vec3(0.,.2,.6))),0.)+.01)*smoothstep(1.,.96,r2);}}
  bg+=vec3(1.,.95,.86)*(smoothstep(.99988,.99994,sd)*90.+pow(max(sd,0.),1800.)*3.+pow(max(sd,0.),160.)*.22);}
 float day=dot(acc,vec3(.3,.5,.2));if(tg<0.)bg*=mix(1.,exp(-day*16.),step(sd,.9985));o=vec4(acc+tr*bg,1.);}`,
airFS=`void main(){vec2 sc=vUv*2.-1.;vec3 d=normalize(uF+uR*sc.x*uTan.x+uU*sc.y*uTan.y);float mu=dot(uUp,d),b=(R+uH)*mu;
 float tg=sph(b,uH*(2.*R+uH));float tb=tg>0.?tg:max(-b,0.);vec3 p=uCam+d*tb,n=normalize(p+vec3(0.,R,0.));vec2 uv=geoUv(n),dx=dFdx(uv),dy=dFdy(uv);dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);if(tg<0.){dx=dy=vec2(.0005);}dx=clamp(dx,-.02,.02);dy=clamp(dy,-.02,.02);
 float sd=dot(d,uSun),sh=1.;if(tg>0.)sh=1.-.6*uCl*cloudD(p+uSun*4.,n,uv+vec2(.0004,.0004),dx*2.,dy*2.);
 /* cloud layer */
 float hc=uH-3.2,cc=hc*(2.*R+uH+3.2),tc=-1.;if(hc>0.)tc=sph(b,cc);else if(tg<0.)tc=-b+sqrt(b*b-cc);vec3 ccol=vec3(0);float ca=0.;
 {vec3 q=uCam+d*max(tc,0.),m=normalize(q+vec3(0.,R,0.));vec2 cu=geoUv(m);vec2 cx=dFdx(cu),cy=dFdy(cu);cx.x-=floor(cx.x+.5);cy.x-=floor(cy.x+.5);cx=clamp(cx,-.02,.02);cy=clamp(cy,-.02,.02);if(tc>0.&&uCl>0.){ca=cloudD(q,m,cu,cx,cy);float s2=cloudD(q+uSun*1.6,m,cu+vec2(.0005,.0003),cx,cy);float ml=dot(m,uSun);ccol=sunT(3.,ml)*SE*smoothstep(-.06,.5,ml)*(1.05-.5*s2*ca)*(hc>0.?.92:.62)+vec3(.24,.32,.45)*.7*smoothstep(-.14,.35,ml);ca*=uCl*smoothstep(0.,1.1,tc)*(hc>0.?1.:exp(-tc*.016));ca*=.94;}}
 /* march through the air */
 float t0=0.,t1;float ct=(uH-60.)*(2.*R+uH+60.);bool in_=true;if(uH>60.){t0=sph(b,ct);in_=t0>0.;}t1=tg>0.?tg:-b+sqrt(max(b*b-ct,0.));vec3 acc=vec3(0),tr=vec3(1);bool cd=ca<=0.;
 if(in_){float e=mix(2.2,1.,smoothstep(15.,60.,uH)),jit=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float pr=.75*.0796*(1.+sd*sd),g=.76,pm=.0796*(1.-g*g)/pow(1.+g*g-2.*g*sd,1.5);const int N=15;float pv=t0;for(int i=0;i<N;i++){float x=(float(i)+.56+.18*jit)/float(N);float t=t0+(t1-t0)*pow(x,e),nx=t0+(t1-t0)*pow(float(i+1)/float(N),e),dt=nx-pv;pv=nx;
   if(!cd&&t>tc){acc+=tr*ccol*ca;tr*=1.-ca;cd=true;}
   float h=sqrt(max((R+uH)*(R+uH)+t*t+2.*b*t,0.))-R;float ml=((R+uH)*dot(uUp,uSun)+t*sd)/(R+h);float rr=exp(-max(h,0.)/HR),mm=exp(-max(h,0.)/HM);vec3 se=BR*rr+BM*mm;vec3 st=sunT(max(h,0.),ml+sqrt(max(h,0.)*2./R)*.9);vec3 ins=((BR*rr*pr+BM*mm*pm)*st*13.*SE/2.7*1.55+BR*rr*vec3(.055,.06,.065)*smoothstep(-.2,.3,ml)*SE*1.15);vec3 q=exp(-se*dt);ins*=mix(1.,.5,smoothstep(25.,140.,uH)*(tg>0.?1.:.35));acc+=tr*ins*(1.-q)/max(se,1e-7)*1.;tr*=q;}}
 if(!cd&&ca>0.){acc+=tr*ccol*ca;tr*=1.-ca;}
 o=vec4(min(acc,vec3(6e4)),tg>0.?1.:0.);o1=vec4(tr,sh);}`;

const U={uCam:{value:new T.Vector3},uUp:{value:new T.Vector3(0,1,0)},uSun:{value:SUN},uMoon:{value:MOON},uF:{value:new T.Vector3},uR:{value:new T.Vector3},uU:{value:new T.Vector3},uH:{value:0},uT:{value:0},uStar:{value:.8},uCl:{value:1},uTan:{value:new T.Vector2},uAir:{value:new T.Vector2(1,1)},tE:{value:null},tM:{value:null},tS:{value:null},tN:{value:null},uG:{value:new T.Matrix3},tA:{value:null},tB:{value:null}};
{const la=28.55*PH.D,lo=-80.75*PH.D,cl=Math.cos(la),sl=Math.sin(la),co=Math.cos(lo),so=Math.sin(lo);/* geographic frame: x at lon 0, y north pole, −z at 90°E */
 const up=[cl*co,sl,-cl*so],ea=[-so,0,-co],no=[-sl*co,cl,sl*so];U.uG.value.set(ea[0],up[0],-no[0],ea[1],up[1],-no[1],ea[2],up[2],-no[2])}
/* turn the globe so that a place on Earth sits under the launch pad */
const setPlace=(a,b)=>{const la=a*PH.D,lo=b*PH.D,cl=Math.cos(la),sl=Math.sin(la),co=Math.cos(lo),so=Math.sin(lo),up=[cl*co,sl,-cl*so],ea=[-so,0,-co],no=[-sl*co,cl,sl*so];U.uG.value.set(ea[0],up[0],-no[0],ea[1],up[1],-no[1],ea[2],up[2],-no[2])};
let earthM,airM,airT,skyT,skyM,skyI=0;const SKY=qs.has('q')&&!qs.has('sky')?[1536,768]:[4096,2048],TILES=16;

/* ── bloom and tone mapping */
const down=sm(`uniform sampler2D t;uniform vec2 px;vec3 ok(vec3 c){return any(isnan(c))||any(greaterThan(abs(c),vec3(1500)))?vec3(0):clamp(c,vec3(0),vec3(400));}void main(){vec3 c=ok(texture(t,vUv).rgb)*4.;for(int i=0;i<4;i++){vec2 s=vec2(i%2==0?-1.:1.,i<2?-1.:1.);c+=ok(texture(t,vUv+s*px).rgb);}o=vec4(min(c/8.,vec3(60.)),1.);}`,{t:{value:null},px:{value:new T.Vector2}});
const upM=sm(`uniform sampler2D t;uniform vec2 px;uniform float k;void main(){vec3 c=vec3(0);for(int i=0;i<4;i++){vec2 s=vec2(i%2==0?-1.:1.,i<2?-1.:1.);c+=texture(t,vUv+s*px).rgb*2.;}c+=texture(t,vUv+vec2(px.x*2.,0)).rgb+texture(t,vUv-vec2(px.x*2.,0)).rgb+texture(t,vUv+vec2(0,px.y*2.)).rgb+texture(t,vUv-vec2(0,px.y*2.)).rgb;o=vec4(c/12.*k,1.);}`,{t:{value:null},px:{value:new T.Vector2},k:{value:1}},{m:{blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,transparent:true}});
const comp=sm(`uniform sampler2D t,b;uniform float ex,ti;vec3 aces(vec3 v){v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v;v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.432951)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*v,0.,1.);}
void main(){vec3 c=texture(t,vUv).rgb;if(any(isnan(c))||any(greaterThan(abs(c),vec3(1500))))c=vec3(0);c+=texture(b,vUv).rgb*.045;vec2 q=vUv-.5;c*=ex*(1.-dot(q,q)*.45);c=aces(c*1.15);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));float n=fract(sin(dot(gl_FragCoord.xy+ti,vec2(12.9898,78.233)))*43758.5453);o=vec4(c+(n-.5)/160.,1.);}`,{t:{value:null},b:{value:null},ex:{value:1},ti:{value:0}});

/* Tablets and phones have very fine screens: a pixel budget keeps the picture sharp without drawing more than can be seen */
const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1,BUDGET=touch?1.9e6:3.6e6,AA=qs.has('q')&&!qs.has('aa')?0:4,AIR=touch?.42:.5;
const size=()=>{W=innerWidth;H=innerHeight;const pr=testScale||Math.min(devicePixelRatio||1,1.75,Math.max(.8,Math.sqrt(BUDGET/(W*H))))*scale;rd.setPixelRatio(pr);rd.setSize(W,H,false);const w=Math.max(2,W*pr|0),h=Math.max(2,H*pr|0),o={type:T.HalfFloatType,depthBuffer:false};rt?.dispose();airT?.dispose();mips.forEach(m=>m.dispose());rt=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:AA});
 airT=new T.WebGLMultipleRenderTargets(Math.ceil(w*AIR),Math.ceil(h*AIR),2,{...o,minFilter:T.NearestFilter,magFilter:T.NearestFilter});U.uAir.value.set(airT.width/w,airT.height/h);U.tA.value=airT.texture[0];U.tB.value=airT.texture[1];mips=[];for(let i=1;i<=6;i++)mips.push(new T.WebGLRenderTarget(Math.max(2,w>>i),Math.max(2,h>>i),o));cam.aspect=W/H;cam.updateProjectionMatrix()};

const init=(cv,imgs)=>{rd=new T.WebGLRenderer({canvas:cv,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});rd.outputColorSpace=T.LinearSRGBColorSpace;rd.toneMapping=T.NoToneMapping;rd.debug.checkShaderErrors=!!window.__test;/* asking for errors makes the game wait for every shader */rd.shadowMap.enabled=true;rd.shadowMap.autoUpdate=false;rd.shadowMap.type=T.PCFSoftShadowMap;rd.autoClear=false;
 rd.getContext().getExtension('EXT_color_buffer_float');cam=new T.PerspectiveCamera(42,1,1,1e5);quad=new T.Mesh(new T.PlaneGeometry(2,2));quad.frustumCulled=false;qscene.add(quad);
 const mkT=(im,srgb)=>{const t=new T.Texture(im);t.wrapS=T.RepeatWrapping;t.anisotropy=touch?4:8;if(srgb)t.colorSpace=T.SRGBColorSpace;t.flipY=!(typeof ImageBitmap!=='undefined'&&im instanceof ImageBitmap);t.needsUpdate=true;return t};
 U.tE.value=mkT(imgs[0],true);U.tM.value=mkT(imgs[1]);U.tN.value=MODELS.noiseTex(256,(d,n)=>{for(let k=0;k<4;k++){const l=MODELS.layers(n,[4,8,16,32,64]);let a=1,b=0;for(const v of l){a=Math.min(a,v);b=Math.max(b,v)}for(let i=0;i<n*n;i++)d[i*4+k]=k===3?255:(l[i]-a)/(b-a)*255}});U.tN.value.anisotropy=touch?2:16;
 skyT=new T.WebGLRenderTarget(SKY[0],SKY[1],{type:T.HalfFloatType,depthBuffer:false,wrapS:T.RepeatWrapping});U.tS.value=skyT.texture;skyM=sm(skyFS,{uTile:{value:new T.Vector4}});airM=sm(earthLib+airFS,U,{out:'layout(location=0) out vec4 o;layout(location=1) out vec4 o1;'});
 earthM=sm(earthLib+groundLib+groundFS,U,{vs:'out vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,1.,1.);}',out:'in vec2 vUv;out vec4 o;',m:{depthTest:true}});earthQ=new T.Mesh(quad.geometry,earthM);earthQ.frustumCulled=false;lineScene.add(earthQ);size()};
/* paint one tile of the deep sky per frame, so no frame is slow */
const skyStep=()=>{if(skyI>=TILES)return true;const x=skyI%4,y=skyI>>2;skyM.uniforms.uTile.value.set(x/4,y/4,.25,.25);skyT.viewport.set(x*SKY[0]/4,y*SKY[1]/4,SKY[0]/4,SKY[1]/4);skyT.scissor.copy(skyT.viewport);skyT.scissorTest=true;pass(skyM,skyT);skyI++;return false};

/* environment light for reflections: a simple sky, sun and ground */
const makeEnv=(kind)=>{const pm=new T.PMREMGenerator(rd),s=new T.Scene();const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{s:{value:SUN}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:kind==='hangar'?`varying vec3 d;void main(){vec3 n=normalize(d);vec3 c=mix(vec3(.05,.055,.06),vec3(.16,.17,.18),smoothstep(-.4,.6,n.y));float a=atan(n.z,n.x);c+=vec3(1.,.96,.9)*9.*smoothstep(.55,.6,n.y)*smoothstep(.75,.7,n.y)*step(.55,fract(a*1.2732));c+=vec3(.75,.88,1.)*2.6*smoothstep(.5,.42,abs(n.y-.12))*smoothstep(.8,.9,n.z*1.02);c+=vec3(.75,.88,1.)*1.3*smoothstep(.55,.4,abs(n.y-.1))*smoothstep(.86,.95,abs(n.x));gl_FragColor=vec4(c,1.);}`
 :`varying vec3 d;uniform vec3 s;void main(){vec3 n=normalize(d);vec3 c=mix(vec3(.75,.88,1.05),vec3(.12,.27,.62),pow(max(n.y,0.),.5));c=mix(vec3(.17,.17,.11),c,smoothstep(-.02,.03,n.y));float k=max(dot(n,s),0.);c+=vec3(1.,.93,.8)*(pow(k,900.)*40.+pow(k,12.)*.7);gl_FragColor=vec4(c*1.1,1.);}`});
 s.add(new T.Mesh(new T.SphereGeometry(50,48,24),m));const t=pm.fromScene(s,0,.1,100).texture;pm.dispose();return t};

/* ── smoke: lit, soft, camera-facing puffs */
const N=1100;let puffs=[],pg,pm_,uid=0;
const smoke={mesh:null,init(){const c=MODELS.mk(256,256),x=c.getContext('2d'),im=x.createImageData(256,256),n=MODELS.layers(256,[4,8,16,32,64]);for(let y=0;y<256;y++)for(let i=0;i<256;i++){const u=i/127.5-1,v=y/127.5-1,r=Math.hypot(u,v),k=y*256+i,q=n[k];const a=clamp((1.06-r-(1-q)*.85)*2.3);im.data[k*4]=q*255;im.data[k*4+1]=n[(k+4)%65536]*255;im.data[k*4+2]=n[(k+1024)%65536]*255;im.data[k*4+3]=a*a*(3-2*a)*255*clamp((1-r)*5)}x.putImageData(im,0,0);const t=new T.DataTexture(im.data,256,256,T.RGBAFormat);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
  pg=new T.InstancedBufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));pg.setIndex([0,1,2,0,2,3]);for(const a of ['A','B'])pg.setAttribute('i'+a,new T.InstancedBufferAttribute(new Float32Array(N*4),4).setUsage(T.DynamicDrawUsage));
  pm_=sm(`uniform sampler2D t;uniform vec3 s;uniform float sun,amb;in vec2 q,r;in vec4 b;void main(){vec4 x=texture(t,q*.5+.5);float a=x.a*b.x;if(a<.004)discard;vec2 g=vec2(x.r-x.g,x.r-x.b)*5.;vec2 l=r+g;vec3 n=normalize(vec3(l*.95,sqrt(max(.12,1.-dot(l,l)*.7))));float d=dot(n,s)*.5+.5;vec3 base=mix(vec3(.93,.91,.88),vec3(.3,.27,.25),b.z);vec3 c=base*(sun*vec3(1.,.95,.87)*d*d*.92+amb*vec3(.62,.78,1.)*(.7+.3*n.y));c*=.72+.5*x.r;c+=vec3(1.,.36,.09)*b.y*(2.+7.*x.r*b.y);o=vec4(c*a,a);}`,
   {t:{value:t},s:{value:new T.Vector3},sun:{value:LIGHT},amb:{value:.5}},{vs:`in vec4 iA,iB;out vec2 q,r;out vec4 b;void main(){vec4 p=viewMatrix*vec4(iA.xyz,1.);float c=cos(iB.w),n=sin(iB.w);q=position.xy;r=vec2(c*q.x-n*q.y,n*q.x+c*q.y);p.xy+=r*iA.w;b=iB;gl_Position=projectionMatrix*p;}`,m:{transparent:true,depthTest:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}});
  const m=new T.Mesh(pg,pm_);m.frustumCulled=false;m.renderOrder=5;this.mesh=m},
 clear(){puffs=[]},
 /* positions in site metres; heat makes a puff glow, soot darkens it, floor keeps it above ground */
 add(o){if(puffs.length>=N)puffs.shift();puffs.push({id:++uid,x:0,y:0,z:0,vx:0,vy:0,vz:0,r:5,gr:4,l:4,t:0,a:.7,heat:0,soot:0,rot:Math.random()*TAU,vr:(Math.random()-.5)*.5,drag:.6,floor:null,...o})},
 step(dt){const o=[];for(const p of puffs){p.t+=dt;if(p.t>=p.l)continue;const k=Math.exp(-p.drag*dt);p.vx*=k;p.vy*=k;p.vz*=k;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.r+=p.gr*dt;p.gr*=Math.exp(-.25*dt);p.rot+=p.vr*dt;if(p.floor!==null&&p.y<p.floor+p.r*.45)p.y+=(p.floor+p.r*.45-p.y)*Math.min(1,dt*4);o.push(p)}puffs=o},
 draw(ox,oy,oz){const A=pg.attributes.iA,B=pg.attributes.iB,c=cam.position,f=new T.Vector3;cam.getWorldDirection(f);for(const p of puffs)p.d=(p.x-ox-c.x)*f.x+(p.y-oy-c.y)*f.y+(p.z-oz-c.z)*f.z;const q=puffs.filter(p=>p.d>-p.r).sort((a,b)=>b.d-a.d);q.forEach((p,i)=>{const k=p.t/p.l,near=clamp(p.d/(p.r*1.2));A.setXYZW(i,p.x-ox,p.y-oy,p.z-oz,p.r);B.setXYZW(i,p.a*Math.min(1,p.t*6+.15)*(1-k)*(1-k*.35)*near,p.heat*Math.exp(-p.t*2.6),p.soot,p.rot)});pg.instanceCount=q.length;A.needsUpdate=B.needsUpdate=true;pm_.uniforms.s.value.copy(SUN).transformDirection(cam.matrixWorldInverse)},get n(){return puffs.length},
 /* for the replay: save all puffs in one row of numbers, and show a mix of two saved moments */
 snap(){const o=new Float32Array(puffs.length*11);puffs.forEach((p,i)=>o.set([p.id,p.x,p.y,p.z,p.r,p.rot,p.t,p.l,p.a,p.heat,p.soot],i*11));return o},
 play(a,b,k){puffs=[];let j=0;const L=(i,n)=>a[i+n]+(b[j+n]-a[i+n])*k;for(let i=0;i<a.length;i+=11){while(j<b.length&&b[j]<a[i])j+=11;if(b[j]===a[i])puffs.push({id:a[i],x:L(i,1),y:L(i,2),z:L(i,3),r:L(i,4),rot:L(i,5),t:L(i,6),l:a[i+7],a:a[i+8],heat:a[i+9],soot:a[i+10],vx:0,vy:0,vz:0,gr:0,vr:0,drag:0,floor:null});else puffs.push({id:a[i],x:a[i+1],y:a[i+2],z:a[i+3],r:a[i+4],rot:a[i+5],t:Math.min(a[i+7],a[i+6]+k*.05),l:a[i+7],a:a[i+8],heat:a[i+9],soot:a[i+10],vx:0,vy:0,vz:0,gr:0,vr:0,drag:0,floor:null})}}};

/* ── engine plumes: a quad that turns to face the camera around the exhaust axis */
const kinds={k:[[1,.36,.07],[1,.66,.26],1.15],s:[[1,.42,.1],[1,.74,.36],1.5],h:[[.32,.5,1],[.8,.88,1],.5],m:[[.45,.36,1],[.95,.8,1],.75],p:[[1,.3,.22],[.75,.72,1],1],y:[[.12,1,.55],[.8,1,.85],1.1]};let flame=null;const FL={propane:'p',methane:'m',hydrogen:'h',hydyne:'y'};
const kindOf={cultoyg:[['k','k','h','h','h'],['h','h','h']],saturn:[Array(5).fill('k'),['h'],['h']],falcon:[['k'],['k']],starship:[['m'],['m']],shuttle:[['s','s','h','h','h'],['h','h','h'],['h','h','h']]};
const pGeo=()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);return g};let PG;
const plumes=(id,k)=>{PG||=pGeo();const r=MODELS.R[id],sc=r.m/(r.base-r.top),g=new T.Group();g.userData.ms=r.e[k].map(([x,y,z,w],i)=>{const [a,b,p]=kinds[flame&&(kindOf[id]||r.fl)[k][i]!=='s'?flame:(kindOf[id]||r.fl)[k][i]];const m=new T.Mesh(PG,sm(`uniform vec3 a,b;uniform float th,vac,ti,pw,sd;uniform sampler2D n;in vec2 q;void main(){float s=clamp(q.y,0.,1.);float ex=mix(.2,.62,vac);float w=.13+ex*pow(s,mix(.75,.42,vac))*(vac>.5?1.:.62);float nz=texture(n,vec2(q.x*.16+sd,s*.55-ti*2.3)).r,n2=texture(n,vec2(q.x*.4+sd,s*1.5-ti*4.1)).g;float x=abs(q.x)/(w*(.78+.5*nz));float body=exp(-x*x*2.3),core=exp(-x*x*11.);float fall=pow(max(1.-s,0.),mix(1.25,2.4,vac))*mix(1.,exp(-s*3.),vac);float dia=1.+(1.-vac)*2.2*pow(.5+.5*cos(s*52./(.6+s*1.2)),5.)*exp(-s*5.)*core;float ed=smoothstep(1.,.75,abs(q.x));vec3 c=a*body*(.35+n2*1.25)*2.3+b*core*(3.4*exp(-s*3.2)+.8)*dia;c*=fall*th*pw*mix(1.,.33,vac)*ed;o=vec4(c*2.6,clamp(body*1.7*pow(fall,.6)*th*(1.-vac)*min(pw,1.)*ed,0.,.96));}`,
   {a:{value:new T.Vector3(...a)},b:{value:new T.Vector3(...b)},th:{value:1},vac:{value:0},ti:{value:0},pw:{value:p},sd:{value:i*.37},n:{value:U.tN.value},L:{value:1},Wd:{value:1}},{vs:`uniform float L,Wd;out vec2 q;void main(){q=position.xy;vec3 b=(modelMatrix*vec4(0.,0.,0.,1.)).xyz,a=normalize((modelMatrix*vec4(0.,-1.,0.,0.)).xyz);vec3 s=normalize(cross(a,cameraPosition-b));gl_Position=projectionMatrix*viewMatrix*vec4(b+a*q.y*L+s*q.x*Wd,1.);}`,m:{transparent:true,depthTest:true,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}}));m.frustumCulled=false;m.renderOrder=6;m.position.set(x*sc,(r.base-y)*sc,z*sc);m.userData.w=w*sc;g.add(m);return m});
 g.userData.set=(th,vac,t)=>{g.visible=th>.01;for(const m of g.userData.ms){const u=m.material.uniforms,w=m.userData.w,f=.94+.06*Math.sin(t*47+w*9)+.04*Math.sin(t*83);u.th.value=th*f;u.vac.value=vac;u.ti.value=t;u.L.value=w*(9+vac*9)*(.35+.65*th)*f;u.Wd.value=w*(3.6+vac*7)}};return g};

/* ── glowing lines (flight path). Points in metres relative to the current origin. */
const line=(n,col,flow=0)=>{const g=new T.BufferGeometry(),P=new T.BufferAttribute(new Float32Array(n*6),3).setUsage(T.DynamicDrawUsage),Q=new T.BufferAttribute(new Float32Array(n*6),3).setUsage(T.DynamicDrawUsage),I=[];for(let i=0;i<n-1;i++){const a=i*2;I.push(a,a+1,a+2,a+2,a+1,a+3)}g.setAttribute('position',P);g.setAttribute('q',Q);g.setIndex(I);
 const m=new T.Mesh(g,sm(`uniform vec3 c;uniform float ti,fl;in vec3 k;void main(){float e=abs(k.x);float a=smoothstep(1.,.35,e)*k.z;float p=fl>0.?.6+.7*smoothstep(.45,.8,fract(k.y-ti*.7))*smoothstep(1.,.82,fract(k.y-ti*.7)):1.;o=vec4(c*a*p*1.7,a*.75);}`,{c:{value:new T.Vector3(...col)},ti:{value:0},fl:{value:flow}},{vs:`in vec3 q;out vec3 k;void main(){k=q;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}`,m:{transparent:true,depthTest:true,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}}));m.frustumCulled=false;m.renderOrder=-5;lineScene.add(m);lineM.push(m);
 const a=new T.Vector3,b=new T.Vector3,s=new T.Vector3,d=new T.Vector3;
 /* pts: [x,y,z,alpha]; px: half width in pixels */
 return{m,set(pts,px,t){m.visible=pts.length>1;if(!m.visible)return;const L=Math.min(n,pts.length),k=px*2*Math.tan(cam.fov*PH.D/2)/H;let run=0;for(let i=0;i<L;i++){const p=pts[i],q=pts[Math.min(i+1,L-1)],r=pts[Math.max(i-1,0)];a.set(p[0],p[1],p[2]);d.set(q[0]-r[0],q[1]-r[1],q[2]-r[2]);b.copy(cam.position).sub(a);const D=b.length();s.crossVectors(d,b).normalize().multiplyScalar(D*k);if(i)run+=Math.hypot(p[0]-r[0],p[1]-r[1],p[2]-r[2])/Math.max(D,60)*2.2;P.setXYZ(i*2,a.x+s.x,a.y+s.y,a.z+s.z);P.setXYZ(i*2+1,a.x-s.x,a.y-s.y,a.z-s.z);const f=(p[4]??run);Q.setXYZ(i*2,1,f,p[3]);Q.setXYZ(i*2+1,-1,f,p[3])}g.setDrawRange(0,(L-1)*6);P.needsUpdate=Q.needsUpdate=true;m.material.uniforms.ti.value=t}}};

/* ── draw a frame. origin = site metres of the local scene's zero point */
const f=new T.Vector3,u=new T.Vector3,r=new T.Vector3;
const frame=(scene,origin,t,o={})=>{cam.updateMatrixWorld();if(!o.indoor){cam.matrixWorld.extractBasis(r,u,f);f.negate();U.uF.value.copy(f);U.uR.value.copy(r);U.uU.value.copy(u);const x=origin.x+cam.position.x,y=origin.y+cam.position.y,z=origin.z+cam.position.z,yc=y+R,q=x*x+z*z,D=Math.hypot(yc,Math.sqrt(q)),h=y+q/(D+yc);U.uCam.value.set(x/1e3,y/1e3,z/1e3);U.uH.value=Math.max(h/1e3,.0015);U.uUp.value.set(x/D,yc/D,z/D);U.uTan.value.set(Math.tan(cam.fov*PH.D/2)*cam.aspect,Math.tan(cam.fov*PH.D/2));U.uT.value=t;pass(airM,airT);
  /* one pass for everything: the Earth goes last, at the far plane, so nothing is drawn twice. Wreckage needs it first */
  const host=scene||lineScene;for(const m of [earthQ,...lineM])if(m.parent!==host)host.add(m);earthQ.renderOrder=o.first?-1000:1000;earthM.depthTest=!o.first}
 rd.setRenderTarget(rt);rd.setClearColor(0x000000,1);rd.clear();rd.render(scene||lineScene,cam);
 let src=rt;for(const m of mips){down.uniforms.t.value=src.texture;down.uniforms.px.value.set(1/src.width,1/src.height);pass(down,m);src=m}for(let i=mips.length-1;i>0;i--){upM.uniforms.t.value=mips[i].texture;upM.uniforms.px.value.set(.5/mips[i].width,.5/mips[i].height);upM.uniforms.k.value=1;pass(upM,mips[i-1])}
 comp.uniforms.t.value=rt.texture;comp.uniforms.b.value=mips[0].texture;comp.uniforms.ex.value=o.ex||1;comp.uniforms.ti.value=t%10;pass(comp,o.to||null)};
/* render one object to a small 2D canvas (garage thumbnails) */
const shot=(scene,camera,w,h,ctx)=>{const a=new T.WebGLRenderTarget(w,h,{samples:4}),b=new Uint8Array(w*h*4),cc=new T.Color;rd.getClearColor(cc);rd.setClearColor(0,0);rd.toneMapping=T.ACESFilmicToneMapping;a.texture.colorSpace=T.SRGBColorSpace;rd.setRenderTarget(a);rd.clear();rd.render(scene,camera);rd.readRenderTargetPixels(a,0,0,w,h,b);const im=ctx.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w*4;x++)im.data[y*w*4+x]=b[(h-1-y)*w*4+x];for(let i=0;i<w*h*4;i+=4)for(let c=0;c<3;c++){const v=clamp(im.data[i+c]/255*1.15);im.data[i+c]=255*(v<.0031308?v*12.92:1.055*v**(1/2.4)-.055)}ctx.putImageData(im,0,0);rd.toneMapping=T.NoToneMapping;a.dispose()};
/* Keep it smooth: measure how long frames take and trade a little sharpness for speed when they are late.
   If drawing less does not help (a tablet in low power mode shows 30 frames a second whatever we do), put the sharpness back. */
const LV=[1,.86,.74,.63,.54,.46];let lv=0,acc=0,cnt=0,skip=20,was=null,rest=0,restN=45,good=0,need=18,tried=false,fps=0;const setLv=n=>{lv=n;scale=LV[n];size();skip=12};
const adapt=dt=>{if(dt>.12)return;if(skip>0){skip--;return}acc+=dt;if(++cnt<40)return;const m=acc/cnt;acc=cnt=0;fps=1/m;if(testScale)return;if(rest>0){rest--;return}
 if(was){if(m<was.m*.94)was=null;else if(++was.n>=2){const b=was.lv;was=null;rest=restN;restN*=4;if(b!==lv)setLv(b);return}}
 if(m>.0195){good=0;/* a sharper picture was too much: wait much longer before the next try */if(tried){tried=false;need=Math.min(2e3,need*4)}if(lv<LV.length-1){was={m,lv:was?was.lv:lv,n:was?was.n:0};setLv(Math.min(LV.length-1,lv+(m>.03?2:1)))}}
 else{was=null;if(++good>6)tried=false;if(good>need&&lv>0){good=0;tried=true;setLv(lv-1)}}};
/* hills and mountains: real shapes with the same ground colours as the Earth behind them, plus rock where it is steep and
   snow high up. The air in front of them is worked out in a few steps */
const landFS=`in vec3 vp,vn,va,vr,vs;in vec4 vg;in float vh;
/* the same colours as ground() above, without everything a hill never has: beach, lagoon and sea. vg: colour and water from
   the map of the whole Earth. Its dots are a kilometre wide, so reading it at the corners is enough */
vec3 hill(vec3 p,vec3 n,float t,vec2 uv,vec2 q){float ds=length(p.xz),w=n.y>0.&&ds<30.?1.-smoothstep(10.,24.,ds+n4(p.xz*.02).r*10.-5.):0.;vec3 far=vec3(0);
 if(w<.999){float det=n4(uv*vec2(400.,200.)).r,wat=smoothstep(.35,.65,vg.a);far=vg.rgb*(.7+.75*det)*1.25;
 float nr=smoothstep(14.,.8,t)*(1.-wat);if(nr>0.){vec2 k=uv*vec2(4021.,2010.);vec4 b=n4(k*.31),c=n4(k*2.3),e=n4(k*9.);vec3 g=far*(.5+(b.r*.5+c.g*.35+e.r*.3)*.9);g=mix(g,far*vec3(.5,.64,.42),smoothstep(.54,.62,c.b*.6+e.b*.4)*.7);g=mix(g,far*vec3(1.35,1.2,.9),smoothstep(.6,.68,b.g*.7+c.r*.3)*.6);far=mix(far,g,nr);}
 if(wat>0.)far=mix(far,mix(vg.rgb*vec3(.62,.8,.95)+vec3(0.,.004,.008),vec3(.105,.13,.04)*(.7+.6*n4(uv*vec2(4021.,2010.)*6.).r),smoothstep(.1,1.5,vh)),wat);}
 if(w>0.){vec4 b=n4(q*.31+.2),c=n4(q*2.3+.7),e=n4(q*17.);float f=t<7.?mix(n4(q*83.+.1).r,.5,smoothstep(5.,7.,t)):.5,y=t<.35?n4(q*390.).r:.5;
  float veg=b.r*.5+c.g*.35+e.r*.3;vec3 grass=mix(vec3(.105,.12,.036),vec3(.21,.2,.075),smoothstep(.35,.75,veg)),scrub=mix(vec3(.022,.04,.012),vec3(.05,.075,.022),e.g),l=mix(grass,scrub,smoothstep(.5,.6,b.b*.6+c.b*.3+e.b*.16)*smoothstep(.12,.32,ds));
  l*=.42+.75*f+.5*mix(y,.5,smoothstep(.05,.35,t))+.3*(e.r-.5);far=mix(far,l,w);}
 return far;}
void main(){
#ifdef SHORE
 if(vh<.06)discard;
#endif
 float t=max(length(vp)*1e-3,1e-4);vec3 d=vp/(t*1e3),p=uCam+vp*1e-3,n=normalize(p+vec3(0.,R,0.)),N=normalize(vn);vec2 uv=geoUv(n),q=length(p.xz)<60.&&n.y>0.?p.xz:uv*vec2(4021.,2010.);vec3 al=hill(p,n,t,uv,q);vec4 a=n4(q*1.7+.3),b=n4(q*9.+.1),c=n4(q*47.);float up=smoothstep(4.,45.,vh),sl=1.-dot(N,n),la=abs(uv.y-.5);
 al=mix(al,al*vec3(.62,.8,.5),up*smoothstep(.44,.58,a.r*.6+b.g*.4)*.75);al*=1.+(b.r-.5)*.5*up+(c.g-.5)*.5*up*smoothstep(3.,.2,t);
 vec3 rock=mix(vec3(.2,.17,.14),vec3(.34,.3,.26),b.b)*(.7+.6*c.r);al=mix(al,rock,clamp(smoothstep(.1,.24,sl+(b.g-.5)*.12)+smoothstep(700.,1150.,vh+(a.g-.5)*500.),0.,1.)*.92);
 float line=mix(1130.,120.,smoothstep(.2,.42,la)),sn=smoothstep(line,line+170.,vh+(b.r-.5)*260.+(a.b-.5)*240.-sl*500.);al=mix(al,vec3(.86,.89,.94)*(.86+.2*c.b),sn);
 float nl=dot(N,uSun),g=dot(n,uSun);vec3 st=vs;float hw=smoothstep(2.6,3.4,uH);vec2 ap=gl_FragCoord.xy*uAir-.5,af=fract(ap);ivec2 ai=ivec2(floor(ap)),am=textureSize(tA,0)-1;vec4 A=vec4(0),B=vec4(0);for(int i=0;i<4;i++){ivec2 k=ivec2(i&1,i>>1),e=clamp(ai+k,ivec2(0),am);vec2 w=mix(1.-af,af,vec2(k));if(hw>0.)A+=texelFetch(tA,e,0)*w.x*w.y;B+=texelFetch(tB,e,0)*w.x*w.y;}
 vec3 bg=al*(SE*max(nl,0.)*st*mix(1.,B.a,.8)*smoothstep(-.02,.06,g)+vec3(.2,.31,.5)*.62*smoothstep(-.14,.35,g)*(.72+.28*dot(N,n)));
 o=vec4(mix(va,A.rgb,hw)+mix(vr,B.rgb,hw)*bg,1.);}`;
/* the air between you and the hills changes slowly, so it is worked out once per corner and not for every dot */
const landVS=earthLib+`in float ht;out vec3 vp,vn,va,vr,vs;out vec4 vg;out float vh;void main(){vec4 w=modelMatrix*vec4(position,1.);vp=w.xyz-cameraPosition;vn=normal;vh=ht;gl_Position=projectionMatrix*viewMatrix*w;
 float t=max(length(vp)*1e-3,1e-4);vec3 d=vp/(t*1e3),n=normalize(uCam+vp*1e-3+vec3(0.,R,0.));float g=dot(n,uSun);vec2 uv=geoUv(n);vg=vec4(textureLod(tE,uv,0.).rgb,textureLod(tM,uv,0.).b);vs=sunT(ht*1e-3,g);if(uH>3.4){va=vec3(0);vr=vec3(1);return;}
 float sd=dot(d,uSun),pr=.75*.0796*(1.+sd*sd),pm=.0796*(1.-.5776)/pow(1.5776-1.52*sd,1.5);vec3 acc=vec3(0),tr=vec3(1);for(int i=0;i<4;i++){float x=(float(i)+.5)*.25*t,h=sqrt(max((R+uH)*(R+uH)+x*x+2.*(R+uH)*dot(uUp,d)*x,0.))-R,rr=exp(-max(h,0.)/HR),mm=exp(-max(h,0.)/HM);vec3 se=BR*rr+BM*mm,s2=sunT(max(h,0.),g+sqrt(max(h,0.)*2./R)*.9),ins=((BR*rr*pr+BM*mm*pm)*s2*13.*SE/2.7*1.55+BR*rr*vec3(.055,.06,.065)*smoothstep(-.2,.3,g)*SE*1.15),e=exp(-se*t*.25);acc+=tr*ins*(1.-e)/max(se,1e-7);tr*=e;}va=acc;vr=tr;}`;
/* shore: this tile meets flat land or the sea, so parts of it are cut away. Tiles without a shore are quicker to draw */
const landMat=shore=>sm((shore?'\n#define SHORE\n':'')+earthLib+'uniform sampler2D tA,tB;uniform vec2 uAir;'+landFS,U,{vs:'precision highp float;'+landVS,out:'out vec4 o;',m:{depthTest:true,depthWrite:true}});
/* make it morning over a place: u points from Earth's centre to it. Without u it is morning at the launch site */
const dayAt=u=>{SUN.copy(SUN0);if(u)SUN.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),u))};
/* Get everything ready while the loading screen is still up: shaders, pictures and shapes. Otherwise the game would stop for a
   moment each time something new comes into view. inside: scenes that only need their shaders */
const wait=()=>new Promise(r=>setTimeout(r,16));
const warm=async(scene,inside,land)=>{const tmp=new T.Group(),was=[],fire=plumes('falcon',0);/* these materials are never thrown away, so the flame shader stays ready for the next rocket */for(const m of land)tmp.add(new T.Mesh(PG,m));tmp.add(fire);rd.setRenderTarget(rt);
 for(const h of [lineScene,scene]){for(const m of [earthQ,...lineM])h.add(m);if(h===scene)scene.add(tmp);rd.compile(h,cam)}for(const s of inside)rd.compile(s,cam);
 const t0=performance.now();while(performance.now()-t0<6e3&&rd.info.programs.some(p=>p.isReady&&!p.isReady()))await wait();
 scene.traverse(m=>{was.push([m,m.visible,m.frustumCulled]);m.visible=true;m.frustumCulled=false});rd.shadowMap.needsUpdate=true;try{frame(scene,{x:0,y:0,z:0},0)}finally{for(const [m,v,f] of was){m.visible=v;m.frustumCulled=f}scene.remove(tmp)}};
return{warm,landMat,setPlace,dayAt,setFlame:f=>{flame=FL[f]||null},init,size,frame,shot,skyStep,makeEnv,smoke,plumes,line,adapt,get stats(){return{fps:Math.round(fps),lv,w:rt.width,h:rt.height,air:airT.width+'x'+airT.height}},shadows(){rd.shadowMap.needsUpdate=true},SUN,LIGHT,U,get cam(){return cam},get rd(){return rd},get W(){return W},get H(){return H}};
})();
