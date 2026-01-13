const faqs = document.querySelectorAll('.faq');

faqs.forEach(faq => {
  faq.querySelector(".faq-header").addEventListener("click",()=>{
    faq.classList.toggle("active");
  })
});

/* ===== EmailJS configuration =====
   Replace these placeholders with your EmailJS values. You can set the same template for both forms or
   provide distinct templates for the inquiry and bleed forms. If values are the placeholder strings,
   the script will fall back to opening the user's mail client.
*/
const EMAILJS_CONF = {
  SERVICE_ID: 'your_service_id',
  TEMPLATE_INQUIRY: 'your_template_id',
  TEMPLATE_BLEED: 'your_template_id',
  PUBLIC_KEY: 'your_public_key'
};

// Destination email for template or mailto fallbacks. Update to your address.
EMAILJS_CONF.TO_EMAIL = 'pascaliwuji4@gmail.com';

// Try to init EmailJS early if the public key is set and the SDK is present
if(window.emailjs && EMAILJS_CONF.PUBLIC_KEY && EMAILJS_CONF.PUBLIC_KEY !== 'your_public_key'){
  try{ emailjs.init(EMAILJS_CONF.PUBLIC_KEY); }catch(e){ console.warn('EmailJS init failed', e); }
}
// Expose a small validator so you can check configuration from the console
function validateEmailJS(){
  const sdk = !!window.emailjs;
  const configured = sdk && EMAILJS_CONF.SERVICE_ID && EMAILJS_CONF.SERVICE_ID !== 'your_service_id' && EMAILJS_CONF.PUBLIC_KEY && EMAILJS_CONF.PUBLIC_KEY !== 'your_public_key' && (EMAILJS_CONF.TEMPLATE_INQUIRY && EMAILJS_CONF.TEMPLATE_INQUIRY !== 'your_template_id');
  console.info('EmailJS SDK present:', sdk, 'Configured:', configured);
  return { sdkLoaded: sdk, configured, service: EMAILJS_CONF.SERVICE_ID, templateInquiry: EMAILJS_CONF.TEMPLATE_INQUIRY, templateBleed: EMAILJS_CONF.TEMPLATE_BLEED };
}
window.validateEmailJS = validateEmailJS;

    const logo = document.getElementById("logo");
    const fullText = "XC jecks";
    let minLength = 2; // leave only "S"

    window.addEventListener("scroll", () => {
      let scroll = window.scrollY;
      let maxScroll = 300; // adjust scroll distance for full effect

      // calculate how many letters to keep based on scroll
      let keep = Math.max(
        minLength,
        fullText.length - Math.floor((scroll / maxScroll) * fullText.length)
      );

      logo.textContent = fullText.slice(0, keep);
    });

    // Note: "Get in touch" now links to a separate contact page (contact.html)

    // Handle inquiry form submission
    const inquiryForm = document.getElementById('inquiry-form');
    const inquiryStatus = document.getElementById('inquiry-status');
    if(inquiryForm){
          // Add class to form container to be observed by JS-controlled animations
          inquiryForm.classList.add('animate-on-scroll');

          // Setup modal references
          const inquiryModal = document.getElementById('inquiry-modal');
          const modalClose = document.getElementById('modal-close');

          // Close modal helper
          function closeModal(){
            if(!inquiryModal) return;
            inquiryModal.style.display = 'none';
            inquiryModal.setAttribute('aria-hidden','true');
          }

          if(modalClose){ modalClose.addEventListener('click', closeModal); }
          window.addEventListener('keydown', (ev)=>{ if(ev.key === 'Escape'){ closeModal(); } });

          // Intersection observer to reveal elements when in viewport
          if('IntersectionObserver' in window){
            const io = new IntersectionObserver((entries)=>{
              entries.forEach(entry => {
                if(entry.isIntersecting){
                  entry.target.classList.add('is-visible');
                  io.unobserve(entry.target);
                }
              });
            }, { threshold: 0.12 });

            // observe hero, each process step, pricing cards and the inquiry form
            document.querySelectorAll('.animate-on-scroll').forEach(el => io.observe(el));
            document.querySelectorAll('.process li').forEach(el => io.observe(el));
            document.querySelectorAll('.pricing-card').forEach(el => io.observe(el));
          } else {
            // fallback: reveal all
            document.querySelectorAll('.animate-on-scroll, .process li, .pricing-card').forEach(el => el.classList.add('is-visible'));
          }

          // Pricing card micro-tilt (mouse-driven)
          document.querySelectorAll('.pricing-card').forEach(card => {
            // adaptive text color based on image brightness
            (function adaptTextFromImage(){
              const img = card.querySelector('.pricing-card-media');
              function markLight(){ card.classList.add('light'); card.classList.remove('dark'); }
              function markDark(){ card.classList.add('dark'); card.classList.remove('light'); }

              if(!img){ markLight(); return; }

              function analyze(){
                try{
                  const canvas = document.createElement('canvas');
                  const ctx = canvas.getContext('2d');
                  const W = Math.min(40, img.naturalWidth || 40);
                  const H = Math.min(40, img.naturalHeight || 40);
                  canvas.width = W; canvas.height = H;
                  ctx.drawImage(img, 0, 0, W, H);
                  const data = ctx.getImageData(0,0,W,H).data;
                  let total = 0, count = 0;
                  for(let i=0;i<data.length;i+=4){
                    const r = data[i], g = data[i+1], b = data[i+2];
                    const lum = 0.299*r + 0.587*g + 0.114*b;
                    total += lum; count++;
                  }
                  const avg = total / count;
                  if(avg < 130) markDark(); else markLight();
                }catch(e){
                  // if cross-origin or broken, default to light
                  markLight();
                }
              }

              if(img.complete && img.naturalWidth){ analyze(); }
              else { img.addEventListener('load', analyze); img.addEventListener('error', markLight); }
            })();
            card.addEventListener('mousemove', (e)=>{
              const rect = card.getBoundingClientRect();
              const px = (e.clientX - rect.left) / rect.width; // 0..1
              const py = (e.clientY - rect.top) / rect.height; // 0..1
              const rotateY = (px - 0.5) * 8; // -4..4 deg
              const rotateX = (0.5 - py) * 6; // -3..3 deg
              card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px) scale(1.01)`;
            });
            card.addEventListener('mouseleave', ()=>{ card.style.transform = ''; });
          });
      inquiryForm.addEventListener('submit', (e)=>{
        e.preventDefault();
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const project = document.getElementById('project').value;
        const budget = document.getElementById('budget').value.trim();
        const message = document.getElementById('message').value.trim();

        if(!name || !email || !message){
          if(inquiryStatus) inquiryStatus.textContent = 'Please fill out name, email and a short message.';
          return;
        }

            // Prefer sending via EmailJS (client-side) — configure the IDs below
            // Use centralized EmailJS config from top of file
            const SERVICE_ID = EMAILJS_CONF.SERVICE_ID;
            const TEMPLATE_ID = EMAILJS_CONF.TEMPLATE_INQUIRY;
            const PUBLIC_KEY = EMAILJS_CONF.PUBLIC_KEY;

            const submitBtn = inquiryForm.querySelector('.submit-btn');
            if(submitBtn){ submitBtn.disabled = true; submitBtn.classList.add('loading'); }

            const company = document.getElementById('company') ? document.getElementById('company').value.trim() : '';

            const templateParams = {
              name,
              email,
              company,
              project,
              budget,
              message,
              to_email: EMAILJS_CONF.TO_EMAIL
            };

            // If EmailJS is loaded and the user replaced the placeholders, send via EmailJS
            if(window.emailjs && SERVICE_ID && SERVICE_ID !== 'your_service_id' && TEMPLATE_ID && TEMPLATE_ID !== 'your_template_id' && PUBLIC_KEY && PUBLIC_KEY !== 'your_public_key'){
              try{
                emailjs.init(PUBLIC_KEY);
                emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams)
                  .then((response)=>{
                    // Show success modal instead of only status text
                    if(inquiryModal){ inquiryModal.style.display = 'flex'; inquiryModal.setAttribute('aria-hidden','false'); }
                    if(inquiryStatus) inquiryStatus.textContent = 'Thanks — your enquiry is on its way.';
                    inquiryForm.reset();
                  })
                  .catch((err)=>{
                    console.error('EmailJS error', err);
                    if(inquiryStatus) inquiryStatus.textContent = 'Sorry — sending failed. We opened your email client as a fallback.';
                    // fallback to mailto
                    const subject = `Website enquiry — ${project}`;
                    const body = `Name: ${name}%0D%0AEmail: ${email}%0D%0ABudget: ${budget}%0D%0A%0D%0AMessage:%0D%0A${encodeURIComponent(message)}`;
                    const recipient = EMAILJS_CONF.TO_EMAIL || '';
                    window.location.href = `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(subject)}&body=${body}`;
                  })
                  .finally(()=>{ if(submitBtn){ submitBtn.disabled = false; submitBtn.classList.remove('loading'); } });
              }catch(e){
                console.error('EmailJS unexpected error', e);
                if(inquiryStatus) inquiryStatus.textContent = 'Unexpected error; try emailing us directly.';
                if(submitBtn){ submitBtn.disabled = false; submitBtn.classList.remove('loading'); }
              }
            }else{
              // EmailJS not configured - fallback to open mail client
              const subject = `Website enquiry — ${project}`;
              const body = `Name: ${name}%0D%0AEmail: ${email}%0D%0ABudget: ${budget}%0D%0A%0D%0AMessage:%0D%0A${encodeURIComponent(message)}`;
              window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${body}`;
              if(inquiryStatus) inquiryStatus.textContent = 'Thanks! Your email client should open — if it does not, copy your message and email us directly.';
              // show modal as confirmation as well if client didn't open
              if(inquiryModal){ inquiryModal.style.display = 'flex'; inquiryModal.setAttribute('aria-hidden','false'); }
              inquiryForm.reset();
              if(submitBtn){ submitBtn.disabled = false; submitBtn.classList.remove('loading'); }
            }
      });

      // Card CTA clicks should reveal & focus the inquiry form
      document.querySelectorAll('.card-cta').forEach(btn => {
        btn.addEventListener('click', (e)=>{
          e.preventDefault();
          // if this is an anchor with href (tel/mailto) the default will navigate; preserve that behavior
          const href = btn.getAttribute('href');
          if(href && (href.startsWith('tel:') || href.startsWith('mailto:'))){
            window.location.href = href;
            return;
          }
          const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          // highlight the inquiry area and scroll into view
          const inquiryArea = document.querySelector('.inquiry');
          if(inquiryArea){
            inquiryArea.classList.add('is-visible');
            inquiryArea.classList.add('highlight');
            setTimeout(()=> inquiryArea.classList.remove('highlight'), 1000);
            if(!prefersReduced){ inquiryArea.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(()=> { const name = document.getElementById('name'); if(name) name.focus(); }, 600); }
            else { const name = document.getElementById('name'); if(name) name.focus(); }
          }
        });
      });

      // Modal: close when clicking backdrop
      if(inquiryModal){
        inquiryModal.addEventListener('click', (ev)=>{
          if(ev.target === inquiryModal){ closeModal(); }
        });

        // Focus trap: keep focus inside modal while open
        let lastFocusedBeforeModal = null;
        const focusableSelector = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
        function trapFocus(e){
          if(!inquiryModal || inquiryModal.getAttribute('aria-hidden') === 'true') return;
          const focusable = Array.from(inquiryModal.querySelectorAll(focusableSelector)).filter(el=>!el.hasAttribute('disabled'));
          if(focusable.length === 0) return;
          const first = focusable[0];
          const last = focusable[focusable.length-1];
          if(e.key === 'Tab'){
            if(e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
            else if(!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
          }
        }

        // Hook the moment we open the modal above: capture last focus and move focus to close
        const origShowModal = function(){ if(!inquiryModal) return; lastFocusedBeforeModal = document.activeElement; inquiryModal.style.display = 'flex'; inquiryModal.setAttribute('aria-hidden','false'); const btn = inquiryModal.querySelector('#modal-close'); if(btn) btn.focus(); document.addEventListener('keydown', trapFocus); };
        const origCloseModal = closeModal;
        // replace open behavior used earlier to capture focus
        window.showInquiryModal = origShowModal;
        // When closing via our closeModal helper, restore focus and unbind
        const wrappedClose = function(){ origCloseModal(); document.removeEventListener('keydown', trapFocus); if(lastFocusedBeforeModal && lastFocusedBeforeModal.focus) lastFocusedBeforeModal.focus(); };
        // wire wrappedClose to modalClose
        if(modalClose){ modalClose.removeEventListener('click', closeModal); modalClose.addEventListener('click', wrappedClose); }
        // also override references used earlier
        inquiryModal._close = wrappedClose;
      }

      // Optional: if URL contains ?focus=1 or #inquiry, bring the form into view and focus
      const params = new URLSearchParams(window.location.search);
      const wantsFocus = params.get('focus') === '1' || window.location.hash === '#inquiry';
      if(wantsFocus){
        const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const nameField = document.getElementById('name');
        if(nameField){
          if(!prefersReduced){ inquiryForm.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(()=> nameField.focus(), 600); }
          else { nameField.focus(); }
        }
      }

      // If the user came from the homepage, give a subtle hero highlight (non-intrusive)
      try{
        const ref = document.referrer || '';
        if(ref && /index\.html|\/$/.test(ref)){
          const hero = document.querySelector('.contact-hero');
          if(hero && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)){
            hero.classList.add('highlight');
            setTimeout(()=> hero.classList.remove('highlight'), 1200);
          }
        }
      }catch(e){ /* ignore */ }
    }

    // Handle the full-bleed contact form (final section)
    const bleedForm = document.getElementById('contact-bleed-form');
    const bleedStatus = document.getElementById('bf-status');
    if(bleedForm){
      bleedForm.addEventListener('submit', (e)=>{
        e.preventDefault();
        const name = document.getElementById('bf-name').value.trim();
        const email = document.getElementById('bf-email').value.trim();
        const message = document.getElementById('bf-message').value.trim();
        const captcha = document.getElementById('bf-captcha');

        if(!name || !email || !message){ if(bleedStatus) bleedStatus.textContent = 'Please fill out name, email and a short message.'; return; }
        if(captcha && !captcha.checked){ if(bleedStatus) bleedStatus.textContent = 'Please verify you are not a robot.'; return; }

        const submitBtn = bleedForm.querySelector('.submit-btn');
        if(submitBtn){ submitBtn.disabled = true; submitBtn.classList.add('loading'); }

        // Use centralized EmailJS config
        const SERVICE_ID = EMAILJS_CONF.service_64nqe5e;
        const TEMPLATE_ID = EMAILJS_CONF.template_faf0yoi;
        const PUBLIC_KEY = EMAILJS_CONF.KfqIFjTZgbjJ4TgpQ;

        const templateParams = { name, email, message, to_email: EMAILJS_CONF.TO_EMAIL };

        if(window.emailjs && SERVICE_ID && SERVICE_ID !== 'your_service_id' && TEMPLATE_ID && TEMPLATE_ID !== 'your_template_id' && PUBLIC_KEY && PUBLIC_KEY !== 'your_public_key'){
          try{
            // ensure init is called if it wasn't above
            try{ emailjs.init(PUBLIC_KEY); }catch(e){}
            emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams)
              .then(()=>{
                if(inquiryModal){ inquiryModal.style.display = 'flex'; inquiryModal.setAttribute('aria-hidden','false'); }
                if(bleedStatus) bleedStatus.textContent = 'Thanks — your message has been sent.';
                bleedForm.reset();
              })
              .catch((err)=>{
                console.error('EmailJS error', err);
                if(bleedStatus) bleedStatus.textContent = 'Sending failed — opening your email client as a fallback.';
                const subject = 'Website enquiry';
                const body = `Name: ${name}%0D%0AEmail: ${email}%0D%0A%0D%0AMessage:%0D%0A${encodeURIComponent(message)}`;
                const recipient = EMAILJS_CONF.TO_EMAIL || '';
                window.location.href = `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(subject)}&body=${body}`;
              })
              .finally(()=>{ if(submitBtn){ submitBtn.disabled = false; submitBtn.classList.remove('loading'); } });
          }catch(e){ console.error('EmailJS unexpected error', e); if(bleedStatus) bleedStatus.textContent = 'Unexpected error; try emailing us directly.'; if(submitBtn){ submitBtn.disabled = false; submitBtn.classList.remove('loading'); } }
        }else{
          const subject = 'Website enquiry';
          const body = `Name: ${name}%0D%0AEmail: ${email}%0D%0A%0D%0AMessage:%0D%0A${encodeURIComponent(message)}`;
          window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${body}`;
          if(bleedStatus) bleedStatus.textContent = 'Thanks! Your email client should open — if it does not, copy your message and email us directly.';
          if(inquiryModal){ inquiryModal.style.display = 'flex'; inquiryModal.setAttribute('aria-hidden','false'); }
          bleedForm.reset();
          if(submitBtn){ submitBtn.disabled = false; submitBtn.classList.remove('loading'); }
        }
      });
    }

// No auto-focus: let visitors read the contact copy before being prompted to enquire

// Generic background adaptation: ensure readable text/borders based on section background
function applyBackgroundAdaptation(){
  const elems = document.querySelectorAll('#contact, .contact-bleed, .pricing-card');
  elems.forEach(el => {
    function markLight(){ el.classList.add('light'); el.classList.remove('dark'); el.classList.add('bg-adapt'); }
    function markDark(){ el.classList.add('dark'); el.classList.remove('light'); el.classList.add('bg-adapt'); }

    // If the element is a pricing card and already has light/dark set from image analysis, use that
    if(el.classList.contains('light') || el.classList.contains('dark')){
      if(el.classList.contains('light')) markLight(); else markDark();
      return;
    }

    // If child image exists, attempt sampling
    const img = el.querySelector && el.querySelector('img');
    if(img){
      try{
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const W = Math.min(30, img.naturalWidth || 30);
        const H = Math.min(30, img.naturalHeight || 30);
        canvas.width = W; canvas.height = H;
        ctx.drawImage(img,0,0,W,H);
        const data = ctx.getImageData(0,0,W,H).data;
        let total = 0, count = 0;
        for(let i=0;i<data.length;i+=4){ const r=data[i], g=data[i+1], b=data[i+2]; total += (0.299*r + 0.587*g + 0.114*b); count++; }
        const avg = total / count;
        if(avg < 128) markDark(); else markLight();
        return;
      }catch(e){ /* fallthrough to computed style */ }
    }

    // Otherwise compute the effective background color by walking up the DOM
    let node = el; let bg = null;
    while(node && node !== document.documentElement){
      const cs = window.getComputedStyle(node);
      const c = cs.backgroundColor;
      if(c && c !== 'transparent' && c !== 'rgba(0, 0, 0, 0)'){ bg = c; break; }
      node = node.parentElement;
    }
    if(!bg) bg = 'rgb(255,255,255)';
    const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
    if(m){
      const r = parseInt(m[1],10), g = parseInt(m[2],10), b = parseInt(m[3],10);
      const lum = 0.2126*r + 0.7152*g + 0.0722*b;
      if(lum < 128) markDark(); else markLight();
    }else{ markLight(); }
  });
}

window.addEventListener('load', ()=>{ applyBackgroundAdaptation(); setTimeout(applyBackgroundAdaptation, 600); });
let _resizeTimer = null; window.addEventListener('resize', ()=>{ clearTimeout(_resizeTimer); _resizeTimer = setTimeout(applyBackgroundAdaptation, 200); });