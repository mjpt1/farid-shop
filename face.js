const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const lines={
 notice:['یه سفارش آزمایشی جدید داری!','سفارش تازه رسید! مدیریت رو ببین.'],
 cat:['هیس! تازه خوابش برده.','اسمش نخودِه، ولی عاشق مرغه!','باز داره خواب ماهی می‌بینه.','این سبیل‌طلا رئیس مغازه‌ست!','گوشش تکون خورد، شنیدت!','یه کم دیگه نازش کنی، خرخر می‌کنه.','صبح تا حالا سه بار چرت زده!','جای گرمشو به کسی نمی‌ده.','صدای یخچال رو از ته کوچه می‌شنوه!','فکر کنم ازت خوشش اومده.','من کار می‌کنم، نخود استراحت!','خواب نیست، داره ما رو می‌پاد.','سبیل من قشنگ‌تره یا مال نخود؟','با صدای مرغ گفتن بیدار می‌شه!','یه روز اومد اینجا، دیگه نرفت.','ببین چه قشنگ دستاشو جمع کرده!'],
 hello:['خوش اومدی! امروز چی می‌پزی؟','سلام به روی ماهت! چی بدم؟','صفا آوردی! برای چند نفر می‌خوای؟','سلام! امروز نوبت کبابه یا خورش؟'],
 chat:['وزنش رو پایین انتخاب کن.','روی ترازو بزن، برات وزن می‌کنم.','جوجه زعفرونی توی فهرست محصولاته.','نخود رو دیدی؟ اون گوشه خوابیده!','برای کتلت چرخ‌کرده می‌خوای؟','روی کیسه بزن تا خریدت رو ببینی.'],
 start:['چشم! {item} رو آماده می‌کنم.','{item}؟ به روی چشم!','الان {item} رو برات می‌ذارم.','یه لحظه تا {item} رو آماده کنم.','{item}، چه انتخاب خوبی!'],
 done:['{item} رفت تو کیسه!','بفرما، {item} هم آماده شد.','{item} حاضر شد. دیگه چی بدم؟','اینم {item}، نوش جان!'],
 wait:['یه لحظه تا این یکی آماده بشه.','چشم، بذار اینو بذارم تو کیسه.','الان کارم تموم می‌شه!'],
 next:['چشم، {item} هم تو صفه.','یادم هست، {item} مونده.','بعدی رو هم یادداشت کردم، {item}.'],
 less:['از {item} کم کردم.','چشم، {item} کمتر شد.','وزن {item} رو کم کردم.'],
 bye:['نوش جان! باز هم بیا.','به شادی دور هم بخورین!','دست‌پختت حرف نداره، نوش جان!']
}
const pools={}
function say(kind,item=''){
 const pool=pools[kind]??={unused:[],last:sessionStorage.getItem('line-'+kind)}
 if(!pool.unused.length)pool.unused=[...lines[kind]]
 let j=Math.floor(Math.random()*pool.unused.length)
 if(pool.unused[j]===pool.last)j=(j+1)%pool.unused.length
 pool.last=pool.unused.splice(j,1)[0]
 sessionStorage.setItem('line-'+kind,pool.last)
 talk(pool.last.replace('{item}',item))
}
let voiceFrame
function speak(text){
 cancelAnimationFrame(voiceFrame)
 const lips=$('#lips')
 lips.style.opacity=0
 if(reduced.matches)return
 const start=performance.now(),beats=Array.from(text)
 function animate(now){
  const t=(now-start)/79,c=beats[Math.floor(t)]
  if(!c||t>32){lips.style.opacity=0;return}
  const open=/[اَآو]/.test(c)?1:/[بپم ،.!؟]/.test(c)?.06:.62
  const h=.12+open*(.58+.42*Math.sin(t*2.7))
  lips.style.opacity=Math.min(1,h*3)
  lips.style.transform='scale('+(c==='و'?.72:1)+','+h+')'
  voiceFrame=requestAnimationFrame(animate)
 }
 voiceFrame=requestAnimationFrame(animate)
}
function look(t){
 const depth=Math.max(0,Math.min(1,(t-80)/370,(2120-t)/380))
 const down=Math.max(0,Math.min(1,(depth-.48)*2))
 const nod=[695,1080,1430].reduce((n,hit)=>n+3*Math.exp(-(((t-hit)/75)**2)),0)
 $('#portrait').style.opacity=Math.min(1,depth*2)
 $('#focused').style.opacity=down
 $('#portrait').style.transform='translateY('+(nod-6*(1-depth))+'px)'
 $('#mouth').setAttribute('transform',depth<.25?'translate(875 304) rotate(-15)':depth<.7?'translate(847 344)':'translate(856 '+(358+nod)+')')
}
