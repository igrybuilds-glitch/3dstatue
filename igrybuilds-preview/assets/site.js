
const s=document.querySelector('.stack');
if(s&&matchMedia('(pointer:fine)').matches){const st=s.parentElement;st.addEventListener('pointermove',e=>{const r=st.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;s.style.transform=`rotateY(${x*10}deg) rotateX(${-y*7}deg)`});st.addEventListener('pointerleave',()=>s.style.transform='')}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
