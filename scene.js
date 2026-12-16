const bill=$('#bill'),primary=$('.primary'),closeBtn=$('#close')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll('>','&gt;')
const orders=JSON.parse(localStorage.faridOrders||'[]')
function saveOrders(){
 localStorage.faridOrders=JSON.stringify(orders)
 const n=orders.filter(o=>!o.seen).length
 $('#badge').textContent=n?num(n):''
}
let shelfPage=0
function fridge(page){
 const active=store.goods.flatMap((g,i)=>g.active?[i]:[])
 const count=Math.max(1,Math.ceil(active.length/4))
 shelfPage=(page+count)%count
 $('#pager').hidden=count===1
 $('#pager span').textContent=num(shelfPage+1)+' از '+num(count)
 const shelf=$('.shelf')
 shelf.replaceChildren()
 active.slice(shelfPage*4,shelfPage*4+4).forEach(i=>{
  const g=store.goods[i]
  const btn=document.createElement('button')
  btn.className='product';btn.dataset.i=i
  btn.innerHTML=icon(i)+'<span>'+products[i]+'<small>کیلویی '+num(g.price)+'</small></span>'
  btn.onclick=()=>change(i,1)
  shelf.append(btn)
 })
 if(!active.length)shelf.textContent='محصولی موجود نیست'
 if(!reduced.matches)shelf.animate([{opacity:.35,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:200})
}
$('#prevPage').onclick=()=>fridge(shelfPage-1)
$('#nextPage').onclick=()=>fridge(shelfPage+1)
let touchStart
$('.shelf').addEventListener('touchstart',e=>{touchStart=e.touches[0]},{passive:true})
$('.shelf').addEventListener('touchend',e=>{
 if(!touchStart||$('#pager').hidden)return
 const dx=e.changedTouches[0].clientX-touchStart.clientX
 const dy=e.changedTouches[0].clientY-touchStart.clientY
 if(Math.abs(dx)>38&&Math.abs(dx)>Math.abs(dy)){
  e.preventDefault()
  fridge(shelfPage+(dx<0?1:-1))
 }
 touchStart=null
},{passive:false})
function refresh(){
 store.goods.forEach((g,i)=>{
  products[i]=esc(g.name); rates[i]=g.price
  cart[i]=g.active?(cart[i]||0):0
 })
 fridge(shelfPage)
 render()
}
function panel(title,html,action,fn,wide=false){
 modal.classList.toggle('wide',wide)
 $('#title').textContent=title
 bill.innerHTML=html
 primary.hidden=!action;primary.textContent=action||'';primary.onclick=fn||null
 closeBtn.textContent='بازگشت'
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
const line=(a,b)=>'<div class="line"><span>'+a+'</span><b>'+b+'</b></div>'
const subtotal=()=>cart.reduce((s,n,i)=>s+Math.round(n*rates[i]/1000),0)
function summary(scale=false){
 return cart.map((n,i)=>n?line(products[i]+' · '+grams(n),scale?'':money(Math.round(n*rates[i]/1000))):'').join('')
}
function show(type){
 if(queue.length){pendingView=type;say('wait');return}
 const w=cart.reduce((a,b)=>a+b,0)
 if(!w)return panel('سبد خرید','<p>هنوز محصولی انتخاب نکردی.</p>','دیدن محصولات',()=>catalog())
 if(type==='scale')return panel('ترازو','<div class="readout">'+grams(w)+'</div>'+summary(true))
 if(type==='cart')return panel('تابلوی خرید',summary()+line('جمع خرید',money(subtotal())),'ثبت سفارش',()=>show('checkout'))
 checkout()
}
function checkout(){
 if(!store.zones.length)return panel('ارسال غیرفعال است','ابتدا در بخش مدیریت یک محدوده تعریف کنید.')
 panel('سفارش آزمایشی',summary()+line('جمع کالاها',money(subtotal()))+
 '<form id="delivery" autocomplete="off"><small>فقط اطلاعات ساختگی وارد کنید. هیچ سفارشی ارسال نمی‌شود.</small>'+
 '<button type="button" class="link" id="sample">پر کردن با اطلاعات نمونه</button>'+
 '<label>نام و نام خانوادگی<input required name="customer" minlength="3" maxlength="60"></label>'+
 '<label>شماره همراه<input required dir="ltr" type="tel" name="phone" placeholder="09xxxxxxxxx" maxlength="11"></label>'+
 '<label>محدودهٔ ارسال<select name="zone">'+store.zones.map((z,i)=>'<option value="'+i+'">'+esc(z.name)+' · '+money(z.fee)+'</option>').join('')+'</select></label>'+
 '<label>آدرس دقیق<textarea required name="address" minlength="8" maxlength="240"></textarea></label>'+
 '<p>پرداخت در محل با کارتخوان سیار پیک</p><div id="totals"></div></form>','تأیید سفارش آزمایشی',()=>form.requestSubmit())
 const form=$('#delivery'),f=form.elements
 $('#sample').onclick=()=>{f.customer.value='مشتری نمونه';f.phone.value='09000000000';f.address.value='خیابان نمونه، کوچه آزمایشی، پلاک ۱';f.phone.setCustomValidity('')}
 f.phone.oninput=()=>{f.phone.value=digits(f.phone.value);f.phone.setCustomValidity('')}
 f.zone.onchange=()=>{
  const fee=store.zones[f.zone.value].fee
  $('#totals').innerHTML=line('هزینهٔ پیک',money(fee))+line('جمع نهایی',money(subtotal()+fee))
 }
 f.zone.onchange()
 form.onsubmit=e=>{
  e.preventDefault()
  if(!/^09[0-9]{9}$/.test(f.phone.value)){f.phone.setCustomValidity('شمارهٔ همراه ۱۱ رقمی با ۰۹ شروع می‌شود.');form.reportValidity();return}
  if(f.customer.value.trim().length<3||f.address.value.trim().length<8){alert('نام و آدرس را کامل وارد کنید.');return}
  const zone=store.zones[f.zone.value]
  const order={id:Date.now(),date:new Date().toLocaleString('fa-IR'),zone:zone.name,fee:zone.fee,total:subtotal()+zone.fee,
   items:cart.flatMap((n,i)=>n?[store.goods[i].name+' · '+grams(n)+' · '+money(Math.round(n*rates[i]/1000))]:[])}
  // Keep contact fields in memory only for this page.
  contacts.set(order.id,[f.customer.value,f.phone.value,f.address.value])
  orders.unshift(order);orders.splice(100);saveOrders()
  cart.fill(0);render()
  panel('سفارش آزمایشی ثبت شد',receipt(order)+'<small>این رسید فقط در همین مرورگر است. پرداخت و ارسال انجام نمی‌شود.</small>','سفارش جدید',()=>modal.close())
  closeBtn.textContent='بستن'
  modal.addEventListener('close',()=>{window.scrollTo(0,0);say('bye')},{once:true})
 }
}
const contacts=new Map()
function receipt(o){
 return '<article><b>شماره '+num(o.id%10000000).replaceAll('٬','')+'</b> · '+esc(o.date)+'<p>'+o.items.map(esc).join('<br>')+'</p>'+
 (contacts.has(o.id)?'<p>'+contacts.get(o.id).map(esc).join(' · ')+'</p>':'')+line(esc(o.zone)+' · پیک',money(o.fee))+line('پرداخت در محل',money(o.total))+'</article>'
}
function catalog(filter=-1){
 const list=store.goods.map((g,i)=>g.active&&(filter===-1||g.category===filter)?
 '<button class="tile" data-id="'+i+'">'+icon(i)+'<b>'+products[i]+'</b><small>'+money(g.price)+' / کیلو</small><span>افزودن '+grams(step)+' +</span></button>':'').join('')
 panel('محصولات','<p>قیمت‌های نمونه · '+(store.date?'آخرین ویرایش '+esc(store.date):'قابل تغییر در مدیریت')+'</p>'+
 '<div class="tabs">'+['همه',...categories].map((s,i)=>'<button aria-pressed="'+(filter===i-1)+'" onclick="catalog('+(i-1)+')">'+s+'</button>').join('')+'</div>'+
 '<label>وزن هر انتخاب (گرم)<input id="quantity" type="number" min="50" max="20000" step="1" value="'+step+'" required></label>'+
 '<div class="grid">'+(list||'این دسته فعلاً موجود نیست.')+'</div>',null,null,true)
 const input=$('#quantity')
 input.oninput=()=>{if(input.validity.valid)document.querySelectorAll('.tile span').forEach(s=>s.textContent='افزودن '+grams(+input.value)+' +')}
 document.querySelectorAll('.tile').forEach(btn=>btn.onclick=()=>{
  if(!input.reportValidity())return
  step=+input.value
  document.querySelectorAll('.weights button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===grams(step)))
  $('#custom').setAttribute('aria-pressed',![250,500,1000].includes(step))
  $('#custom').textContent=[250,500,1000].includes(step)?'وزن دلخواه':grams(step)
  modal.close();window.scrollTo(0,0);change(+btn.dataset.id,1)
 })
}
const digits=s=>s.replace(/[۰-۹٠-٩]/g,c=>String(c.charCodeAt(0)%16))
function admin(tab=0){
 if(queue.length){say('wait');return}
 const tabs='<small>مدیریت آزمایشی · تغییرات فقط در همین مرورگر ذخیره می‌شوند.</small><div class="tabs">'+['محصولات و قیمت','محدوده و پیک','سفارش‌ها'].map((s,i)=>'<button aria-pressed="'+(i===tab)+'" onclick="admin('+i+')">'+s+'</button>').join('')+'</div>'
 if(tab===2){
  panel('مدیریت فروشگاه',tabs+(orders.map(o=>(o.seen?'':'<strong>سفارش جدید</strong>')+receipt(o)).join('')||'<p>هنوز سفارشی ثبت نشده.</p>'),orders.length?'خوانده شدن همه':'',()=>{orders.forEach(o=>o.seen=true);saveOrders();admin(2)},true)
  return
 }
 const zones=tab===1
 const rows=structuredClone(zones?store.zones:store.goods)
 panel('مدیریت فروشگاه',tabs+'<form id="editor"></form><button class="link" id="add">+ افزودن '+(zones?'محدوده':'محصول')+'</button><p id="feedback" role="status"></p>','ذخیرهٔ تغییرات',()=>editor.requestSubmit(),true)
 const editor=$('#editor')
 function add(g){
  const row=document.createElement('fieldset')
  row.innerHTML='<label>نام<input required maxlength="'+(zones?32:18)+'" value="'+esc(g.name)+'"></label><label>'+(zones?'پیک':'هر کیلو')+' (تومان)<input type="number" min="'+(zones?0:1)+'" max="100000000" required value="'+(zones?g.fee:g.price)+'"></label>'+
   (zones?'<button type="button" class="link">حذف</button>':'<label>دسته<select>'+categories.map((c,i)=>'<option '+(i===g.category?'selected':'')+'>'+c+'</option>').join('')+'</select></label><label>عکس<select>'+defaults.map(d=>'<option '+(d.id===g.id?'selected':'')+'>'+d.name+'</option>').join('')+'</select></label><label><input type="checkbox" '+(g.active?'checked':'')+'> موجود</label>')
  if(zones)row.querySelector('button').onclick=()=>row.remove()
  editor.append(row)
 }
 rows.forEach(add)
 $('#add').onclick=()=>{add({name:'',fee:0,price:1,active:true});editor.lastChild.querySelector('input').focus()}
 editor.onsubmit=e=>{
  e.preventDefault()
  const values=[...editor.children].map(row=>{
   const [title,amount,category,photo,active]=row.querySelectorAll('input,select')
   const name=title.value.trim()
   return zones?{name,fee:+amount.value}:{name,price:+amount.value,category:category.selectedIndex,id:photo.selectedIndex,active:active.checked}
  })
  if(values.some(v=>!v.name)||new Set(values.map(v=>v.name)).size!==values.length){$('#feedback').textContent='نام‌ها باید کامل و غیرتکراری باشند.';return}
  if(zones)store.zones=values
  else{store.goods=values;store.date=new Date().toLocaleDateString('fa-IR')}
  localStorage.faridSettings=JSON.stringify(store);refresh()
  $('#feedback').textContent='تغییرات ذخیره شد.'
 }
}
$('#qr').onclick=()=>panel('کد فروشگاه','<img width="220" style="max-width:100%" src="farid-qr.png" alt="کد ورود به فروشگاه"><p>برای چاپ روی تراکت، نسخهٔ برداری را دریافت کنید.</p><p><a download href="farid-qr.svg">دانلود SVG</a> · <a download href="farid-qr.png">دانلود PNG</a></p>')
$('#browse').onclick=()=>catalog()
$('#manage').onclick=()=>admin(orders.some(o=>!o.seen)?2:0)
let greeted=false
$('#hello').onclick=()=>{say(greeted?'chat':'hello');greeted=true}
$('#scale').onclick=()=>show('scale')
$('#openBag').onclick=()=>show('cart')
$('.board').onclick=e=>{if(!e.target.closest('.line button'))show('cart')}
$('.order').onclick=()=>show('checkout')
closeBtn.onclick=()=>modal.close()
modal.addEventListener('close',()=>bill.replaceChildren())
const custom=document.createElement('button')
custom.id='custom';custom.textContent='وزن دلخواه';custom.onclick=()=>catalog()
$('.weights').append(custom)
refresh();saveOrders()
window.addEventListener('storage',e=>{
 if(e.key==='faridOrders'&&e.newValue){
  orders.splice(0,orders.length,...JSON.parse(e.newValue))
  const n=orders.filter(o=>!o.seen).length
  $('#badge').textContent=n?num(n):''
  if(n)say('notice')
 }
})
setTimeout(()=>{if(!modal.open&&!cart.some(Boolean)&&!timer)talk('سلام! برای شنیدن صدام روی من بزن.')},900)
