const $=id=>document.getElementById(id),icons={
hat:'M4 16Q5 3 13 4Q19 5 21 11L16 9L19 16M4 16Q11 14 19 16Q22 17 20 21Q11 19 3 21Q1 17 4 16M19 13a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
snow:'M12 2v20M3 7l18 10M3 17L21 7M9 4l3 3 3-3M9 20l3-3 3 3M3 10l4-1-1-4M18 19l-1-4 4-1M3 14l4 1-1 4M18 5l-1 4 4 1',
help:'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2M12 17h.1',
undo:'M9 4L3 10l6 6M3 10h11q7 0 7 9',redo:'M15 4l6 6-6 6M21 10H10q-7 0-7 9',plus:'M12 3v18M3 12h18',flip:'M12 2v3m0 4v5m0 4v4M8 5L2 19h6zM16 5l6 14h-6z',trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',upload:'M4 15v6h16v-6M12 16V3M6 9l6-6 6 6',download:'M4 16v5h16v-5M12 3v13M6 10l6 6 6-6',shuffle:'M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3M14 9q2-3 4-3h3m-3-3 3 3-3 3',lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3'}
document.querySelectorAll('i').forEach(e=>e.outerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+icons[e.innerText.trim()||e.textContent]+'"/></svg>')
function landscape(){
 const c=$('forest'),w=c.width=innerWidth,h=c.height=innerHeight,g=c.getContext('2d')
 let seed=337,r=()=> (seed=seed*16807%2147483647)/2147483647
 for(let i=0;i<w/40;i++){let x=r()*w,y=r()*h,s=r()*7+3;g.fillStyle=i%3?'#ffd884':'#f9fff99a';g.beginPath();g.moveTo(x,y-s*1.6);for(let k=1;k<=4;k++)g.quadraticCurveTo(x,y,x+Math.sin(k*Math.PI/2)*s,y-Math.cos(k*Math.PI/2)*s*1.6);g.fill()}
 for(let j=0;j<3;j++)for(let x=-50;x<w+100;x+=26+r()*70){let H=h*(.16+r()*.41)*(1-j*.16),y=h-H;g.fillStyle=['#225649','#113f36','#092f2b'][j];for(let i=0;i<8;i++){let b=H*(.055+i*.028),a=y+i*H*.11;g.beginPath();g.moveTo(x,a);for(let t of [1,-1]){if(t===1){for(let m=1;m<=6;m++)g.lineTo(x+b*m/6,a+H*.29*m/6+r()*6);g.lineTo(x,a+H*.25);g.lineTo(x-b,a+H*.29)}else for(let m=6;m>=0;m--)g.lineTo(x-b*m/6,a+H*.29*m/6+r()*6)}g.fill()}}
}
landscape()
for(let i=0;i<105;i++){let b=document.createElement('b'),r=Math.random;b.style.cssText='left:'+r()*100+'%;width:'+(r()*4+1)+'px;aspect-ratio:1;opacity:'+(r()*.7+.2)+';animation-duration:'+(9+r()*22)+'s;animation-delay:-'+r()*35+'s';$('snow').append(b)}
$('flake').onclick=()=>{$('snow').hidden=!$('snow').hidden;$('flake').setAttribute('aria-pressed',!$('snow').hidden)}
if(matchMedia('(prefers-reduced-motion:reduce)').matches)$('flake').click()
const cv=$('photo'),stage=$('stage'),grid=$('grid'),dialog=$('modal'),pv=$('preview'),img=new Image(),cache=[],historyList=[],future=[],pts=new Map(),clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
let hats=[],sel=-1,current=60,cat=0,zoom=1,ox=0,oy=0,unit=1,drag,timer,loaded=false,revision=0,square=false,crop=0,model
function message(s){clearTimeout(timer);$('msg').textContent=s;timer=setTimeout(()=>$('msg').textContent='',3000)}
function asset(n){if(!cache[n]){let a=cache[n]=new Image();a.onload=draw;a.src=n+'.webp'}return cache[n]}
const labels=['全部','经典红白','可爱萌系','精致梦幻','圣诞创意','二次元','个性潮流','搞怪趣味']
function showGrid(){
 Array.from($('tabs').children).forEach((b,i)=>b.classList.toggle('on',i===cat))
 grid.replaceChildren()
 for(let n of [60,61,62,63,...Array.from({length:60},(_,i)=>i)]){if(cat&&groups[n]!==cat)continue
 let b=document.createElement('button');b.dataset.n=n;b.setAttribute('aria-label',labels[groups[n]]+'款 '+(n+1));b.append(asset(n));b.onclick=()=>choose(n);grid.append(b)}
 grid.scrollTop=0;highlight()
}
labels.forEach((name,i)=>{let b=document.createElement('button');b.textContent=name;b.onclick=()=>{cat=i;showGrid()};$('tabs').append(b)})
function highlight(){for(let b of grid.children)b.classList.toggle('on',+b.dataset.n===current)}
function remember(){revision++;historyList.push(structuredClone({hats,sel,current}));if(historyList.length>60)historyList.shift();future.length=0}
function restore(a,b){if(!a.length)return;revision++;b.push(structuredClone({hats,sel,current}));({hats,sel,current}=a.pop());draw()}
$('undo').onclick=()=>restore(historyList,future);$('redo').onclick=()=>restore(future,historyList)
function fresh(x=.5,y=.42,w=.48){return {x:x*img.width,y:y*img.height,w:w*Math.min(img.width,img.height),a:0,f:1,n:current}}
function choose(n){if(!loaded)return;remember();current=n;if(sel<0&&hats.length)sel=hats.length-1;if(sel<0){sel=0;hats.push(fresh())}hats[sel].n=n;draw();if(innerWidth<=820&&stage.getBoundingClientRect().bottom<120)stage.scrollIntoView({block:'center'})}
$('random').onclick=()=>{let all=[...grid.children].filter(b=>+b.dataset.n!==current),b=all[Math.floor(Math.random()*all.length)];if(b){b.click();grid.scrollTop=b.offsetTop-grid.firstChild.offsetTop}}
$('add').onclick=()=>{if(!loaded)return;remember();sel=hats.length;hats.push(fresh(.5+(sel%3-1)*.09,.49,.39));draw()}
$('remove').onclick=()=>{if(sel<0)return;remember();hats.splice(sel,1);sel=hats.length-1;draw()}
$('flip').onclick=()=>{if(sel<0)return;remember();hats[sel].f*=-1;draw()}
function box(h){let a=asset(h.n),k=fit[h.n]||[.5,.9,1],w=h.w/k[2],b=w*(a.naturalHeight/a.naturalWidth||1);if(h.auto)b=Math.min(b,Math.max(w*.48,h.y/k[1]*.99));return [-w*k[0],-b*k[1],w,b]}
function paint(g,edit=false){
 g.drawImage(img,0,0)
 for(let [i,h] of hats.entries()){let a=asset(h.n);if(!a.naturalWidth)continue;let [x,y,w,b]=box(h);g.save();g.translate(h.x,h.y);g.rotate(h.a);g.scale(h.f,1);g.drawImage(a,x,y,w,b)
 if(edit&&sel===i){g.lineWidth=1.7*unit;g.strokeStyle='white';g.shadowBlur=4*unit;g.shadowColor='#0007';g.setLineDash([6*unit,4*unit]);g.strokeRect(x,y,w,b);g.setLineDash([]);g.beginPath();g.arc(x+w,y+b,14*unit,0,7);g.fillStyle='#136049';g.fill();g.stroke();g.translate(x+w,y+b);g.scale(unit,unit);g.beginPath();g.moveTo(-6,-1);g.lineTo(-6,-6);g.lineTo(-1,-6);g.moveTo(-6,-6);g.lineTo(6,6);g.lineTo(1,6);g.moveTo(6,6);g.lineTo(6,1);g.stroke()}
 g.restore()}
}
function draw(){
 if(!loaded)return
 let S=stage.clientWidth;cv.width=cv.height=S*Math.min(3,devicePixelRatio||1)
 zoom=Math.min(S/img.width,S/img.height);ox=(S-img.width*zoom)/2;oy=(S-img.height*zoom)/2;unit=1/zoom
 let g=cv.getContext('2d');g.scale(cv.width/S,cv.width/S);g.translate(ox,oy);g.scale(zoom,zoom);g.beginPath();g.rect(0,0,img.width,img.height);g.clip();paint(g,true)
 $('undo').disabled=!historyList.length;$('redo').disabled=!future.length;$('flip').disabled=$('remove').disabled=sel<0
 if(sel>=0)current=hats[sel].n;highlight()
}
onresize=()=>{landscape();draw()}
function point(e){let r=cv.getBoundingClientRect();return {x:(e.clientX-r.left-ox)*unit,y:(e.clientY-r.top-oy)*unit}}
function polar(a,b){return {l:Math.hypot(a.x-b.x,a.y-b.y)||1,t:Math.atan2(a.y-b.y,a.x-b.x)}}
cv.onpointerdown=e=>{
 if(!loaded)return;cv.setPointerCapture(e.pointerId);let p=point(e);pts.set(e.pointerId,p)
 if(pts.size===2&&sel>=0){drag={...polar(...pts.values()),h:{...hats[sel]},pinch:true};return}
 let handle=false,idx=-1
 for(let i=hats.length-1;i>=0;i--){let h=hats[i],[x,y,w,b]=box(h),P=polar(p,h),u=P.l*Math.cos(P.t-h.a)*h.f-x,v=P.l*Math.sin(P.t-h.a)-y
 handle=i===sel&&Math.hypot(u-w,v-b)<24*unit
 if(handle||u>=0&&u<w&&v>=0&&v<b){idx=i;break}}
 sel=idx;drag=null
 if(sel>=0){let h=hats[sel];drag={...polar(p,h),h:{...h},p,handle}}
 draw()
}
cv.onpointermove=e=>{if(!pts.has(e.pointerId)||!drag||sel<0)return;let p=point(e);pts.set(e.pointerId,p);let d=drag,h=hats[sel];if(!d.changed){remember();d.changed=true}
 if(d.pinch||d.handle){let P=d.pinch?polar(...pts.values()):polar(p,d.h);h.w=clamp(d.h.w*P.l/d.l,20*unit,img.width*2);h.a=d.h.a+P.t-d.t}
 else {h.x=clamp(d.h.x+p.x-d.p.x,0,img.width);h.y=clamp(d.h.y+p.y-d.p.y,0,img.height)}draw()}
cv.onpointerup=cv.onpointercancel=e=>{pts.delete(e.pointerId);drag=null}
cv.onkeydown=e=>{if(sel<0)return;if(e.key==='Delete')return $('remove').click();let k=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].indexOf(e.key);if(k<0)return;e.preventDefault();remember();hats[sel][k<2?'x':'y']+=(k%2?1:-1)*unit;draw()}
async function detect(){
 if(!model)model=new Promise((resolve,reject)=>{let tag=document.createElement('script');tag.src='face-api.js';tag.onload=()=>Promise.all([faceapi.nets.tinyFaceDetector,faceapi.nets.faceLandmark68TinyNet].map(net=>net.loadFromUri('.'))).then(resolve,reject);tag.onerror=reject;document.head.append(tag)})
 await model
 return await faceapi.detectAllFaces(img,new faceapi.TinyFaceDetectorOptions({inputSize:608,scoreThreshold:.38})).withFaceLandmarks(true)
}
let loadID=0
async function openFile(file){
 if(!file)return;const id=++loadID,url=URL.createObjectURL(file),test=new Image();test.src=url
 try{await test.decode();if(id!==loadID)return;img.src=url;await img.decode();if(id!==loadID)return}
 catch{message('图片读取失败，请选择 JPG、PNG 或 WebP');return}finally{URL.revokeObjectURL(url)}
 loaded=true;$('sample').hidden=true;$('upload').querySelector('span').textContent='更换照片';historyList.length=future.length=0;sel=-1;hats=[];draw()
 const rev=++revision;message('正在设备上识别人脸…')
 try{let faces=await detect();if(rev!==revision)return
 hats=faces.map(({landmarks:l,detection:{box:b}})=>{
 let avg=arr=>arr.reduce((r,p)=>({x:r.x+p.x/arr.length,y:r.y+p.y/arr.length}),{x:0,y:0})
 let L=avg(l.getLeftEye()),R=avg(l.getRightEye()),{l:d,t:a}=polar(R,L)
 let y=Math.max(0,(L.y+R.y)/2-.66*d*Math.cos(a))
 return {x:(L.x+R.x)/2+.66*d*Math.sin(a),y,w:clamp(2.75*d,.86*b.width,1.35*b.width),n:current,f:1,a,auto:true}
 })
 message(hats.length?'已为 '+hats.length+' 张脸戴上帽子':'未识别到人脸，已添加一顶可拖动的帽子')
 }catch{if(rev!==revision)return;model=null;message('暂时无法识别，请手动调整帽子')}
 if(!hats.length)hats=[fresh()];sel=0;draw()
}
$('upload').onclick=()=>$('file').click()
$('file').onchange=e=>{openFile(e.target.files[0]);e.target.value=''}
stage.ondragover=e=>e.preventDefault();stage.ondrop=e=>{e.preventDefault();openFile(e.dataTransfer.files[0])}
$('tips').onclick=()=>{$('help').hidden=false;$('exportBox').hidden=true;dialog.showModal()}
$('close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
let link
function render(c,full){
 let w=img.width,h=img.height,m=Math.min(w,h),W=square?m:w,H=square?m:h,k=Math.min(1,(full?8192:800)/Math.max(W,H),Math.sqrt(25000000/(W*H)))
 c.width=Math.max(1,Math.round(W*k));c.height=Math.max(1,Math.round(H*k))
 let g=c.getContext('2d');g.scale(k,k);if(square)g.translate(w>h?-crop:0,h>w?-crop:0);paint(g)
}
function refresh(){
 $('result').hidden=true;pv.hidden=false;render(pv,false)
 Array.from($('formats').children).forEach((b,i)=>b.classList.toggle('on',!!i===square))
 $('hint').textContent=square&&img.width!==img.height?'拖动预览调整裁剪位置':'高清 PNG · 无水印'
}
$('save').onclick=()=>{if(!loaded)return;$('help').hidden=true;$('exportBox').hidden=false;square=false;crop=Math.abs(img.width-img.height)/2;refresh();dialog.showModal()}
Array.from($('formats').children).forEach((b,i)=>b.onclick=()=>{square=!!i;refresh()})
let start
pv.onpointerdown=e=>{pv.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY,crop]}
pv.onpointermove=e=>{if(!start||!square)return;let d=img.width-img.height;crop=clamp(start[2]+(d>0?start[0]-e.clientX:start[1]-e.clientY)*Math.min(img.width,img.height)/Math.min(pv.clientHeight,pv.clientWidth),0,Math.abs(d));refresh()}
pv.onpointerup=pv.onpointercancel=()=>start=null
$('download').onclick=()=>{let c=document.createElement('canvas');render(c,true);c.toBlob(blob=>{if(!blob){$('hint').textContent='图片过大，请换张小图';return}if(link)URL.revokeObjectURL(link);link=URL.createObjectURL(blob);let a=document.createElement('a');a.href=link;a.download='SnowCap-'+Date.now()+'.png';a.click();$('result').src=link;$('result').hidden=false;pv.hidden=true;$('hint').textContent='若未自动下载，可长按或右键保存图片'})}
const groups=[1,2,4,4,4,3,6,3,1,3,4,2,3,4,2,3,5,5,5,2,5,2,2,2,4,4,4,7,4,7,7,7,6,6,6,6,6,6,6,6,3,3,3,3,3,3,3,3,5,5,5,5,5,5,5,5,5,5,5,5]
groups.push(1,1,1,1);const fit=Array.from({length:64},(_,n)=>n<16?[.402,.91,.80]:[.5,.9,1])
fit[60]=[.4,.90,.8];fit[61]=[.61,.9,.78];fit[2]=[.44,.91,.8];fit[3]=[.44,.91,.84];fit[18]=[.5,.91,.89];fit[22]=[.5,.79,.94]
showGrid()
img.onload=()=>{if(loadID)return;loaded=true;hats=[fresh(.5,.45,.38)];hats[0].a=-.07;draw()}
img.src='demo.webp'

