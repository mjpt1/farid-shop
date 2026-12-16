const queue=[]
let pendingView=null
const cat=$('#cat'),arm=$('#arm'),cuts=$('#cuts')
cat.onclick=()=>{
 talk('پیشی خوابش برده…')
 if(!reduced.matches)cat.animate([{transform:'none'},{transform:'rotate(-4deg) translateY(-6%)'},{transform:'rotate(2deg)'},{transform:'none'}],{duration:670,easing:'ease-in-out'})
}
function change(i,d){
 if(d<0){
  cart[i]=Math.max(0,cart[i]-step)
  render()
  talk('مقدار '+products[i]+' کم شد.')
  return
 }
 queue.push({i,amount:step})
 if(queue.length===1)prepare()
 else talk(num(queue.length-1)+' انتخاب در صف آماده‌سازی')
}
async function prepare(){
 while(queue.length){
  const {i,amount}=queue[0]
  talk(grams(amount)+' '+products[i]+'؟ چشم، الان آماده می‌کنم!')
  if(!reduced.matches){
   if($('.stage').getBoundingClientRect().bottom<innerHeight*.45)window.scrollTo({top:0,behavior:'smooth'})
   await sequence(i)
  }
  cart[i]+=amount
  render()
  queue.shift()
  if(!reduced.matches)$('#bag').animate([{transform:'none'},{transform:'translateY(3%) scale(1.07,.94)'},{transform:'scale(.98,1.03)'},{transform:'none'}],{duration:360})
  talk(grams(amount)+' '+products[i]+' گذاشتم تو کیسه. دیگه چی بدم؟')
 }
 if(pendingView){const view=pendingView;pendingView=null;show(view)}
}
function sequence(i){
 // Each viewport shows one contiguous section of the selected product.
 const x=i%2*320,y=Math.floor(i/2)*320
 cuts.innerHTML=Array.from({length:4},(_,k)=>
  '<g><svg width="52" height="111" viewBox="'+(x+80*k)+' '+y+' 80 320" preserveAspectRatio="none"><image href="food.webp" width="640" height="640"/></svg></g>').join('')
 const parts=[...cuts.children]
 const shelf=document.querySelectorAll('.product i')[i].getBoundingClientRect()
 const stage=$('.stage').getBoundingClientRect(),unit=1672/stage.width
 const sx=(shelf.left+shelf.width/2-stage.left)*unit,sy=(shelf.top+shelf.height/2-stage.top)*unit
 // Time, elbow angle, lateral reach, lift. Slow windup, quick contact and short recoil.
 const poses=[[0,-6,0,0],[370,-31,0,-5],[540,-38,-4,-7],[695,1,-12,1],[755,-5,-10,-2],[950,-27,0,-5],[1080,1,0,1],[1140,-4,0,0],[1310,-22,6,-3],[1430,1,9,2],[1500,-6,7,-2],[1670,-13,2,-2],[2020,-6,0,0]]
 const clamp=t=>Math.max(0,Math.min(1,t))
 const smooth=t=>t*t*(3-2*t)
 return new Promise(resolve=>{
  const start=performance.now()
  function tick(now){
   const t=now-start
   if(t>=2250){cuts.replaceChildren();arm.style.transform='';resolve();return}
   const j=poses.findIndex(p=>p[0]>t)
   if(j>0){
    const a=poses[j-1],b=poses[j],q=(t-a[0])/(b[0]-a[0])
    const u=b[1]-a[1]>15?q*q:smooth(q)
    const mix=n=>a[n]+(b[n]-a[n])*u
    arm.style.transform='translate('+mix(2)+'px,'+mix(3)+'px) rotate('+mix(1)+'deg)'
   }
   const arrival=smooth(clamp(t/460))
   const strikes=[695,1080,1430]
   parts.forEach((part,k)=>{
    let px=sx+(872-sx)*arrival,py=sy+(676-sy)*arrival-135*4*arrival*(1-arrival)
    let size=.57+.43*arrival,angle=0
    strikes.forEach((hit,m)=>{
     const split=smooth(clamp((t-hit)/125))
     px+=split*(k>m?6:-6)
     py-=Math.sin(split*Math.PI)*9
    })
    const flight=clamp((t-1510-k*70)/530)
    px+=(585-k*23-px)*flight
    py+=(714-py)*flight-205*4*flight*(1-flight)
    angle=flight*(k%2?115:-135)
    size*=1-.44*flight
    part.setAttribute('transform','translate('+px+' '+py+') scale('+size+') translate('+((k-1.5)*51.4)+' 0) rotate('+angle+') translate(-26 -55)')
    part.style.opacity=1-clamp((flight-.88)/.12)
   })
   requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
 })
}

