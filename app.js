const STORE_KEY = 'skillswap-demo-v1';
const DEMO_MEMBERS = [
  {id:'ava',name:'Ava Sharma'},
  {id:'liam',name:'Liam Chen'},
  {id:'maya',name:'Maya Patel'},
  {id:'noah',name:'Noah Williams'},
  {id:'zoe',name:'Zoe Martin'}
];
const DAY_MS = 24 * 60 * 60 * 1000;
function futureSlot(daysAhead,hour,minute=0){
  const d=new Date(); d.setDate(d.getDate()+daysAhead); d.setHours(hour,minute,0,0); return d.toISOString();
}
const SEED = [
  ['Python for absolute beginners','ava','Technology','Beginner',60,3,4.9,18],
  ['Figma UI design basics','maya','Design','Beginner',60,2,4.8,14],
  ['Conversational Spanish','liam','Languages','Intermediate',30,1,4.7,11],
  ['Excel & data analysis','noah','Business','Intermediate',60,3,4.9,9],
  ['Guitar chords that click','zoe','Music','Beginner',30,2,4.6,8],
  ['Calculus made visual','ava','Academics','Advanced',60,4,4.8,12],
  ['React fundamentals','liam','Technology','Intermediate',60,4,4.9,16],
  ['Canva social media kit','maya','Creative','Beginner',30,2,4.5,7],
  ['Public speaking practice','noah','Business','Intermediate',30,2,4.7,10],
  ['Japanese N5 starter','zoe','Languages','Beginner',60,3,4.9,13],
  ['Digital illustration','maya','Creative','Advanced',60,5,4.8,6],
  ['Music theory essentials','zoe','Music','Intermediate',30,1,4.6,8]
];
function createInitialState(){
  const members=DEMO_MEMBERS.map(m=>({...m,balance:10,ledger:[{id:'welcome-'+m.id,type:'Welcome bonus',reference:'Starter credits',date:new Date().toISOString(),amount:10}]}));
  const offers=SEED.map((s,i)=>({
    id:'offer-'+i,title:s[0],mentor:s[1],category:s[2],level:s[3],duration:s[4],cost:s[5],
    rating:s[6],ratingCount:s[7],slots:[1,2,3].map((day,j)=>({id:'slot-'+i+'-'+j,start:futureSlot(day,[10,14,17][j]),bookingId:null}))
  }));
  return {members,offers,sessions:[],currentMember:'ava'};
}
let state;
try{state=JSON.parse(localStorage.getItem(STORE_KEY))||createInitialState()}catch(error){state=createInitialState()}
function persist(){localStorage.setItem(STORE_KEY,JSON.stringify(state))}
function currentMember(){return state.members.find(m=>m.id===state.currentMember)}
function findMember(id){return state.members.find(m=>m.id===id)}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))}
function dateLabel(value){return new Date(value).toLocaleString('en-IN',{weekday:'short',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}
function showNotice(message,type='success'){
  const box=document.getElementById('notice');box.textContent=message;box.className='notice show '+type;
  clearTimeout(showNotice.timer);showNotice.timer=setTimeout(()=>box.className='notice',5000);
}
function navigate(pageName){
  document.querySelectorAll('.page').forEach(el=>el.classList.toggle('active',el.id==='page-'+pageName));
  document.querySelectorAll('.nav-link').forEach(el=>el.classList.toggle('active',el.dataset.page===pageName));
  document.getElementById('pageTitle').textContent={market:'Find your next skill',wallet:'Your credit wallet',sessions:'My sessions',mentor:'Mentor desk'}[pageName];
  renderAll();
}
function availableSlots(offer){return offer.slots.filter(slot=>!slot.bookingId&&new Date(slot.start)>new Date())}
function renderAll(){document.getElementById('memberSelect').value=state.currentMember;document.getElementById('avatar').textContent=currentMember().name.charAt(0);renderMarketplace();renderWallet();renderSessions();renderMentorDesk()}
function renderMarketplace(){
  const search=document.getElementById('searchInput').value.trim().toLowerCase();
  const category=document.getElementById('categoryFilter').value;
  const level=document.getElementById('levelFilter').value;
  const sort=document.getElementById('sortFilter').value;
  let offers=state.offers.filter(o=>(o.title+' '+findMember(o.mentor).name).toLowerCase().includes(search)&&(!category||o.category===category)&&(!level||o.level===level));
  if(sort==='cost-low')offers.sort((a,b)=>a.cost-b.cost);
  if(sort==='cost-high')offers.sort((a,b)=>b.cost-a.cost);
  if(sort==='rating')offers.sort((a,b)=>b.rating-a.rating);
  document.getElementById('resultCount').textContent=offers.length+' skill'+(offers.length===1?'':'s')+' found';
  document.getElementById('offerGrid').innerHTML=offers.length?offers.map(o=>{
    const slots=availableSlots(o),own=o.mentor===state.currentMember;
    const action=slots.length===0?'<span class="status Cancelled">Fully Booked</span>':own?'<span class="level">Your offer</span>':'<button class="btn btn-primary book-btn" data-book="'+o.id+'">View slots ↗</button>';
    return '<article class="offer-card"><div class="offer-top"><span class="category">'+escapeHTML(o.category)+'</span><span class="level">'+escapeHTML(o.level)+'</span></div><h3>'+escapeHTML(o.title)+'</h3><div class="mentor-name">with <b>'+escapeHTML(findMember(o.mentor).name)+'</b>'+(own?' · Your offer':'')+'</div><div class="offer-meta"><span>◷ '+o.duration+' min</span><span class="rating">★ <b>'+Number(o.rating).toFixed(1)+'</b> ('+o.ratingCount+')</span><span>'+slots.length+' open slot'+(slots.length===1?'':'s')+'</span></div><div class="offer-bottom"><div class="price">'+o.cost+' <small>credits</small></div>'+action+'</div></article>';
  }).join(''):'<div class="empty">No skills match those filters. Try changing your search.</div>';
}
function renderWallet(){
  const m=currentMember();document.getElementById('walletBalance').innerHTML=m.balance+' <small>credits</small>';
  const ledger=[...m.ledger].sort((a,b)=>new Date(b.date)-new Date(a.date));
  document.getElementById('ledgerRows').innerHTML=ledger.map(t=>'<tr><td>'+escapeHTML(t.type)+'</td><td>'+escapeHTML(t.reference)+'</td><td>'+dateLabel(t.date)+'</td><td class="'+(t.amount>=0?'amount-positive':'amount-negative')+'">'+(t.amount>0?'+':'')+t.amount+'</td></tr>').join('');
  document.getElementById('ledgerEmpty').classList.toggle('hidden',ledger.length!==0);
}
let sessionFilter='all';
function renderSessions(){
  const own=state.sessions.filter(s=>s.learner===state.currentMember);
  const active=own.filter(s=>s.status==='Booked');
  document.getElementById('activeCount').textContent=active.length+' / 3 active bookings';
  const visible=own.filter(s=>sessionFilter==='all'||s.status===sessionFilter).sort((a,b)=>new Date(a.start)-new Date(b.start));
  document.getElementById('sessionList').innerHTML=visible.length?visible.map(s=>{
    const offer=state.offers.find(o=>o.id===s.offerId),d=new Date(s.start);
    let actions='';
    if(s.status==='Booked')actions='<button class="btn btn-outline" data-cancel="'+s.id+'">Cancel</button>';
    if(s.status==='Completed'&&!s.rating)actions='<button class="btn btn-primary" data-rate="'+s.id+'">Rate session</button>';
    if(s.rating)actions='<span class="rating">★ '+s.rating+'/5</span>';
    return '<article class="session-card"><div class="session-date"><b>'+d.getDate()+'</b><small>'+d.toLocaleString('en',{month:'short'})+'</small></div><div class="session-main"><h3>'+escapeHTML(offer?offer.title:'Skill session')+'</h3><p>Booking ID: '+s.id+' · Mentor: '+escapeHTML(findMember(s.mentor).name)+'<br>'+dateLabel(s.start)+' · '+s.credits+' credits</p></div><div class="session-side"><span class="status '+s.status+'">'+s.status+'</span><div class="session-actions">'+actions+'</div></div></article>';
  }).join(''):'<div class="empty">No sessions here yet. Explore the marketplace to book your first learning session.</div>';
  document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.filter===sessionFilter));
}
function renderMentorDesk(){
  const bookings=state.sessions.filter(s=>s.mentor===state.currentMember).sort((a,b)=>new Date(a.start)-new Date(b.start));
  document.getElementById('mentorBookings').innerHTML=bookings.length?bookings.map(s=>{
    const offer=state.offers.find(o=>o.id===s.offerId);
    const action=s.status==='Booked'?'<button class="btn btn-primary" data-complete="'+s.id+'" '+(new Date(s.start)>new Date()?'disabled title="Available after session start"':'')+'>Mark completed</button>':'';
    return '<article class="session-card"><div class="session-date">◷</div><div class="session-main"><h3>'+escapeHTML(offer?offer.title:'Skill session')+'</h3><p>'+dateLabel(s.start)+' · Learner: '+escapeHTML(findMember(s.learner).name)+' · '+s.credits+' credits · '+s.id+'</p></div><div class="session-side"><span class="status '+s.status+'">'+s.status+'</span>'+action+'</div></article>';
  }).join(''):'<div class="empty">No learners have booked your offers yet. Create an offer to get started.</div>';
}
function addTransaction(memberId,type,reference,amount,bookingId){
  const m=findMember(memberId);m.balance+=amount;
  m.ledger.push({id:'tx-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),type,reference:reference+' · '+bookingId,date:new Date().toISOString(),amount});
}
let selectedOfferId=null,selectedSlotId=null;
function openBookingDialog(offerId){
  const offer=state.offers.find(o=>o.id===offerId);if(!offer)return;
  selectedOfferId=offerId;selectedSlotId=null;
  document.getElementById('modalTitle').textContent=offer.title;
  document.getElementById('modalMeta').textContent='Mentor: '+findMember(offer.mentor).name+' · '+offer.duration+' minutes';
  document.getElementById('modalCost').textContent=offer.cost+' credits';
  const slots=availableSlots(offer);
  document.getElementById('slotOptions').innerHTML=slots.map(s=>'<label class="slot-option"><span>'+dateLabel(s.start)+'</span><input type="radio" name="chosenSlot" value="'+s.id+'"></label>').join('')||'<div class="empty">No available slots.</div>';
  document.getElementById('bookingModal').classList.remove('hidden');
}
function createBooking(){
  const offer=state.offers.find(o=>o.id===selectedOfferId);
  const slot=offer&&offer.slots.find(s=>s.id===selectedSlotId);
  if(!offer||!slot)return showNotice('Choose an available time slot first.','error');
  if(offer.mentor===state.currentMember)return showNotice('You cannot book your own offer.','error');
  if(slot.bookingId||new Date(slot.start)<=new Date())return showNotice('This slot is already taken or in the past. Choose another slot.','error');
  if(currentMember().balance<offer.cost)return showNotice('Not enough credits. Your balance is '+currentMember().balance+' credits.','error');
  const active=state.sessions.filter(s=>s.learner===state.currentMember&&s.status==='Booked');
  if(active.length>=3)return showNotice('Booking limit reached. You can have only 3 active bookings at a time.','error');
  const proposedStart=new Date(slot.start).getTime(),proposedEnd=proposedStart+offer.duration*60000;
  const overlaps=active.some(s=>{
    const other=state.offers.find(o=>o.id===s.offerId),otherStart=new Date(s.start).getTime(),otherEnd=otherStart+other.duration*60000;
    return proposedStart<otherEnd&&otherStart<proposedEnd;
  });
  if(overlaps)return showNotice('This session overlaps another active booking. Choose a different time.','error');
  const bookingId='SS-'+Date.now().toString(36).toUpperCase()+'-'+Math.random().toString(36).slice(2,6).toUpperCase();
  slot.bookingId=bookingId;
  state.sessions.push({id:bookingId,offerId:offer.id,slotId:slot.id,learner:state.currentMember,mentor:offer.mentor,start:slot.start,credits:offer.cost,status:'Booked',rating:null});
  addTransaction(state.currentMember,'Booking',offer.title,-offer.cost,bookingId);
  persist();document.getElementById('bookingModal').classList.add('hidden');renderAll();
  showNotice('Booking confirmed! ID: '+bookingId+'. '+offer.cost+' credits deducted.');
}
function cancelBooking(bookingId){
  const session=state.sessions.find(s=>s.id===bookingId);
  if(!session||session.status!=='Booked')return showNotice('Only booked sessions can be cancelled.','error');
  if(session.learner!==state.currentMember)return showNotice('Only the learner can cancel this session.','error');
  const hoursBefore=(new Date(session.start)-Date.now())/3600000;
  const refund=hoursBefore>=2?session.credits:Math.floor(session.credits/2);
  session.status='Cancelled';
  const offer=state.offers.find(o=>o.id===session.offerId),slot=offer.slots.find(s=>s.id===session.slotId);
  if(slot)slot.bookingId=null;
  if(refund>0)addTransaction(session.learner,'Refund',offer.title,refund,bookingId);
  persist();renderAll();
  showNotice('Session cancelled. '+refund+' of '+session.credits+' credits refunded'+(hoursBefore>=2?' (full refund: at least 2 hours before start).':' (50% refund, rounded down).'));
}
function completeSession(bookingId){
  const session=state.sessions.find(s=>s.id===bookingId);
  if(!session||session.status!=='Booked')return showNotice('Only booked sessions can be completed.','error');
  if(session.mentor!==state.currentMember)return showNotice('Only the mentor can complete this session.','error');
  if(Date.now()<new Date(session.start).getTime())return showNotice('You can mark this session completed only after its start time.','error');
  session.status='Completed';
  const offer=state.offers.find(o=>o.id===session.offerId);
  addTransaction(session.mentor,'Earning',offer.title,session.credits,bookingId);
  persist();renderAll();showNotice('Session completed. '+session.credits+' credits added to your wallet.');
}
function rateSession(bookingId){
  const session=state.sessions.find(s=>s.id===bookingId);
  if(!session||session.status!=='Completed'||session.learner!==state.currentMember||session.rating)return showNotice('This session cannot be rated again.','error');
  const response=prompt('Rate this completed session from 1 to 5:');
  if(response===null)return;
  const rating=Number(response);
  if(!Number.isInteger(rating)||rating<1||rating>5)return showNotice('Please enter a whole number from 1 to 5.','error');
  const offer=state.offers.find(o=>o.id===session.offerId);
  offer.rating=((offer.rating*offer.ratingCount)+rating)/(offer.ratingCount+1);offer.ratingCount+=1;
  session.rating=rating;persist();renderAll();showNotice('Thanks! Your '+rating+'-star rating has been added.');
}
function submitOffer(event){
  event.preventDefault();
  const form=event.currentTarget,data=new FormData(form);
  const title=String(data.get('title')||'').trim(),category=String(data.get('category')||''),level=String(data.get('level')||'Beginner');
  const duration=Number(data.get('duration')),cost=Number(data.get('cost')),slotDate=new Date(String(data.get('slot')||''));
  if(!title||!category||!data.get('slot')||Number.isNaN(slotDate.getTime()))return showNotice('Complete every field and choose a valid time slot.','error');
  if(slotDate<=new Date())return showNotice('The time slot must be in the future.','error');
  if(slotDate>new Date(Date.now()+7*DAY_MS))return showNotice('Choose a time slot within the next 7 days.','error');
  if(![30,60].includes(duration)||!Number.isInteger(cost)||cost<1||cost>5)return showNotice('Duration must be 30 or 60 minutes and cost must be 1–5 credits.','error');
  state.offers.push({id:'offer-'+Date.now(),title,mentor:state.currentMember,category,level,duration,cost,rating:0,ratingCount:0,slots:[{id:'slot-'+Date.now(),start:slotDate.toISOString(),bookingId:null}]});
  persist();form.reset();renderAll();showNotice('Your skill offer is now live in the marketplace.');
}
function resetDemo(){
  if(!confirm('Reset all demo members, bookings, offers, ratings and wallets to the original sample data?'))return;
  state=createInitialState();persist();sessionFilter='all';renderAll();showNotice('Demo data has been reset.');
}
function exportLedger(){
  const rows=[['Transaction','Session / Reference','Date','Amount'],...currentMember().ledger.map(t=>[t.type,t.reference,t.date,t.amount])];
  const csv=rows.map(row=>row.map(value=>'"'+String(value).replace(/"/g,'""')+'"').join(',')).join('\n');
  const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));link.download='skillswap-ledger.csv';link.click();URL.revokeObjectURL(link.href);
}
document.getElementById('navigation').addEventListener('click',event=>{const button=event.target.closest('[data-page]');if(button)navigate(button.dataset.page)});
document.getElementById('memberSelect').innerHTML=DEMO_MEMBERS.map(m=>'<option value="'+m.id+'">'+m.name+'</option>').join('');
document.getElementById('memberSelect').addEventListener('change',event=>{state.currentMember=event.target.value;persist();renderAll();showNotice('Switched workspace to '+currentMember().name+'.')});
['searchInput','categoryFilter','levelFilter','sortFilter'].forEach(id=>document.getElementById(id).addEventListener(id==='searchInput'?'input':'change',renderMarketplace));
document.getElementById('offerGrid').addEventListener('click',event=>{const button=event.target.closest('[data-book]');if(button)openBookingDialog(button.dataset.book)});
document.getElementById('slotOptions').addEventListener('change',event=>{if(event.target.name==='chosenSlot'){selectedSlotId=event.target.value;document.querySelectorAll('.slot-option').forEach(label=>label.classList.toggle('selected',label.querySelector('input').checked))}});
document.getElementById('confirmBooking').addEventListener('click',createBooking);
document.getElementById('closeModal').addEventListener('click',()=>document.getElementById('bookingModal').classList.add('hidden'));
document.getElementById('bookingModal').addEventListener('click',event=>{if(event.target.id==='bookingModal')event.currentTarget.classList.add('hidden')});
document.getElementById('sessionTabs').addEventListener('click',event=>{const button=event.target.closest('[data-filter]');if(button){sessionFilter=button.dataset.filter;renderSessions()}});
document.getElementById('sessionList').addEventListener('click',event=>{const cancel=event.target.closest('[data-cancel]'),rate=event.target.closest('[data-rate]');if(cancel)cancelBooking(cancel.dataset.cancel);if(rate)rateSession(rate.dataset.rate)});
document.getElementById('mentorBookings').addEventListener('click',event=>{const button=event.target.closest('[data-complete]');if(button)completeSession(button.dataset.complete)});
document.getElementById('offerForm').addEventListener('submit',submitOffer);
document.getElementById('exportLedger').addEventListener('click',exportLedger);
document.getElementById('resetDemo').addEventListener('click',resetDemo);
const today=new Date();document.getElementById('currentDate').textContent=today.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const minDate=new Date();minDate.setMinutes(minDate.getMinutes()-minDate.getTimezoneOffset());minDate.setDate(minDate.getDate()+1);minDate.setHours(8,0,0,0);
document.getElementById('newOfferSlot').min=minDate.toISOString().slice(0,16);
document.getElementById('newOfferSlot').max=new Date(Date.now()+7*DAY_MS).toISOString().slice(0,16);
persist();renderAll();
