(function(){
  var els=document.querySelectorAll('.reveal');
  if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches){
    els.forEach(function(e){e.classList.add('in')});return;
  }
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.1});
  els.forEach(function(e){io.observe(e)});
  var f=document.querySelector('form.quote');
  if(f){f.addEventListener('submit',function(ev){ev.preventDefault();
    var d=new FormData(f);
    var body='Name: '+d.get('name')+'\nBusiness: '+d.get('business')+'\nCity: '+d.get('city')+'\nI need: '+d.get('pillar')+'\nCurrent website / Maps link: '+d.get('link')+'\nBiggest enquiry leak: '+d.get('leak')+'\nPreferred call time (10 AM–10 PM IST): '+d.get('time');
    location.href='mailto:igrybuilds@gmail.com?subject='+encodeURIComponent('Get a Quote — 15-minute call')+'&body='+encodeURIComponent(body);
  })}
})();
