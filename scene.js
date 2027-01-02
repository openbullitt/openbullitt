import {paintTraffic,linkViewer} from './traffic.js'
import * as T from './three.js'
import {OrbitControls} from './orbit.js'
export async function create(){
 const data=await (await fetch('murray.json')).json(),dem=await (await fetch('height.json')).json(),box=document.getElementById('model'),tags=document.getElementById('labels')
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(44,1,5,60000),renderer=new T.WebGLRenderer({antialias:true,alpha:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));box.append(renderer.domElement);renderer.shadowMap.enabled=true
 scene.fog=new T.Fog(0xb9d4e6,1800,8000)
 const hemi=new T.HemisphereLight(0xdcefff,0x33452f,2.2);scene.add(hemi);const sun=new T.DirectionalLight(0xffefd0,1.6);sun.position.set(-1500,1800,900);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);Object.assign(sun.shadow.camera,{left:-1800,right:1800,top:1800,bottom:-1800,near:100,far:6000});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0008;scene.add(sun)
  const geo=v=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));return g}
 const {nx,ny,h:H}=dem
 const elev=(x,y)=>{const u=Math.max(0,Math.min(nx-1.001,(x+11000)/22000*(nx-1))),v=Math.max(0,Math.min(ny-1.001,(y+7500)/15000*(ny-1))),i=u|0,j=v|0,s=u-i,t=v-j,at=(i,j)=>H[j*nx+i]
  return (at(i,j)*(1-s)+at(i+1,j)*s)*(1-t)+(at(i,j+1)*(1-s)+at(i+1,j+1)*s)*t}
 const land=[],pt=(i,j)=>{const x=i/(nx-1)*22000-11000,y=j/(ny-1)*15000-7500;return [x,H[j*nx+i],-y]}
 for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++)land.push(...pt(i,j),...pt(i+1,j),...pt(i+1,j+1),...pt(i,j),...pt(i+1,j+1),...pt(i,j+1))
 const add=(v,color,cast)=>{if(!v.length)return;const g=geo(v);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshLambertMaterial({color,side:2}));m.receiveShadow=true;m.castShadow=!!cast;scene.add(m)}
 add(land,0x58794a)
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647
 const trees=[[],[],[]],tree=(x,y)=>{const e=elev(x,y),r=3+rnd()*3,top=e+r*2.6,v=trees[rnd()*3|0],ring=[0,1,2,3,4].map(i=>[x+r*Math.cos(i*1.257),-y+r*Math.sin(i*1.257)])
  ring.forEach(([a,b],i)=>{const [c,d]=ring[(i+1)%5];v.push(a,e+r,b,c,e+r,d,x,top,-y,a,e+r,b,x,e+.5,-y,c,e+r,d)})}
 const inside=(x,y,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[u,v]=p[j];if(b>y!==v>y&&x<(u-a)*(y-b)/(v-b)+a)c=!c}return c}
 const areas=[[],[],[],[],[]]
 for(const [kind,p] of data.a){
  for(const f of T.ShapeUtils.triangulateShape(p.map(([x,y])=>new T.Vector2(x,y)),[])){
   const tri=(a,b,c,n)=>{if(n<4&&Math.max(Math.hypot(a[0]-b[0],a[1]-b[1]),Math.hypot(b[0]-c[0],b[1]-c[1]),Math.hypot(c[0]-a[0],c[1]-a[1]))>80){const m=(u,v)=>[(u[0]+v[0])/2,(u[1]+v[1])/2],d=m(a,b),e=m(b,c),g=m(c,a);tri(a,d,g,n+1);tri(d,b,e,n+1);tri(g,e,c,n+1);tri(d,e,g,n+1)}else for(const [x,y] of [a,b,c])areas[kind].push(x,elev(x,y)+.5+kind*.1,-y)}
   tri(p[f[0]],p[f[1]],p[f[2]],0)}
  if(kind===1){const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);for(let x=Math.min(...xs);x<Math.max(...xs);x+=17)for(let y=Math.min(...ys);y<Math.max(...ys);y+=17){const a=x+rnd()*9,b=y+rnd()*9;if(inside(a,b,p))tree(a,b)}}
 }
 ;[0x3f7fa6,0x3d5c36,0x6d7175,0x66904f,0x8aa25a].forEach((c,i)=>add(areas[i],c))
 for(const [x,y] of data.t)tree(x,y)
 const creek=[];for(const p of data.s||[])for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[c,d]=p[i],parts=Math.ceil(Math.hypot(c-a,d-b)/40)||1
  for(let k=0;k<parts;k++){const x=a+(c-a)*k/parts,y=b+(d-b)*k/parts,u=a+(c-a)*(k+1)/parts,v=b+(d-b)*(k+1)/parts,n=Math.hypot(u-x,v-y)||1,ox=-(v-y)/n*4,oy=(u-x)/n*4,e=elev(x,y)+.9,f=elev(u,v)+.9
   creek.push(x+ox,e,-y-oy,x-ox,e,-y+oy,u-ox,f,-v+oy,x+ox,e,-y-oy,u-ox,f,-v+oy,u+ox,f,-v-oy)}}
 add(creek,0x4a93bd)
 const wallC=[0xb5654a,0xd8cbb2,0xe9e5dc,0x9c8a78],roofC=[0x4a4e55,0x7b4a3d,0x8d9095],walls=wallC.map(()=>[]),roofs=roofC.map(()=>[]),glass=[]
 for(const [tall,p] of data.b){
  const base=Math.min(...p.map(([x,y])=>elev(x,y))),h=base+tall,W=walls[rnd()*4|0],R=roofs[rnd()*3|0]
  const cx=p.reduce((n,q)=>n+q[0],0)/p.length,cy=p.reduce((n,q)=>n+q[1],0)/p.length
  const size=Math.abs(p.reduce((n,[x,y],i)=>{const [u,v]=p[(i+1)%p.length];return n+x*v-u*y},0))/2,pitched=size<320&&p.length<7
  for(let i=0;i<p.length;i++){const [a,b]=p[i],[c,d]=p[(i+1)%p.length];W.push(a,base,-b,c,base,-d,c,h,-d,a,base,-b,c,h,-d,a,h,-b)
   if(pitched)R.push(a,h,-b,c,h,-d,cx,h+3,-cy)
   const len=Math.hypot(c-a,d-b);if(len<5||size<150)continue
   let nx=(d-b)/len*.15,ny=-(c-a)/len*.15;if(inside((a+c)/2+nx,(b+d)/2+ny,p)){nx=-nx;ny=-ny}
   for(let z=base+1.2;z+1.5<h;z+=3.5)for(let k=1.2;k+1.4<len;k+=3){const at=t=>[a+(c-a)*t/len+nx,b+(d-b)*t/len+ny],[x0,y0]=at(k),[x1,y1]=at(k+1.4);glass.push(x0,z,-y0,x1,z,-y1,x1,z+1.5,-y1,x0,z,-y0,x1,z+1.5,-y1,x0,z+1.5,-y0)}}
  if(!pitched)for(const f of T.ShapeUtils.triangulateShape(p.map(([x,y])=>new T.Vector2(x,y)),[]))for(const i of f)R.push(p[i][0],h,-p[i][1])
 }
 walls.forEach((v,i)=>add(v,wallC[i],true));roofs.forEach((v,i)=>add(v,roofC[i],true));add(glass,0x2c3e50)
 trees.forEach((v,i)=>add(v,[0x35582f,0x47703a,0x5c7d38][i],true))
 for(const major of [0,1]){
  const v=[],half=major?6:3
  for(const [m,p] of data.r)if(m===major)for(let i=1;i<p.length;i++){
   const [px,py]=p[i-1],[qx,qy]=p[i],parts=Math.ceil(Math.hypot(qx-px,qy-py)/40)||1
   for(let k=0;k<parts;k++){
   const a=px+(qx-px)*k/parts,b=py+(qy-py)*k/parts,c=px+(qx-px)*(k+1)/parts,d=py+(qy-py)*(k+1)/parts,e0=elev(a,b)+(major?2:1.6),e1=elev(c,d)+(major?2:1.6),n=Math.hypot(c-a,d-b)||1,x=-(d-b)/n*half,y=(c-a)/n*half,none=0
   v.push(a+x,e0,-b-y,a-x,e0,-b+y,c-x,e1,-d+y,a+x,e0,-b-y,c-x,e1,-d+y,c+x,e1,-d-y)
  }}
  const road=geo(v);road.computeVertexNormals()
  const rm=new T.Mesh(road,new T.MeshLambertMaterial({color:major?0x3d4046:0x55595f,side:2}));rm.receiveShadow=true;scene.add(rm)
 }
 const labels=data.l.map(([name,x,y,h])=>{const el=document.createElement('div');el.className='tag';const s=document.createElement('span');s.textContent=name;el.append(s);tags.append(el);return {el,at:new T.Vector3(x,elev(x,y)+h+8,-y)}})
let picked=null
 const form=document.getElementById('find'),input=form.querySelector('input'),note=form.querySelector('output')
 const list=document.getElementById('places');for(const name of [...new Set(data.l.map(l=>l[0]))].sort()){const o=document.createElement('option');o.value=name;list.append(o)}
 const plain=t=>t.toLowerCase().replace(/[^a-z0-9]/g,'')
 const opener=document.getElementById('findOpen'),show=on=>{form.hidden=!on;opener.hidden=on;if(on)input.focus()}
 opener.onclick=()=>show(true)
 addEventListener('pointerdown',e=>{if(!form.hidden&&!form.contains(e.target)&&e.target!==opener)show(false)})
 form.onsubmit=e=>{e.preventDefault();const q=plain(input.value);if(!q)return
  const i=[data.l.findIndex(l=>plain(l[0])===q),data.l.findIndex(l=>plain(l[0]).includes(q))].find(n=>n>=0)
  if(i===undefined){note.textContent='No match found';return}
  note.textContent='';show(false);document.getElementById('town').click();picked=labels[i];input.blur()
  const t=picked.at;controls.target.set(t.x,t.y-8,t.z);camera.position.set(t.x+110,t.y+220,t.z+320);controls.update();draw()}
 const controls=new OrbitControls(camera,renderer.domElement)
 controls.maxPolarAngle=1.47;controls.minDistance=70;controls.screenSpacePanning=false;controls.mouseButtons={LEFT:2,MIDDLE:1,RIGHT:0};controls.zoomToCursor=true;renderer.domElement.style.cursor='grab';controls.maxDistance=9000
 // sky, sun, moon and light follow the real sun over Murray
 const skyBox=document.getElementById('sky'),orb=document.createElement('div');orb.style.cssText='position:absolute;width:46px;height:46px;margin:-23px;border-radius:50%';skyBox.append(orb)
 const stars=Array.from({length:60},(_,i)=>`radial-gradient(1px 1px at ${(i*61)%100}% ${(i*37)%45}%,#fff 99%,transparent)`).join(',')
 const sunHeight=()=>{const now=new Date(),day=(now-Date.UTC(now.getUTCFullYear(),0,0))/864e5,dec=-23.44*Math.cos(2*Math.PI*(day+10)/365)*Math.PI/180,lat=36.61*Math.PI/180
  const hour=((now.getUTCHours()+now.getUTCMinutes()/60-88.31/15-12)*15)*Math.PI/180
  return {up:Math.asin(Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(hour))*180/Math.PI,morning:Math.sin(hour)<0}}
 let look
 const horizon=()=>{if(!look)return;const f=camera.getWorldDirection(new T.Vector3());f.y=0;f.normalize()
  const p=camera.position.clone().addScaledVector(f,20000).project(camera),y=Math.max(8,Math.min(60,(1-p.y)*50))
  skyBox.style.background=(look.night?stars+',':'')+`linear-gradient(${look.top},${look.mid} ${y*.6}%,${look.low} ${y}%)`
  orb.style.left=(look.morning?78:22)+'%';orb.style.top=Math.max(4,y-4-Math.max(0,look.up)*.08)+'%'}
 const daylight=()=>{const {up,morning}=sunHeight(),night=up<-6,dawn=!night&&up<10
  look={up,morning,night,...(night?{top:'#050b1c',mid:'#0e1b38',low:'#1d2c4d'}:dawn?{top:'#27406e',mid:'#b9678a',low:'#f6ad62'}:{top:'#3f86cf',mid:'#8ec3ea',low:'#f3dcae'})}
  orb.style.background=night?'#e8edf7':'#ffd36b';orb.style.boxShadow=night?'0 0 24px #9fb4e0':'0 0 60px 22px rgba(255,190,90,.65)'
  hemi.intensity=night?.9:dawn?1.6:2.2;hemi.color.set(night?0x8fa8e0:dawn?0xffd9c0:0xdcefff);sun.intensity=night?.25:dawn?1.1:1.7;sun.color.set(night?0xaabfff:dawn?0xffb070:0xffefd0)
  scene.fog.color.set(look.low)}
 daylight();setInterval(()=>{daylight();draw()},60000)
 const draw=()=>{horizon();renderer.render(scene,camera);const names=document.getElementById('names').checked,w=box.clientWidth,h=box.clientHeight
  const used=[];for(const {el,at} of picked?[picked,...labels.filter(l=>l!==picked)]:labels){const p=at.clone().project(camera);el.hidden=!names||p.z>1||Math.abs(p.x)>1||Math.abs(p.y)>1||camera.position.distanceTo(at)>2600;if(picked&&picked.el===el)el.hidden=false;el.style.left=(p.x+1)*w/2+'px';el.style.top=(1-p.y)*h/2+'px';if(!el.hidden){const x=(p.x+1)*w/2,y=(1-p.y)*h/2;if(used.some(([a,b])=>Math.abs(a-x)<120&&Math.abs(b-y)<24))el.hidden=true;else used.push([x,y])}}}
 const resize=()=>{const w=box.clientWidth||innerWidth,h=box.clientHeight||innerHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();draw()}
 const reset=()=>{camera.position.set(-38+90,115,-30+640);controls.target.set(-38,0,-30);controls.update();draw()}
 controls.addEventListener('change',draw);document.getElementById('names').onchange=draw;addEventListener('resize',resize);reset();resize()
 // road speeds, incidents and moving cars, drawn by the traffic code over the 3D town
 const fx=document.getElementById('fx'),ctx=fx.getContext('2d')
 // sample cars on the main roads: decoration, not live traffic
 const lanes=data.r.filter(r=>r[0]===1).map(r=>{const p=r[1],seg=[];let len=0;for(let i=1;i<p.length;i++){const d=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(d){seg.push([p[i-1],p[i],d,len]);len+=d}}return {seg,len}}).filter(l=>l.len>60)
 const v=new T.Vector3(),paint=['#ffffff','#e5534b','#4b8fe5','#f2c14e','#b9c2cc']
 const spot=(l,at)=>{const [a,b,d,from]=l.seg.find(q=>at<=q[3]+q[2])||l.seg[l.seg.length-1],f=Math.min(1,(at-from)/d),x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f;v.set(x,elev(x,y)+3,-y).project(camera);return v.z<1?[(v.x+1)/2,(1-v.y)/2]:null}
 const cars=(w,h,t)=>lanes.forEach((l,i)=>{const count=Math.ceil(l.len/140)
  for(let k=0;k<count;k++){const way=(i+k)%2?1:-1,at=(((k*l.len/count+way*t*.012)%l.len)+l.len)%l.len
   const p=spot(l,at);if(!p||p[0]<0||p[0]>1||p[1]<0||p[1]>1)continue
   const q=spot(l,Math.max(0,Math.min(l.len,at+way*6)));if(!q)continue
   const dx=(q[0]-p[0])*w,dy=(q[1]-p[1])*h,size=Math.max(.5,Math.min(2.2,Math.hypot(dx,dy)/7))
   ctx.save();ctx.translate(p[0]*w-dy*.5,p[1]*h+dx*.5);ctx.rotate(Math.atan2(dy,dx));ctx.scale(size,size)
   ctx.fillStyle=paint[(i*3+k)%5];ctx.strokeStyle='#10203a';ctx.lineWidth=1;ctx.beginPath();ctx.roundRect(-6,-3,12,6,2);ctx.fill();ctx.stroke();ctx.fillStyle='#29445a';ctx.fillRect(-2,-2,5,4);ctx.restore()}})
 const frame=t=>{requestAnimationFrame(frame);if(document.hidden)return
  const w=box.clientWidth,h=box.clientHeight,r=Math.min(devicePixelRatio,2)
  if(fx.width!==Math.round(w*r)||fx.height!==Math.round(h*r)){fx.width=Math.round(w*r);fx.height=Math.round(h*r)}
  ctx.setTransform(r,0,0,r,0,0);ctx.clearRect(0,0,w,h);paintTraffic(ctx,camera,(x,z)=>elev(x,-z),w,h,t);if(document.body.classList.contains('traffic')&&document.getElementById('motion').checked)cars(w,h,t)}
 requestAnimationFrame(frame)
 const focus=(x,z)=>{const y=elev(x,-z);controls.target.set(x,y,z);camera.position.set(x+150,y+450,z+600);controls.update();draw()}
 linkViewer({focus,resize})
 return {reset,resize,focus,weather(){},zoom(f){camera.position.sub(controls.target).multiplyScalar(f).add(controls.target);controls.update()}}
}

// keep the search button and bar below the weather block on phones
{const boxes=['status','weather'].map(id=>document.getElementById(id)),place=()=>{const low=Math.max(...boxes.map(b=>b.getBoundingClientRect().bottom));for(const id of ['find','findOpen'])document.getElementById(id).style.top=innerWidth<=700?low+10+'px':''}
const watch=new ResizeObserver(place);boxes.forEach(b=>watch.observe(b));addEventListener('resize',place);place()}

// keep the radar controls above the forecast panel
{const dock=document.getElementById('dock'),panel=document.getElementById('radarPanel'),lift=()=>{panel.style.bottom=dock.offsetHeight?innerHeight-dock.getBoundingClientRect().top+8+'px':''}
new ResizeObserver(lift).observe(dock);addEventListener('resize',lift);lift()}
