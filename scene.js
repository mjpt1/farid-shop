const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let greeting=0
$('#hello').onclick=()=>{talk(['سلام! چی برات آماده کنم؟','وزن رو انتخاب کن، بعد روی گوشت بزن.','روی ترازو بزن تا وزن خریدت رو ببینی.'][greeting++%3])}
function show(type){
 if(queue.length){pendingView=type;talk('یه لحظه، دارم سفارشت رو آماده می‌کنم.');return}
 const w=cart.reduce((a,b)=>a+b)
 const weighing=type==='scale', checkout=type==='checkout', receipt=type==='receipt'
 $('#title').textContent=weighing?'ترازو':receipt?'سفارش آزمایشی ثبت شد':checkout?'فاکتور خرید':'تابلوی خرید'
 $('#bill').innerHTML=(weighing?'<div class="readout">'+grams(w)+'</div>وزن سفارش فعلی':receipt?'شماره سفارش '+num(Math.floor(Math.random()*9000+1000)):'')+
 (w?cart.map((n,i)=>n?'<p class="line">'+products[i]+'<b>'+grams(n)+'</b>'+(weighing?'':money(rates[i]*n/1000))+'</p>':'').join(''):'<p>هنوز چیزی انتخاب نکردی.</p>')+
 (weighing?'':'<div class="sum">'+num(cart.filter(Boolean).length)+' نوع کالا · '+grams(w)+'<b>'+$('#total').textContent+'</b></div>')
 $('.primary').hidden=!w||weighing
 $('.primary').textContent=receipt?'سفارش جدید':checkout?'تأیید سفارش آزمایشی':'مشاهده فاکتور'
 $('dialog small').hidden=!checkout&&!receipt
 $('#close').textContent=receipt?'بستن':'بازگشت'
 $('.primary').onclick=()=>receipt?modal.close():show(checkout?'receipt':'checkout')
 if(receipt){cart.fill(0);render();modal.onclose=()=>{modal.onclose=null;window.scrollTo(0,0);talk('نوش جان! باز هم بیا.')}}
 if(!modal.open)modal.showModal()
}
$('#scale').onclick=()=>show('scale')
$('#openBag').onclick=()=>show('cart')
$('.board').onclick=e=>{if(!e.target.closest('.line button'))show('cart')}
$('.order').onclick=()=>show(queue.length||cart.some(Boolean)?'checkout':'cart')
$('#close').onclick=()=>modal.close()
render()
setTimeout(()=>{if(!modal.open&&!cart.some(Boolean)&&!timer)talk('سلام! امروز چی میل داری؟')},900)
