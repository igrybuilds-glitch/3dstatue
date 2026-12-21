const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in')}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
const queries=['best architect in Ajmer','best wedding planner in Jaipur','best jeweller near me','best automation agency in Rajasthan'];
const q=document.getElementById('query');
if(q){let i=0;setInterval(()=>{i=(i+1)%queries.length;q.style.opacity=0;setTimeout(()=>{q.textContent=queries[i];q.style.opacity=1},300)},3400);q.style.transition='opacity .3s'}
const form=document.getElementById('quoteForm');
if(form){form.addEventListener('submit',e=>{e.preventDefault();document.getElementById('formMsg').textContent='Preview only — live form wiring on launch. Your details were not sent.'})}
