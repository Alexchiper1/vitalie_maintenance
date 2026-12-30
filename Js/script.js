// Utility: throttle
function throttle(fn, wait=80){
  let last=0, timer;
  return (...args)=>{
    const now=Date.now();
    if(now-last>=wait){ last=now; fn(...args); }
    else{ clearTimeout(timer); timer=setTimeout(()=>{ last=Date.now(); fn(...args); }, wait-(now-last)); }
  };
}

// Year in footer
document.querySelectorAll('#year').forEach(el => el.textContent = new Date().getFullYear());

// Mobile nav toggle
const navLinks = document.getElementById("navLinks");

function toggleMenu() {
    setMenu(!navLinks?.classList.contains("open"));
}

const menuButton = document.querySelector('.hamburger');
function setMenu(open) {
  navLinks?.classList.toggle('open', open);
  menuButton?.setAttribute('aria-expanded', String(open));
  menuButton?.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}
menuButton?.addEventListener('click', toggleMenu);
const servicesButton = document.querySelector('.services-toggle');
servicesButton?.addEventListener('click', () => {
  const open = servicesButton.getAttribute('aria-expanded') !== 'true';
  servicesButton.setAttribute('aria-expanded', String(open));
  servicesButton.closest('.nav-dropdown').classList.toggle('is-open', open);
});
const currentPage = location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav-links a').forEach(link => {
  if (link.getAttribute('href') === currentPage || (currentPage === 'index.html' && link.getAttribute('href') === '/')) link.setAttribute('aria-current', 'page');
});

document.querySelectorAll("#navLinks a").forEach((link) => {
  link.addEventListener("click", () => {
    setMenu(false);
  });
});

document.addEventListener("click", (event) => {
  const navbar = document.querySelector(".navbar");
  if (navbar?.contains(event.target)) return;
  setMenu(false);
  servicesButton?.setAttribute('aria-expanded', 'false');
  servicesButton?.closest('.nav-dropdown').classList.remove('is-open');
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (navLinks?.classList.contains('open')) { setMenu(false); menuButton?.focus(); }
    servicesButton?.closest('.nav-dropdown').classList.remove('is-open');
    servicesButton?.setAttribute('aria-expanded', 'false');
  }
});


// Scroll reveal
const reveals = document.querySelectorAll('.reveal, .card, .gallery-card, .form');
if ('IntersectionObserver' in window){
  const io = new IntersectionObserver((entries, obs)=>{
    entries.forEach(en=>{
      if (en.isIntersecting){
        en.target.classList.add('revealed');
        obs.unobserve(en.target);
      }
    });
  }, { threshold: .15, rootMargin: '0px 0px -40px 0px' });
  reveals.forEach(el => io.observe(el));
} else {
  reveals.forEach(el => el.classList.add('revealed'));
}

// Lightbox
const galleries = {
  kitchen: ["images/Kitchen/pink-kitchen-detail.webp", "images/Kitchen/pink-kitchen.webp", "images/Kitchen/IMG_2281.jpg", "images/Kitchen/IMG_5342.jpg", "images/Kitchen/IMG_5341.jpg"],
  bathroom: ["images/Bathroom/Bathroom.jpg","images/Bathroom/IMG_1855.jpg","images/Bathroom/IMG_2614.jpg","images/Bathroom/IMG_2615.jpg","images/Bathroom/IMG_2618.jpg","images/Bathroom/IMG_4015.jpg","images/Bathroom/IMG_4021.jpg", "images/Bathroom/IMG_5340.jpg"],
  painting: ["images/optimized/painting-960.webp","images/Painting/PI2.jpeg","images/Painting/Painting.jpg","images/Painting/IMG_0589.jpg"],
  flooring: ["images/Flooring/Flooring.jpg","images/Flooring/IMG_3410.jpg","images/Flooring/IMG_3414.jpg","images/Flooring/IMG_1139.jpg","images/Flooring/IMG_1140.jpg","images/Flooring/IMG_1141.jpg","images/Flooring/IMG_4602.jpg","images/Flooring/IMG_4408.jpg","images/Flooring/IMG_1697.jpg"],
  tiling: ["images/tiling/Tiling.jpg","images/tiling/tiling1.jpg","images/tiling/tiling2.jpg","images/tiling/tiling3.jpg","images/tiling/tiling4.jpg","images/tiling/tiling5.jpg","images/tiling/tiling6.jpg"],
  extensions: ["images/optimized/conversions-extensions-960.webp", "images/Conversions & Extensions/Conversion.jpg","images/Conversions & Extensions/conversion1.jpg","images/Conversions & Extensions/conversion2.jpg","images/Conversions & Extensions/conversion3.jpg","images/Conversions & Extensions/conversion4.jpg","images/Conversions & Extensions/conversion5.jpg","images/Conversions & Extensions/shed.jpg","images/Conversions & Extensions/shed1.jpg","images/Conversions & Extensions/shed2.jpg","images/Conversions & Extensions/shed3.jpg","images/Conversions & Extensions/shed4.jpg"]
};

const galleryQuote = document.createElement('a');
galleryQuote.className = 'btn gallery-quote';
const lb = document.getElementById('lightbox');
const lbImg = document.getElementById('lightbox-img');
const lbCap = document.getElementById('lightbox-cap');
const lbPrev = document.getElementById('lb-prev');
const lbNext = document.getElementById('lb-next');
const lbClose = document.getElementById('lb-close');
lb?.append(galleryQuote);

let current = [];
let idx = 0;
let galleryTrigger;
let previousOverflow = '';

function showPhoto(index) {
  idx = (index + current.length) % current.length;
  lbImg.src = current[idx];
  lbImg.alt = document.querySelector('.gallery-card img[src="' + current[idx] + '"]')?.alt || `Project photo ${idx + 1} of ${current.length}`;
  lbCap.textContent = `${idx + 1} / ${current.length}`;
  const category = galleryTrigger.dataset.gallery;
  const service = category === 'extensions' ? (current[idx].includes('/shed') ? 'shed' : 'extension') : category;
  galleryQuote.href = withReferral('contact.html?service=' + service);
  galleryQuote.textContent = 'Request a quote ↗';
  const next = new Image();
  next.src = current[(idx + 1) % current.length];
}

function openGallery(button) {
  current = galleries[button.dataset.gallery];
  if (!current || !lb || !lbImg) return;
  galleryTrigger = button;
  previousOverflow = document.documentElement.style.overflow;
  const thumbnail = button.querySelector('img')?.getAttribute('src');
  showPhoto(Math.max(0, current.indexOf(thumbnail)));
  lb.classList.add('open');
  lb.setAttribute('aria-hidden', 'false');
  document.documentElement.style.overflow = 'hidden';
  lbClose?.focus();
}

function nextImg(){ showPhoto(idx + 1); }
function prevImg(){ showPhoto(idx - 1); }

function closeLB(){
  lb.classList.remove('open');
  lb.setAttribute('aria-hidden', 'true');
  document.documentElement.style.overflow = previousOverflow;
  galleryTrigger?.focus();
}

document.querySelectorAll('.gallery-card').forEach(btn=>{
  btn.addEventListener('click', () => openGallery(btn));
});
lbNext?.addEventListener('click', nextImg);
lbPrev?.addEventListener('click', prevImg);
lbClose?.addEventListener('click', closeLB);

lb?.addEventListener('click', e => {
  if(e.target === lb) closeLB();
});

window.addEventListener('keydown', e=>{
  if(!lb?.classList.contains('open')) return;
  if(e.key === 'Tab') {
    const buttons = [...lb.querySelectorAll('button, a[href]')];
    const first = buttons[0], last = buttons[buttons.length - 1];
    if(e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if(!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  if(e.key === 'Escape') closeLB();
  if(e.key === 'ArrowRight') nextImg();
  if(e.key === 'ArrowLeft') prevImg();
});

window.addEventListener("load", () => {
  document.body.classList.add("page-loaded");
});

// Disable past dates in Contact Form date picker
const dateInput = document.getElementById("start");
if (dateInput) {
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
    dateInput.setAttribute("min", today);
}

// Carry only recognised referral labels into a quote, never arbitrary campaign data.
const referralLabels = new Map([
  ['youtube', 'YouTube'], ['instagram', 'Instagram'], ['facebook', 'Facebook'],
  ['linkedin', 'LinkedIn'], ['tiktok', 'TikTok'], ['google_maps', 'Google Maps'],
  ['gbp', 'Google Maps'], ['google_business_profile', 'Google Maps']
]);
const referralKey = new URLSearchParams(location.search).get('utm_source')?.toLowerCase();
function withReferral(href) {
  if (!referralLabels.has(referralKey)) return href;
  const url = new URL(href, location.href);
  if (url.origin !== location.origin || !/^\/(?:[a-z0-9-]+\.html)?$/.test(url.pathname)
      || url.searchParams.has('utm_source') || url.searchParams.has('source')) return href;
  url.searchParams.set('utm_source', referralKey);
  return url.href;
}

// Keep the selected work when people use a different quote link or the mobile bar.
const planner = document.querySelector('.work-plan form');
if (planner) {
  const service = planner.elements.service.value;
  const links = document.querySelectorAll('a[href="contact.html?service=' + service + '"]');
  const chats = [...document.querySelectorAll('a[href^="https://wa.me/353857301768?text="]')]
    .map(link => [link, link.href]);
  function syncPlan() {
    const data = new FormData(planner);
    const items = data.getAll('work');
    links.forEach(link => { link.href = withReferral('contact.html?' + new URLSearchParams(data)); });
    for (const [link, original] of chats) {
      const url = new URL(original);
      if (items.length) {
        const lines = url.searchParams.get('text').split('\n');
        // Carry only the public checklist, never personal details from the form.
        lines.splice(1, 0, 'Work requested: ' + items.join(', '));
        url.searchParams.set('text', lines.join('\n'));
      }
      link.href = url.href;
    }
  }
  planner.addEventListener('change', syncPlan);
  window.addEventListener('pageshow', syncPlan);
  syncPlan();
}

// Keep service links and WhatsApp enquiries in sync with the quote form.
// Apply after planner setup so exact link selectors still match. No browser storage.
if (referralLabels.has(referralKey)) {
  for (const link of document.querySelectorAll('a[href$=".html"], a[href*=".html?"], a[href*=".html#"], a[href="/"]')) {
    const next = withReferral(link.href);
    if (next !== link.href) link.href = next;
  }
}
const serviceSelect = document.getElementById('projectType');
if (serviceSelect) {
  const params = new URLSearchParams(location.search);
  const requested = params.get('service');
  const town = params.get('town');
  const locationField = document.getElementById('location');
  const towns = ['Blanchardstown','Castleknock','Clonee','Ongar','Dunboyne','Ashbourne','Ratoath','Dunshaughlin','Lucan','Leixlip','Maynooth'];
  if (locationField && !locationField.value && towns.includes(town)) locationField.value = town;
  const source = document.getElementById('enquirySource');
  if (source && !source.value && params.get('source') === 'profile') {
    source.value = 'Painting contractor profile';
  } else if (source && !source.value && referralLabels.has(referralKey)) {
    source.value = referralLabels.get(referralKey);
  }
  if ([...serviceSelect.options].some(option => option.value === requested)) {
    serviceSelect.value = requested;
  }
  const message = document.getElementById('message');
  // Keep the brief editable. Only accept the service's own fixed checklist labels.
  const scopes = {
    "kitchen": [
      "Remove the old kitchen",
      "Fit cabinets and worktops",
      "Tile a splashback",
      "Change the layout",
      "Fit flooring",
      "Paint the room"
    ],
    "bathroom": [
      "Replace a bath with a shower",
      "Refit the whole bathroom",
      "Move plumbing",
      "Fit a basin or vanity",
      "Tile walls and floors",
      "Update an en suite"
    ],
    "tiling": [
      "Bathroom walls",
      "Kitchen splashback",
      "Floor tiling",
      "Remove existing tiles",
      "Prepare uneven surfaces"
    ],
    "painting": [
      "Interior walls",
      "Ceilings",
      "Doors and woodwork",
      "Exterior painting",
      "Whole house",
      "Surface repairs"
    ]
  };
  const selected = params.getAll('work');
  const work = Array.isArray(scopes[requested]) ? scopes[requested].filter(item => selected.includes(item)) : [];
  const brief = work.length ? 'Work requested: ' + work.join(', ') + '.' : '';
  if (brief && !message.value) message.value = brief;
  if (params.get('plan') === '1') {
    try {
      const key = 'vmlQuotePlan';
      const plan = JSON.parse(sessionStorage.getItem(key));
      sessionStorage.removeItem(key);
      if (plan && plan.service === requested && Date.now() - plan.created < 600000 && typeof plan.message === 'string') {
        if (!message.value) message.value = plan.message;
        if (locationField && !locationField.value && typeof plan.town === 'string') locationField.value = plan.town;
      }
    } catch { /* The regular form remains available when storage is disabled. */ }
  }
  const previous = document.getElementById('previousPage');
  if (previous && document.referrer) {
    const ref = new URL(document.referrer);
    if (ref.origin === location.origin && /^\/(?:[a-z0-9-]+(?:\.html)?)?$/.test(ref.pathname)) {
      previous.value = ref.pathname;
    }
  }
  const generic = message.placeholder;
  const prompts = {
    renovation: 'Which rooms are changing? Tell us what to keep, what to strip out and whether you plan to extend.',
    attic: 'How would you like to use the attic? Mention any plans or existing stairs if you have them.',
    carpentry: 'What would you like built? For example, under-stairs cupboards, shelves or wall panelling. Rough sizes are welcome.',
    kitchen: 'What would you like to keep or replace? Mention any supplier plans or fitting dates.',
    bathroom: 'For example, replace the bath with a walk-in shower and retile the walls.',
    painting: 'Which rooms or outside surfaces need painting? Include any preparation needed.',
    flooring: 'Which rooms, approximate floor area and preferred flooring?',
    tiling: 'Which walls or floors, approximate area and tile size if known?',
    extension: 'Describe the extra space, approximate dimensions and any plans you have.',
    shed: 'How will you use the shed? Include its size and current roof and floor condition.',
    site: 'How many units? Include house types, start and handover dates, and your tender return date.',
    team: 'How many painters do you need, for how long and from what date?'
  };
  function updateService() {
    if (brief && message.value === brief && serviceSelect.value !== requested) message.value = '';
    message.placeholder = prompts[serviceSelect.value] || generic;
    const service = serviceSelect.value ? ' for ' + serviceSelect.selectedOptions[0].textContent : '';
    document.querySelectorAll('a[href^="https://wa.me/"]:not(#quote-whatsapp)').forEach(link => {
      link.href = 'https://wa.me/353857301768?text=' + encodeURIComponent(
        'Hi Vitalie Maintenance, I would like a quote' + service + '. ' + (brief && serviceSelect.value === requested && message.value === brief ? brief + ' ' : '') + 'My project is in '
      );
    });
  }
  updateService();
  serviceSelect.addEventListener('change', updateService);
  message.addEventListener('input', updateService);

  const phone = document.getElementById('phone');
  const email = document.getElementById('email');
  function updateReplyMethod() {
    phone.required = !email.value.trim();
  }
  email.addEventListener('input', updateReplyMethod);
  email.addEventListener('change', updateReplyMethod);
  window.addEventListener('pageshow', updateReplyMethod);
  updateReplyMethod();
}

// Keep quick contact accessible without covering the first screen or a photo.
const quickContact = document.querySelector('.mobile-contact');
if (quickContact) {
  const updateQuickContact = () => {
    quickContact.hidden = window.innerWidth > 650 && window.scrollY < 240;
  };
  updateQuickContact();
  window.addEventListener('scroll', throttle(updateQuickContact), {passive:true});
  window.addEventListener('resize', updateQuickContact);
}
const townChoice = document.getElementById('town');
if (townChoice) {
  const updateTownLinks = () => {
    const town = townChoice.value;
    for (const link of document.querySelectorAll('a[href^="https://wa.me/"]')) {
      const url = new URL(link.href);
      url.searchParams.set('text','Hi Vitalie Maintenance, I’d like a quote for a project' + (town ? ' in ' + town : '') + '.');
      link.href = url.href;
    }
  };
  townChoice.addEventListener('change', updateTownLinks);
  window.addEventListener('pageshow', updateTownLinks);
  updateTownLinks();
}

// This request is independent of form delivery and never contains the enquiry.
function countContact(action) {
  if (location.protocol !== 'https:' || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  if (typeof fetch !== 'function') return;
  fetch('/.netlify/functions/contact-event', {
    method:'POST', credentials:'omit', referrerPolicy:'no-referrer', keepalive:true,
    headers:{'X-VML-Action':action,'X-VML-Page':currentPage.replace(/\.html$/,'')}
  }).catch(() => {});
}
document.addEventListener('click', event => {
  const link = event.target.closest('a[href]');
  if (!link || event.defaultPrevented || !event.isTrusted) return;
  if (link.protocol === 'tel:') countContact('call');
  if (link.hostname === 'wa.me') countContact('whatsapp');
});
document.addEventListener('vml:quote-confirmed', () => countContact('quote'));
