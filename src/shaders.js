/* F1 ray-marches one sample per character cell; F2 prints the glyphs.
   VP and FP fly the characters in during the intro. */
export const VS = `#version 300 es
void main(){vec2 a=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(a,0.,1.);}`;
export const F1 = `#version 300 es
precision highp float; out vec4 o; uniform vec2 uG,uCell,uC,uM; uniform float uS,uT,uTime,uP; uniform int uA,uB; uniform sampler2D uI,uK; uniform float uTip,uEye;
// the daruma's gestures, see daruma.js: uBody spin, pitch, squash, hot; uLid left top, left low, right top, right low; uLook pupil x, y, size, slant; uMouth eyebrows up, eyebrows together, smile, open
uniform vec4 uBody,uLid,uLook,uMouth;
mat2 r2(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float bx(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cyl(vec3 p,float r,float h){vec2 d=vec2(length(p.xy)-r,abs(p.z)-h);return min(max(d.x,d.y),0.)+length(max(d,0.))-.02;}
vec3 pose(int k,vec3 p){float s=sin(uTime*.55);p.yz=r2(-uM.y*.25)*p.yz;if(k==0){p.y+=1.;p.xy=r2(sin(uTime*1.15)*.075+uTip)*p.xy;p.y/=uBody.z;p.xz*=sqrt(uBody.z);p.y-=1.;p.yz=r2(-.05+uBody.y)*p.yz;p.xz=r2(s*.16+uM.x*.34+uBody.x)*p.xz;return p;}
 p.xz=r2((k==1?.36:k==4?-.40:.34)+s*.20+uM.x*.30)*p.xz;p.yz=r2(k==4?-.20:-.14)*p.yz;if(k==10)p.xz=r2(s*.55)*p.xz;if(k==1)p.xy=r2(-.14)*p.xy;if(k==5)p.xy=r2(.10)*p.xy;return p;}
const float HI=.10;
// 6 clapperboard, 7 ink drop, 8 calendar, 9 speech bubble, 10 coin
vec2 stick(vec3 p){float c=pow(max(0.,sin(uTime*1.3)),10.);return r2(.36*(1.-c))*(p.xy-vec2(-1.1,.56));}
float drop(vec3 p){const float r1=.80,rt=.03,h=1.62;float b=(r1-rt)/h,a=sqrt(1.-b*b);vec2 q=vec2(length(p.xz),p.y+.50);float k=dot(q,vec2(-b,a));if(k<0.)return length(q)-r1;if(k>a*h)return length(q-vec2(0.,h))-rt;return dot(q,vec2(a,b))-r1;}
float sd(int k,vec3 p){
 if(k==6){float d=bx(p+vec3(0.,.42,0.),vec3(1.15,.66,HI),.05);d=min(d,bx(p-vec3(0.,.40,0.),vec3(1.15,.13,HI+.03),.03));vec2 q=stick(p);return min(d,bx(vec3(q,p.z)-vec3(1.1,.13,0.),vec3(1.15,.13,HI+.03),.03));}
 if(k==7)return drop(p);
 if(k==8){float d=bx(p+vec3(0.,.10,0.),vec3(1.05,.98,HI),.08);vec3 q=vec3(abs(p.x)-.52,p.y-.90,p.z);return min(d,bx(q,vec3(.07,.20,HI+.07),.06));}
 if(k==9){float d=bx(p-vec3(0.,.16,0.),vec3(1.18,.76,.16),.15);vec3 q=p-vec3(-.55,-.60,0.);q.xy=r2(.55)*q.xy;return min(d,bx(q,vec3(.24,.40,.13),.05));}
 if(k==10)return cyl(p,1.06,.11);
 if(k==0){vec3 a=pow(abs(vec3(p.x*(1.+.05*p.y),p.y,p.z))/vec3(1.13,1.17,1.06),vec3(2.5));float d=(pow(a.x+a.y+a.z,.4)-1.);d=max(d,-(p.y+1.10)*.9);if(p.z>0.){vec2 f=vec2(p.x/.94,(p.y-.34)/.59);f*=f;f*=f;d+=.05*(1.-smoothstep(.85,1.05,f.x+f.y));}return min(d,(length((p-vec3(0.,.12,.96))/vec3(.26,.17,.17))-1.)*.15)*.8;}
 if(k==1){float d=bx(p,vec3(.64,1.28,.10),.09);return max(d,-bx(p-vec3(0.,0.,.11),vec3(.56,1.18,.035),.02));}
 if(k==2){float d=bx(p+vec3(0.,.18,0.),vec3(1.22,.78,.30),.12);float h=max(bx(p-vec3(0.,.72,0.),vec3(.46,.30,.09),.09),-bx(p-vec3(0.,.70,0.),vec3(.32,.18,.3),.06));d=min(d,h);d=max(d,-bx(p-vec3(0.,.02,.30),vec3(1.3,.022,.05),.005));return min(d,bx(p-vec3(0.,.0,.31),vec3(.13,.13,.05),.03));}
 if(k==4){float d=bx(p+vec3(0.,.1,0.),vec3(1.22,.74,.30),.12);d=min(d,bx(p-vec3(-.05,.70,0.),vec3(.40,.20,.24),.08));d=min(d,bx(p-vec3(.82,.68,0.),vec3(.15,.07,.12),.04));vec3 q=p-vec3(-.05,-.10,.5);d=min(d,cyl(q,.58,.30));d=max(d,-cyl(q-vec3(0.,0.,.30),.43,.12));return min(d,length(q-vec3(0.,0.,-.04))-.33);}
 return bx(p,vec3(1.32,.86,.07),.05);}
float mp(vec3 p){float a=sd(uA,pose(uA,p));if(uT<=0.)return a;float b=sd(uB,pose(uB,p));return uT>=1.?b:mix(a,b,uT)*.8;}
float ink(int k,vec3 p){
 if(k==6&&p.z>.05){vec2 q=stick(p);if(q.y>.0&&p.y>.54)return step(.5,fract((q.x-q.y)*1.9))*.97;if(p.y>.27)return step(.5,fract((p.x+p.y)*1.9))*.97;vec2 t=p.xy-vec2(-.24,-.42);return t.x>0.&&t.x<.56&&abs(t.y)<.34*(1.-t.x/.56)?.97:.10;}
 if(k==8&&p.z>.05){if(p.y>.44)return .92;vec2 g=vec2((p.x+.90)/.36,(p.y+.94)/.32),c=floor(g),f=abs(fract(g)-.5);if(c.x<0.||c.x>4.||c.y<0.||c.y>3.)return .0;return max(f.x,f.y)<.33?(c.x>2.5&&c.y==1.?.97:.34):.0;}
 if(k==9&&p.z>.08){for(int i=0;i<3;i++){float a=.13+.05*sin(uTime*3.-float(i)*.9);if(length(p.xy-vec2(float(i-1)*.48,.16))<a)return .97;}return .06;}
 if(k==10&&abs(p.z)>.08){vec2 e=vec2(p.x*sign(p.z),p.y);float r=length(e);if(r>.90)return .75;e.x-=.10;r=length(e);if(abs(r-.46)<.095&&e.x<.30)return .97;if(abs(abs(e.y)-.12)<.05&&e.x>-.72&&e.x<.12)return .97;return .05;}
 if(k==1&&p.z>.05&&abs(p.x)<.54&&abs(p.y)<1.15){float y=p.y;if(y>.98)return abs(p.x)<.16?.95:.0;if(y>.10&&y<.86&&abs(p.x)<.44)return .30+.5*step(length(p.xy-vec2(.0,.48)),.24);float r=fract((y+1.1)*4.6);return y<.0&&r>.45&&abs(p.x+.05)<.40?(p.x<-.28?.9:.5):.02;}
 if(k==4&&p.z>.26){float r=length(p.xy-vec2(-.05,-.10));if(p.z>.44||r<.42){if(r>.44)return .12;return length(p.xy-vec2(-.20,.07))<.10?.0:(r>.33?.62:.97);}if(p.z<.36&&r>.62)return p.y<.26&&p.y>-.60?.62:.04;return -1.;}if(k==5&&p.z>.03){float f=abs(p.y-(-.12+abs(p.x)*.74));float g=abs(p.y-(-.86+(1.32-abs(p.x))*.56));return f<.055?.95:(g<.04&&p.y<-.12+abs(p.x)*.74?.6:.0);}return -1.;}
float h1(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
vec3 face(vec2 q){float ax=abs(q.x);vec2 s=q;
 s.y-=smoothstep(.56,.72,q.y)*(1.-smoothstep(.86,.95,q.y))*(1.-smoothstep(.75,.95,ax))*(uMouth.x-uMouth.y*(1.-ax/.6));
 vec3 c=textureLod(uK,vec2((s.x+1.2)/2.4,(1.2-s.y)/2.4),clamp(log2(1024.*1.62/2.4*uCell.x/uS)-.6,0.,6.)).rgb;
 vec3 K=vec3(.05,.04,.04),W=vec3(1.,.99,.97),S=vec3(.95,.62,.42),Rd=vec3(.87,.12,.10);
 float sm=uMouth.z,op=uMouth.w;
 if(sm>.01||op>.01){if(ax<.46&&q.y<.03&&q.y>-.18&&c.r-c.g>.10)c=W;if(sm>.3&&ax<.34&&q.y<.13&&q.y>-.03&&c.r-c.b<.08&&c.r>.3)c=W;
  if(op>.15){vec2 m=vec2(q.x/((.12+.13*sm)*op),(q.y+.09-.045*sm)/(.12*op*(1.+.45*sm)));float d=length(m);if(sm>.5&&m.y>0.)d=9.;if(d<1.25)c=d<.72&&!(sm>.5&&m.y>-.22)?K:Rd;}
  else{float e=ax/.345;if(ax<.40-.11*sm&&abs(q.y-(-.038-.137*sm+(-.1+.25*sm)*e*e))<.040)c=Rd;}}
 if(uBody.w>.01&&ax<.95&&q.y>-.25&&q.y<.95&&q.y<mix(-.3,1.,uBody.w)&&min(c.g,c.b)>.5)c=vec3(.93,.50,.34);
 vec2 e=vec2(ax-.4045,q.y-.457)/.174;float r=length(e);
 if(r<1.04){vec2 L=q.x>0.?uLid.zw:uLid.xy;c=W;
  if(q.x>0.){vec2 y=(q-vec2(.405,.4575)-uLook.xy*.055)/(.134*uLook.z);float er=length(y);if(er<1.&&(er*1.6+fract(atan(y.y,y.x)/6.2832))/2.6<uEye*1.01)c=K;}
  if(L.x>.9||L.y>.9)c=S;
  if(L.x>.02){float t=e.y-(1.3-1.55*L.x+.35*L.x*e.x*e.x+.75*uLook.w*e.x);if(t>0.)c=S;if(abs(t)<.17)c=K;}
  if(L.y>.02){float t=e.y-(-1.6+2.*L.y-.95*L.y*e.x*e.x);if(t<0.)c=S;if(abs(t)<.19)c=K;}}
 return c;}
float hc=0.;vec3 acc=vec3(0.);float accN=0.,accV=0.;vec3 shoot(vec2 px){vec2 s=(px-uC)/uS;s.y=-s.y;vec3 ro=vec3(s*1.62,4.),rd=normalize(vec3(s*.10,-1.));if(abs(s.x)>1.25||abs(s.y)>1.25)return vec3(0.);float t=1.6;for(int i=0;i<64;i++){float d=mp(ro+rd*t);if(d<.004){vec3 p=ro+rd*t;vec2 e=vec2(.012,0.);vec3 n=normalize(vec3(mp(p+e.xyy)-mp(p-e.xyy),mp(p+e.yxy)-mp(p-e.yxy),mp(p+e.yyx)-mp(p-e.yyx)));vec3 L=normalize(vec3(-.55,.75,.75));float l=max(dot(n,L),0.),oc=clamp(mp(p+n*.22)/.22,0.,1.);float v=.96-l*.80-.12*oc+pow(max(dot(reflect(rd,n),L),0.),18.)*-.3;int k=uT>.5?uB:uA;vec3 q=pose(k,p);float w=ink(k,q);if(k==0&&abs(uT-.5)>.08+.40*hc){vec3 tc=q.z>0.?face(q.xy):vec3(.87,.12,.10);acc+=tc;accN+=1.;accV+=v;}else if(w>=0.&&abs(uT-.5)>.12+.36*hc)v=mix(v*.35,1.,w);float ed=n.z<.34?1.+mod(floor(atan(n.y,n.x)/3.14159*4.+.5)+8.,4.):0.;return vec3(clamp(v,.0,1.),ed,1.);}t+=d;if(t>6.5)break;}return vec3(0.);}
void main(){vec2 c=gl_FragCoord.xy-.5;c.y=uG.y-1.-c.y;hc=h1(c*1.9+5.);vec2 px=(c+.5)*uCell;float v=0.,m=0.,e=0.,rd_=0.;
 if(h1(c)<uP){vec2 s=(px-uC)/uS;vec2 u=vec2(s.x/1.261,s.y)*.5/1.30+vec2(.512,.372);float cutb=smoothstep(.62,.98,s.y)+smoothstep(.80,1.12,abs(s.x));if(h1(c*3.1)<cutb)u=vec2(-1.);vec2 f=(u-vec2(.505,.37))/vec2(.2,.38);float dp=sqrt(max(0.,1.-dot(f,f)));u.x+=(uM.x*.045+sin(uTime*.55)*.014)*dp;u.y-=uM.y*.03*dp;if(all(greaterThan(u,vec2(0.)))&&all(lessThan(u,vec2(1.)))){vec4 a=textureLod(uI,u,log2(1024./(uS*2.5/uCell.x))-.4);vec4 lo=textureLod(uI,u,5.6);float l=dot(a.rgb/max(a.a,.01),vec3(.333)),l2=dot(lo.rgb/max(lo.a,.05),vec3(.333));l+=(l-l2)*.55;m=step(.5,a.a);v=mix(.99,.0,pow(smoothstep(.06,.86,l),.80));}}
 else{for(int i=0;i<4;i++){vec3 r=shoot(px+(vec2(i%2,i/2)-.5)*uCell*.5);v+=r.x;m+=r.z*.25;if(r.y>0.)e=r.y;}v/=max(m*4.,1.);if(accN>1.){vec3 q=acc/accN;float sh=accV/accN,l=dot(q,vec3(.3,.59,.11)),sa=q.r-min(q.g,q.b),h=(q.g-q.b)/max(q.r-q.b,.01);if(sa<.20){v=clamp((1.-l)*1.15-.03,0.,1.);if(l>.84){rd_=.75;v=.03;}e=0.;}else if(h>.56){rd_=.5;v=.72+.2*sh;e=0.;}else if(h>.2){rd_=.25;v=.12+.75*sa;e=0.;}else{rd_=1.;v=clamp(.40+sh*.55,0.,.93)*smoothstep(.05,.36,sa);}}if(m>.8&&v>.0&&e>0.&&v<.45)e=0.;}
 o=vec4(v*step(.3,m),e/8.,step(.3,m),rd_);}`;
export const F2 = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D uJ; uniform vec2 uC; uniform float uS,uReal; uniform vec2 uR,uCell,uG,uPt; uniform sampler2D uD,uF; uniform float uN,uTime,uIn,uFl; uniform vec3 uInk; uniform float uE,uRp,uX,uFill;
float h1(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
void main(){vec2 px=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y);vec2 c=floor(px/uCell);if(c.x>=uG.x||c.y>=uG.y)discard;if(uReal>0.){vec2 s=(px-uC)/uS,u=vec2(s.x/1.261,s.y)*.5/1.30+vec2(.512,.372);if(all(greaterThan(u,vec2(0.)))&&all(lessThan(u,vec2(1.)))){float k=h1(c*2.3);vec2 sc=((c+.5)*uCell-uC)/uS;if(k<uReal*1.001-smoothstep(.58,.90,sc.y)*1.02-smoothstep(.86,1.10,abs(sc.x))*1.02){vec4 a=textureGrad(uJ,u,dFdx(px)/(uS*3.279)*vec2(1.,0.)+vec2(0.),vec2(0.,1.)/(uS*2.6));if(a.a>.01){o=a;return;}discard;}}}
 vec4 d=texelFetch(uD,ivec2(c.x,uG.y-1.-c.y),0);float r=h1(c),tk=floor(uTime*9.+r*9.);float nb=0.;for(int i=0;i<4;i++)nb+=texelFetch(uD,ivec2(c.x,uG.y-1.-c.y)+ivec2(i==0?1:i==1?-1:0,i==2?1:i==3?-1:0),0).b;bool no=d.b<.5||nb<1.5||r>uIn*1.1;
 if(no)discard;
 float g;int e=int(d.g*8.+.5);if(e>0)g=float(e-1);else g=uE+floor(clamp(d.r,0.,.999)*uRp);float q=distance(px,uPt)/(uCell.x*13.);if(h1(c+tk)>.25+q*.9||r>uIn*1.3-.2||h1(c*1.7+tk)<uFl+.004)g=uE+uRp+floor(h1(c+tk*1.3)*uX);
 vec2 f=fract(px/uCell);float a=texture(uF,vec2((g+f.x)/uN,f.y)).r;int cl=int(d.a*4.+.5);vec3 ik=cl==4?vec3(.82,.10,.08):cl==3?vec3(.62,.58,.56):cl==2?vec3(.76,.53,.04):cl==1?vec3(.90,.45,.22):uInk;a=max(a,cl==3||e>0?0.:uFill*(cl==1?.16:.26)*step(.12,d.r));o=vec4(ik*a+vec3(1.-a),1.);}`;
export const VP = `#version 300 es
precision highp float; uniform sampler2D uD; uniform vec2 uR,uCell,uG,uC; uniform ivec4 uBox; uniform float uS,uGo,uTime,uE,uRp,uX; out vec4 vC; flat out float vG;
float h1(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
void main(){ivec2 k=uBox.xy+ivec2(gl_VertexID%uBox.z,gl_VertexID/uBox.z);vec2 c=vec2(k);gl_Position=vec4(9.,9.,0.,1.);gl_PointSize=uCell.y;vC=vec4(0.);vG=0.;vec4 d=texelFetch(uD,ivec2(k.x,int(uG.y)-1-k.y),0);float a=h1(c),b=h1(c*1.7+3.),q=h1(c*2.9+8.),e=clamp((uGo-a*.45)/.55,0.,1.);if(d.b<.5||e<=0.)return;
 float w=e*e*(3.-2.*e);vec2 t=(c+.5)*uCell,m=uC+vec2(cos(b*6.2832),sin(b*6.2832))*uS*(.45+q*1.15),p=mix(mix(uC,m,w),mix(m,t,w),w);gl_Position=vec4(p.x/uR.x*2.-1.,1.-p.y/uR.y*2.,0.,1.);
 int g=int(d.g*8.+.5),cl=int(d.a*4.+.5);vG=g>0?float(g-1):uE+floor(clamp(d.r,0.,.999)*uRp);if(e<.93)vG=mod(floor(h1(c+floor(uTime*14.+a*9.))*(uE+uRp+uX)),uE+uRp+uX);
 vec3 ik=vec3(.07,.065,.065),f=cl==4?vec3(.82,.10,.08):cl==3?vec3(.62,.58,.56):cl==2?vec3(.76,.53,.04):cl==1?vec3(.90,.45,.22):ik;vC=vec4(mix(ik,f,smoothstep(.45,.95,e)),smoothstep(0.,.12,e));}`;
export const FP = `#version 300 es
precision highp float; in vec4 vC; flat in float vG; out vec4 o; uniform sampler2D uF; uniform vec2 uCell; uniform float uN;
void main(){vec2 f=vec2((gl_PointCoord.x*uCell.y-(uCell.y-uCell.x)*.5)/uCell.x,gl_PointCoord.y);if(f.x<0.||f.x>1.)discard;float a=texture(uF,vec2((vG+f.x)/uN,f.y)).r*vC.a;o=vec4(vC.rgb*a,a);}`;
