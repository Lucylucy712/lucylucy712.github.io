const $=s=>document.querySelector(s),cv=$('canvas'),c=cv.getContext('2d')
function toggle(id,fn){
 const buttons=[...$(id).children]
 buttons.forEach((b,i)=>b.onclick=()=>{buttons.forEach(x=>x.setAttribute('aria-pressed',x===b));fn(i)})
 fn(0)
}
let period=0
function draw(){
 const w=cv.clientWidth,h=cv.clientHeight,d=devicePixelRatio
 cv.width=w*d;cv.height=h*d;c.scale(d,d)
 const k=period?.454:.603,L=42,R=w-13,W=R-L,T=36,H=h-91,X=x=>L+x*W,Y=y=>T+H*(1-y)
 const mint='#7df6d2',violet='#baabff'
 function line(x,y,a,b,color,width=1,dash=[]){c.beginPath();c.setLineDash(dash);c.strokeStyle=color;c.lineWidth=width;c.moveTo(x,y);c.lineTo(a,b);c.stroke();c.setLineDash([])}
 function label(s,x,y,align='center',size=13,color='#aec2d1'){c.fillStyle=color;c.textAlign=align;c.font=size+'px Arial';c.fillText(s,x,y)}
 for(let i=0;i<=4;i++){let y=Y(i/4);line(L,y,R,y,'#345064',.7,[3,5]);label(i*25+'%',L-8,y+4,'right',12)}
 for(let i=0;i<=10;i++)line(X(i/10),T,X(i/10),Y(0),'#304657',.55,[2,5])
 label('Lower',L,h-26,'left');label('Model score',X(.5),h-26);label('Higher',R,h-26,'right')
 const a=2*Math.atanh(k),f=(x,j)=>1/(1+Math.exp(-16*(x-.5)-j*a))
 let grad=c.createLinearGradient(0,T,0,T+H);grad.addColorStop(0,'#72f7cd38');grad.addColorStop(1,'#b39bff33')
 c.beginPath()
 for(let j of [1,-1])for(let i=0;i<=400;i++){let x=j>0?i/400:1-i/400;c.lineTo(X(x),Y(f(x,j)))}
 c.fillStyle=grad;c.fill()
 for(let j of [1,-1]){
 let color=j>0?mint:violet
 for(let b=36;b>=0;b--){
 c.beginPath()
 for(let i=0;i<=350;i++){
 const x=i/350,y=f(x,j),s=4*y*(1-y)
 c.lineTo(X(x),Y(y)+j*b*.021*H*s*(.56+.42*Math.cos(8*x+j*1.8)))}
 c.strokeStyle=color+(b?'36':'');c.lineWidth=b?.65:2.8;c.shadowBlur=b?0:12;c.shadowColor=color;c.stroke();c.shadowBlur=0
 }}
 const x=X(.5),t=Y(f(.5,1)),b=Y(f(.5,-1)),m=(t+b)/2
 line(x,t,x,b,'#f2fffc',1.6,[4,3])
 for(let y of [t,b]){c.beginPath();c.arc(x,y,5,0,7);c.fillStyle=y===t?mint:violet;c.fill();c.strokeStyle='#07182a';c.lineWidth=2;c.stroke()}
 c.fillStyle='#0a1e2f';c.beginPath();c.roundRect(x-56,m-20,112,40,7);c.fill()
 label('KS '+(k*100).toFixed(1)+'%',x,m+6,'center',19,'#fff')
 $('#caption').textContent='Segment mix '+(period?'30 : 70':'70 : 30')+'  ·  Illustrative cumulative curves using the study’s KS values'
 cv.setAttribute('aria-label',(period?'Current':'Reference')+' cumulative score distributions. Maximum gap '+(k*100).toFixed(1)+' percent.')
}
toggle('#period',i=>{period=i;draw()});window.addEventListener('resize',draw)
const data=[
[['Sampling variation',-2.1,-21,16.6,'Stop','The interval includes zero. Sampling variation remains a plausible explanation.'],
['Small decline',-8.1,-14.1,-2,'Stop','The entire interval is negative but stays above the threshold. The decline is statistically significant and falls short of a material breach.'],
['Borderline breach',-20.4,-28.5,-11,'Monitor','The interval straddles −20%. Collect more observations before escalating. The chart reports −20.4% and the accompanying text reports −20.5%.'],
['Material breach',-35.6,-41.3,-29.5,'Check portfolio mix','Even the upper bound is below −20%. Investigate segment entry, exit and mix.']],
[['Pure mix shift',-2.45,-10.69,8.10,'Stop','The stronger segment shrinks from 70% to 30%. Matching the mix reduces the reference KS from 60.3% to 46.6%, close to the current 45.4%.'],
['Segment turnover',-1.59,-7.52,5.65,'Stop','One segment enters and another exits. Overall KS falls from 68.9% to 55.8%, but the gap on shared segments is consistent with zero. Review new segments separately.'],
['Pure residual gap',-47.05,-51.45,-41.90,'Check covariates','Both segments retain equal shares. Within-segment separation weakens and the entire interval remains below the threshold.'],
['Mixed effects',-7.15,-13.74,-.78,'Monitor','After accounting for entries, exits and mix, a significant but subthreshold decline remains. At this stage the framework calls for more frequent monitoring.']],
[['Covariate shift',1.2,-13.5,12.1,'Stop','The weaker subgroup grows from 35% to 75%. Held-out domain AUROC is 0.701. Weighting moves the benchmark from 51.4% to 21.2%, near the current 21.5%.'],
['Model decay',-63.4,-65.1,-59.9,'Review model','Held-out domain AUROC is 0.497. Weighting barely moves the benchmark from 74.6% to 74.5%, far above the current 27.3%. The simulation imposes decay. In practice, this result triggers investigation.']]]
toggle('#stage',s=>{
 const pct=n=>(n>0?'+':'')+n.toFixed(s===1?2:1).replace('-','−')+'%'
 $('#metric').textContent=s?'Aligned residual':'Observed change'
 $('#cases').innerHTML=data[s].map(([name,v,l,u,action])=>`<button class="case"><span>${name}<br><strong>${pct(v)}</strong></span><span class="plot"><i style="left:${80+l}%;width:${u-l}%;--x:${100*(v-l)/(u-l)}%"></i></span><span>${action}</span></button>`).join('')
 toggle('#cases',i=>{
 let [name,v,l,u,action,desc]=data[s][i]
 $('.note').innerHTML=`<strong>${name} · 95% CI [${pct(l)}, ${pct(u)}]</strong><p>${desc}</p>`})
})
