const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const lines={
 notice:['یه سفارش آزمایشی جدید داری!','سفارش تازه رسید! مدیریت رو ببین.'],
 cat:['هیس! تازه خوابش برده.','اسمش نُخوده، ولی عاشق مرغه!','باز داره خواب ماهی می‌بینه.','این سبیل‌طلا رئیس مغازه‌ست!','گوشش تکون خورد، شنیدت!','یه کم دیگه نازش کنی، خرخر می‌کنه.','صبح تا حالا سه بار چرت زده!','جای گرمشو به کسی نمی‌ده.','صدای یخچال رو از ته کوچه می‌شنوه!','فکر کنم ازت خوشش اومده.','من کار می‌کنم، نخود استراحت!','خواب نیست، داره ما رو می‌پاد.','سبیل من قشنگ‌تره یا مال نخود؟','تا بگی مرغ، بیدار می‌شه!','یه روز اومد اینجا، دیگه نرفت.','ببین چه قشنگ دستاشو جمع کرده!'],
 hello:['خوش اومدی! امروز چی می‌پزی؟','سلام به روی ماهت! چی بدم؟','صفا آوردی! برای چند نفر می‌خوای؟','سلام! امروز نوبت کبابه یا خورش؟'],
 chat:['وزنش رو پایین انتخاب کن.','روی ترازو بزن، برات وزن می‌کنم.','صفحه‌های یخچال رو ورق بزن!','نخود رو دیدی؟ اون گوشه خوابیده!','برای کتلت چرخ‌کرده می‌خوای؟','روی کیسه بزن تا خریدت رو ببینی.'],
 start:['به روی چشم!', 'چشم، الان!', 'بسیار خب!', 'چه انتخاب خوبی!', 'چشم، الان حاضره.'],
 done:['بفرما، رفت تو کیسه!', 'اینم حاضر شد، دیگه چی بدم؟', 'بفرما، نوش جان!', 'دیگه چیزی لازم نداری؟'],
 wait:['یه لحظه تا این یکی آماده بشه.','چشم، بذار اینو بذارم تو کیسه.','الان کارم تموم می‌شه!'],
 next:['چشم، اینم تو صفه!', 'حواسم هست، اینم برات می\u200cذارم.', 'بعدی رو هم یادداشت کردم.'],
 less:['چشم، ازش کم کردم.', 'بله، کمترش کردم.', 'وزنش رو برات کم کردم.'],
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
 talk(pool.last)
 if(item){
  const note=document.createElement('small')
  note.textContent=item
  $('#talk').append(note)
 }
 playVoice(kind+'-'+lines[kind].indexOf(pool.last))
}
let voiceFrame,context,playing,serial=0
let enabled=localStorage.faridSound!=='off'
const sound=$('#sound')
function labelSound(){
 sound.textContent=enabled?'صدا روشن':'صدا خاموش'
 sound.setAttribute('aria-pressed',enabled)
}
labelSound()
function unlock(){
 if(!enabled||location.protocol==='file:'||!window.AudioContext)return
 context??=new AudioContext()
 if(context.state==='suspended')context.resume().catch(()=>{})
}
document.addEventListener('click',unlock,true)
function stopVoice(){
 serial++
 if(playing){playing.onended=null;playing.stop();playing=null}
 cancelAnimationFrame(voiceFrame)
 $('#lips').style.opacity=0
}
sound.onclick=()=>{
 enabled=!enabled
 localStorage.faridSound=enabled?'on':'off'
 labelSound();stopVoice()
 if(enabled){unlock();say('hello')}
 else talk('صدا خاموش شد.')
}
async function playVoice(file){
 stopVoice()
 if(!enabled)return
 const id=serial
 try{
  if(!context){
   // Local file pages cannot fetch MP3s in Chrome. Follow the decoded 40 ms levels instead.
   const player=new Audio('voice/'+file+'.mp3')
   playing={stop:()=>player.pause()}
   player.onended=()=>{if(id===serial)stopVoice()}
   await player.play()
   if(id!==serial)return
   clearTimeout(timer)
   timer=setTimeout(()=>$('#talk').hidden=true,Math.max(2700,player.duration*1000+300))
   function syncLocal(){
    const v=parseInt(levels[file][Math.floor(player.currentTime*25)]||'0',16)/15
    $('#lips').style.opacity=Math.min(1,v*6)
    $('#lips').style.transform='scale('+(.72+.34*v)+','+v+')'
    voiceFrame=requestAnimationFrame(syncLocal)
   }
   if(!reduced.matches)syncLocal()
   return
  }
  const res=await fetch('voice/'+file+'.mp3')
  if(!res.ok)throw Error('Missing speech')
  const clip=await context.decodeAudioData(await res.arrayBuffer())
  if(id!==serial)return
  const source=context.createBufferSource()
  source.buffer=clip
  source.connect(context.destination)
  playing=source
  const lips=$('#lips'),data=clip.getChannelData(0)
  const start=context.currentTime
  let openness=0
  function animate(){
   const offset=Math.max(0,Math.floor((context.currentTime-start-.02)*clip.sampleRate))
   const end=Math.min(data.length,offset+Math.ceil(clip.sampleRate*.045))
   let power=0
   for(let i=offset;i<end;i++)power+=data[i]*data[i]
   const volume=Math.sqrt(power/Math.max(1,end-offset))
   const target=Math.min(1,Math.max(0,(volume-.008)*10))
   openness+=(target-openness)*(target>openness?.85:.56)
   lips.style.opacity=Math.min(1,openness*6)
   lips.style.transform='scale('+(.72+.34*openness)+','+openness+')'
   voiceFrame=requestAnimationFrame(animate)
  }
  source.onended=()=>{if(id===serial){playing=null;cancelAnimationFrame(voiceFrame);lips.style.opacity=0}}
  clearTimeout(timer)
  timer=setTimeout(()=>$('#talk').hidden=true,Math.max(2700,clip.duration*1000+300))
  source.start(start)
  if(!reduced.matches)animate()
 }catch{
  if(id===serial)sound.textContent='صدا در دسترس نیست'
 }
}
function look(t){
 const depth=Math.max(0,Math.min(1,(t-80)/370,(2120-t)/380))
 const down=Math.max(0,Math.min(1,(depth-.48)*2))
 const nod=[695,1080,1430].reduce((n,hit)=>n+3*Math.exp(-(((t-hit)/75)**2)),0)
 const front=depth<.25
 $('#front').style.opacity=front?1:0
 $('#portrait').style.opacity=front?0:1
 $('#middle').style.opacity=down>.55?0:1
 $('#focused').style.opacity=down>.55?1:0
 $('#portrait').style.transform='translateY('+(nod-6*(1-depth))+'px)'
 $('#mouth').setAttribute('transform',depth<.25?'translate(875 304) rotate(-15)':down<=.55?'translate(847 344)':'translate(856 '+(358+nod)+')')
}
