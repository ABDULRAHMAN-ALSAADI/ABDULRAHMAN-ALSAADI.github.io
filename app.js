'use strict';
/* Anti-clickjacking: never render inside someone else's frame */
if (top !== self) { try { top.location = self.location; } catch (e) { document.documentElement.hidden = true; } }

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s), app = $('#app');
let SITE = {}, C = {}, DATA = [], ACADEMIC = [], EXP = [], mail = '', GAL = [], LBI = 0;
const projectGroup = () => location.hash.startsWith('#/projects/university') ? 'university' : 'main';
const projectPath = p => p.academic ? '#/projects/university/' + p.id : '#/projects/' + p.id;
const universityText = () => LANG === 'ar' ? 'المشاريع الجامعية' : 'University Projects';
let LANG = localStorage.getItem('portfolio-lang') === 'ar' ? 'ar' : 'en';
const UI = {
  en: {home:'Home', about:'About', projects:'Projects', contact:'Get in touch', viewProjects:'View projects', downloadResume:'Download resume', experience:'Experience', repositories:'Repositories', resumes:'Resume downloads', coreStack:'Core engineering stack', selectedWork:'Selected engineering work', featured:'Featured projects', featuredLead:'A SCARA arm I built, a drone I helped flight-test, and a cycloidal arm I’m designing.', career:'Career', background:'Background', industry:'Industry Experience', education:'Education', certs:'Certifications & Memberships', certNav:'Certifications', languages:'Languages', moreWork:'More work', explore:'Explore additional engineering projects', allProjects:'See all projects', selected:'Selected work', archiveLead:'Robot arms, a competition drone, and a ROS 2 simulation exercise.', filter:'Filter by category', all:'All', timeline:'Timeline', role:'Role', stack:'Stack', links:'Links', github:'GitHub', demo:'Demo video', cad:'CAD files', coming:'Coming soon', overview:'Overview', features:'Key features', architecture:'System architecture', results:'Results', gallery:'Gallery', previous:'Previous', next:'Next', connect:'Let\'s connect', cta:'Contact', email:'Email me', arabic:'العربية', english:'EN', top:'Back to top', learning:'Learning & Technical Exercises', viewProject:'View project', viewExperience:'View experience', experienceLead:'Internships in robotics and industrial control panel assembly.', notFound:'Project not found', notFoundExperience:'Experience not found', backProjects:'Back to projects', backExperience:'Back to experience', moreItems:'more', openMenu:'Open menu', closeMenu:'Close menu', switchArabic:'Switch to Arabic', switchEnglish:'Switch to English', enlarge:'Enlarge', imageWord:'image', ofWord:'of', certificateWord:'certificate', musnadLabel:'Musnad-inspired mark', status:'Status', contribution:'My contribution', certAll:'All', certCredentials:'Credentials', certProfessional:'Professional Certifications', certCourses:'Courses', certFilterLabel:'Filter certificates by category', certBadgeCredential:'Credential', certBadgeProfessional:'Professional Certificate', certBadgeCourse:'Course'},
  ar: {home:'الرئيسية', about:'عني', projects:'المشاريع', contact:'تواصل معي', viewProjects:'استعرض المشاريع', downloadResume:'السيرة الذاتية', experience:'الخبرات', repositories:'مستودعات GitHub', resumes:'السير الذاتية', coreStack:'التقنيات والأدوات', selectedWork:'مختارات من أعمالي', featured:'مشاريع مختارة', featuredLead:'ذراع SCARA بنيتها بنفسي، وطائرة مسيّرة شاركت في اختبارها، وذراع سيكلويدية أعمل على تطويرها.', career:'المسيرة', background:'الخبرات والمؤهلات', industry:'الخبرة المهنية', education:'التعليم', certs:'الشهادات والعضويات المهنية', certNav:'الشهادات', languages:'اللغات', moreWork:'مشاريع أخرى', explore:'مشاريع وتمارين هندسية إضافية', allProjects:'استعرض كل المشاريع', selected:'مختارات', archiveLead:'أذرع روبوتية، وطائرة مسيّرة للمسابقة، وتمرين محاكاة باستخدام ROS 2.', filter:'تصفية المشاريع حسب المجال', all:'الكل', timeline:'الفترة', role:'الدور', stack:'التقنيات والأدوات', links:'الروابط', github:'GitHub', demo:'فيديو المشروع', cad:'ملفات CAD', coming:'قريبًا', overview:'عن المشروع', features:'أبرز ما عملت عليه', architecture:'بنية النظام', results:'النتائج والتحقق', gallery:'الصور', previous:'السابق', next:'التالي', connect:'لنتواصل', cta:'التواصل', email:'راسلني', arabic:'العربية', english:'EN', top:'العودة إلى الأعلى', learning:'مشاريع تعلّم وتمارين تقنية', viewProject:'عرض المشروع', viewExperience:'عرض تفاصيل التدريب', experienceLead:'تدريب في الروبوتات وتجميع لوحات التحكم الصناعية.', notFound:'المشروع غير موجود', notFoundExperience:'الخبرة غير موجودة', backProjects:'العودة إلى المشاريع', backExperience:'العودة إلى الخبرات', moreItems:'تقنيات إضافية', openMenu:'فتح القائمة', closeMenu:'إغلاق القائمة', switchArabic:'التبديل إلى العربية', switchEnglish:'التبديل إلى الإنجليزية', enlarge:'تكبير', imageWord:'الصورة', ofWord:'من', certificateWord:'الشهادة', musnadLabel:'لمسة مستوحاة من خط المسند', status:'الحالة', contribution:'مساهمتي', certAll:'الكل', certCredentials:'الاعتمادات المهنية', certProfessional:'الشهادات المهنية', certCourses:'الدورات', certFilterLabel:'تصفية الشهادات حسب النوع', certBadgeCredential:'اعتماد مهني', certBadgeProfessional:'شهادة مهنية', certBadgeCourse:'دورة'}
};
const T = k => UI[LANG][k] || UI.en[k] || k;
function applyLangMeta(){ document.documentElement.lang = LANG === 'ar' ? 'ar' : 'en'; document.documentElement.dir = LANG === 'ar' ? 'rtl' : 'ltr'; document.body.classList.toggle('rtl', LANG === 'ar'); const b = document.getElementById('toTop'); if (b) b.setAttribute('aria-label', T('top')); }
function toggleLang(){ LANG = LANG === 'en' ? 'ar' : 'en'; localStorage.setItem('portfolio-lang', LANG); loadContent(); }

/* ---------- safety helpers ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = u => { u = String(u ?? '').trim(); return /^(https?:\/\/|mailto:|#)/i.test(u) || (/^[\w./-]+$/.test(u)) ? u : '#'; };
const safeImg = u => { u = String(u ?? '').trim(); return /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(u) || /^https?:\/\//i.test(u) || /^[\w./-]+$/.test(u) ? u : ''; };
const safePdf = u => { u = String(u ?? '').trim(); return /^data:application\/pdf;base64,[A-Za-z0-9+/=]+$/.test(u) || /^https?:\/\//i.test(u) || /^[\w./-]+$/.test(u) ? u : ''; };
const slugFile = s => String(s || 'file').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'file';
const basename = p => String(p || '').split('/').pop();

/* ---------- icons ---------- */
const CAT_HUE = { 'UAVs & Drones': 158, 'Robotic Arms & Manipulation': 189, 'Mechanical Design & FEA': 38, 'Computer Vision & AI': 268, 'Embedded Systems': 28, 'Learning & Technical Exercises': 210, 'الطائرات بدون طيار والأنظمة الذاتية':158, 'الطائرات المسيّرة والأنظمة ذاتية التشغيل':158, 'الأذرع الروبوتية والمناولة':189, 'التعلّم والتمارين التقنية':210, 'مشاريع تعلّم وتمارين تقنية':210 };
function accentOf(p) {
  const base = CAT_HUE[p.category] ?? 158;
  let h = 0; for (const c of String(p.id)) h = (h * 31 + c.charCodeAt(0)) % 360;
  const hue = (base + (h % 31) - 15 + 360) % 360;
  return { acc: `hsl(${hue} 72% 58%)`, soft: `hsla(${hue},72%,58%,.1)`, bd: `hsla(${hue},72%,58%,.32)`, glow: `hsla(${hue},72%,55%,.4)` };
}
const CAT_ICON = {
  'UAVs & Drones': '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="2.6"/><path d="M9.5 9.5 5 5M14.5 9.5 19 5M9.5 14.5 5 19M14.5 14.5 19 19"/><circle cx="5" cy="5" r="1.6"/><circle cx="19" cy="5" r="1.6"/><circle cx="5" cy="19" r="1.6"/><circle cx="19" cy="19" r="1.6"/></svg>',
  'Robotic Arms & Manipulation': '<svg viewBox="0 0 24 24"><circle cx="5" cy="19" r="1.8"/><path d="M5 17V13l6-3 6 3v2"/><circle cx="17" cy="6" r="1.8"/><path d="M17 8v3"/><path d="M14 15h6"/></svg>',
  'Mechanical Design & FEA': '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>',
  'Computer Vision & AI': '<svg viewBox="0 0 24 24"><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="3"/></svg>',
  'Embedded Systems': '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="1.5"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/></svg>'
};
CAT_ICON['الطائرات بدون طيار والأنظمة الذاتية'] = CAT_ICON['UAVs & Drones'];
CAT_ICON['الطائرات المسيّرة والأنظمة ذاتية التشغيل'] = CAT_ICON['UAVs & Drones'];
CAT_ICON['الأذرع الروبوتية والمناولة'] = CAT_ICON['Robotic Arms & Manipulation'];
CAT_ICON['التعلّم والتمارين التقنية'] = CAT_ICON['Mechanical Design & FEA'];
CAT_ICON['مشاريع تعلّم وتمارين تقنية'] = CAT_ICON['Mechanical Design & FEA'];
CAT_ICON['Learning & Technical Exercises'] = CAT_ICON['Mechanical Design & FEA'];
const catIcon = cat => `<span class="catIcon">${CAT_ICON[cat] || CAT_ICON['Mechanical Design & FEA']}</span>`;
const ICON = {
  gh: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>',
  li: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
  projects: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 3 8v8l9 5 9-5V8l-9-5Z M3 8l9 5 9-5 M12 13v8"/></svg>',
  university: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m2 9 10-5 10 5-10 5-10-5Z M6 11v5c4 3 8 3 12 0v-5 M22 9v6"/></svg>',
  mechanical: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.7 3h4.6l.5 2.5 1.5.9 2.4-.8 2.3 4-1.9 1.7v1.5l1.9 1.7-2.3 4-2.4-.8-1.5.9-.5 2.4H9.7l-.5-2.4-1.5-.9-2.4.8-2.3-4 1.9-1.7v-1.5L3 9.6l2.3-4 2.4.8 1.5-.9z"/><circle cx="12" cy="12" r="3"/></svg>',
  embedded: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3M10 10l-2 2 2 2m4-4 2 2-2 2"/></svg>',
  simulation: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="3" width="20" height="15" rx="2"/><path d="M12 18v3m-4 0h8m-4-15 4 2.3v4.4L12 15l-4-2.3V8.3zm-4 2.3 4 2.4 4-2.4m-4 2.4V15"/></svg>',
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'
};

/* ---------- shared components ---------- */
const tr = (en, ar) => LANG === 'ar' ? ar : en;
const img = (src, t, label, pos) => { const s = safeImg(src); return `<div class="ph phd"><span>${esc(label || t)}</span></div>${s ? `<img class="ph" data-fb src="${esc(s)}" alt="${esc(t)}" loading="lazy" decoding="async"${pos ? ` style="object-position:${esc(String(pos).replace(/[^0-9% .-]/g, ''))}"` : ''}>` : ''}`; };
const arrow = (label, href, cls = '') => `<a class="pill ${cls}" href="${esc(safeUrl(href))}">${label}<em>&#8594;</em></a>`;

const socials = (cls = '') => `<div class="soc"><a class="ib ${cls}" href="${esc(safeUrl(SITE.github))}" target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub">${ICON.gh}</a><a class="ib ${cls}" href="${esc(safeUrl(SITE.linkedin))}" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn">${ICON.li}</a></div>`;

const logo = () => { const p = String(SITE.name || '').trim().split(/\s+/); return `<a class="logo${LANG === 'ar' ? ' logoAr' : ''}" href="#/" aria-label="${esc(SITE.name)}, ${T('home')}"><span>${esc(p[0] || '')}</span><span>${esc(p.slice(1).join(' '))}</span></a>`; };

const langBtn = (compact = false) => `<button class="langBtn${compact ? ' compact' : ''}" type="button" data-lang aria-label="${LANG === 'en' ? T('switchArabic') : T('switchEnglish')}">${LANG === 'en' ? T('arabic') : T('english')}</button>`;
const nav = page => `<nav>${logo()}<div class="navr"><div class="links">
<a class="${page === 'home' ? 'on' : ''}" href="#/">${T('home')}</a><a href="#/about" data-about>${T('about')}</a><a class="${page === 'projects' ? 'on' : ''}" href="#/projects">${T('projects')}</a><a class="${page === 'experience' ? 'on' : ''}" href="#/experience">${T('experience')}</a><a href="#/certifications" data-certs-link>${T('certNav')}</a>${SITE.location ? `<span class="loc"><i></i>${esc(SITE.location)}</span>` : ''}</div>
${socials()}${langBtn()}${page !== 'home' ? `<span class="navcta">${arrow(T('contact'), mail)}</span>` : ''}
<button class="ib st menuBtn" type="button" aria-label="${T('openMenu')}" aria-expanded="false" aria-controls="mpanel" data-menu>${ICON.menu}</button></div>
<div class="mpanel" id="mpanel"><a href="#/">${T('home')}</a><a href="#/about" data-about>${T('about')}</a><a href="#/projects">${T('projects')}</a><a href="#/experience">${T('experience')}</a><a href="#/certifications" data-certs-link>${T('certNav')}</a>${langBtn(true)}<a class="mc" href="${esc(safeUrl(mail))}">${T('contact')}</a></div></nav>`;

const droneFieldPhoto = 'assets/media/057daea82c91d4ea.jpg';

const card = (p, i, featured = false) => {
  const isScara = p.id === 'scara-robotic-arm';
  const photos = isScara ? [p.gallery?.[13], p.gallery?.[12]].map(safeImg).filter(Boolean) : [];
  const isDrone = p.id === 'wd-drone-teknofest-2026';
  const dronePhoto = isDrone ? droneFieldPhoto : '';
  const demo = featured && (isScara || isDrone) && p.videoUrl;
  const href = esc(projectPath(p));
  return `<article class="card reveal${p.academic ? ' academicCard' : ''}" style="transition-delay:${(i % 3) * 90}ms">
<div class="thumb${photos.length ? ' scaraThumb' : ''}">${photos.length
  ? photos.map((photo, index) => `<img src="${esc(photo)}" alt="${index === 0 ? tr(
    'Full view of the assembled SCARA arm, including the base and gripper',
    'الذراع الروبوتية SCARA كاملةً مع القاعدة والماسك'
  ) : tr('SCARA prototype viewed from above', 'نموذج ذراع SCARA من الأعلى')}" loading="lazy" decoding="async">`).join('')
  : img(dronePhoto || p.thumbnail, dronePhoto ? tr(
    'Completed WD Drone on the field before testing', 'طائرة WD Drone بعد التجميع في ميدان الاختبار'
  ) : p.title, p.short)}<span class="chip">${esc(p.category)}</span></div>
<div class="b"><div class="meta mono"><span>${esc(p.year)}</span><span class="view" aria-hidden="true">${T('viewProject')} &#8594;</span></div>${p.status ? `<div class="state">${esc(p.status)}</div>` : ''}<h3><a class="projectCardLink" href="${href}">${esc(p.title)}</a></h3>
<p class="mu">${esc(p.tagline)}</p>${p.metrics?.length ? `<div class="cardMetrics">${p.metrics.slice(0, 3).map(m => `<span><b>${esc(m.value)}</b><small>${esc(m.label)}</small></span>`).join('')}</div>` : ''}
${demo ? `<a class="cardDemo" href="${esc(safeUrl(demo))}" target="_blank" rel="noopener noreferrer" aria-label="${esc(T('demo') + ' · ' + p.title)}">${T('demo')}</a>` : ''}
<div class="tags">${(p.tags || []).slice(0, 4).map(t => `<span>${esc(t)}</span>`).join('')}</div></div></article>`;
};

const contactArrow = (side) => `<svg class="contactArrow contactArrow--${side}" viewBox="0 0 260 92" aria-hidden="true" focusable="false">
  <path class="contactArrowLine" pathLength="1" d="M5 28C42 10 62 18 85 43S136 89 169 80C199 72 217 58 251 55"/>
  <path class="contactArrowTip" d="m239 47 13 8-12 10"/>
</svg>`;
const foot = () => `<section class="cta reveal"><h2>${T('cta')}</h2>
<div class="contactAction">
  ${contactArrow('left')}
  <a class="pill g contactEmail" href="${esc(safeUrl(mail))}">${T('email')}<em>${ICON.mail}</em></a>
  ${contactArrow('right')}
</div>${socials('lg')}</section>
<footer class="wrap"><span class="footerIdentity"><span class="musnadMark" title="${T('musnadLabel')}" aria-label="${T('musnadLabel')}">𐩧𐩥𐩨𐩥𐩩</span><span data-secret>&copy; ${new Date().getFullYear()} ${esc(SITE.name)}${SITE.location ? ' &middot; ' + esc(SITE.location) : ''}</span></span><span class="fl"><a href="${esc(safeUrl(SITE.github))}" target="_blank" rel="noopener noreferrer">GitHub</a><a href="${esc(safeUrl(SITE.linkedin))}" target="_blank" rel="noopener noreferrer">LinkedIn</a></span></footer>`;

const cvBtns = (withDownloadLabel = false) => `<div class="cvb">${(SITE.cv || []).filter(c => c.file).map(c => `<a class="pill o" href="${esc(safePdf(c.file))}" download="${esc(c.file.startsWith('data:') ? slugFile(c.label) + '.pdf' : basename(c.file))}">${withDownloadLabel ? esc(tr('Download ', 'تحميل ')) : ''}${esc(c.label)}<em aria-hidden="true">&#8595;</em></a>`).join('')}</div>`;
const statsRow = () => `<div class="stats">${(C.stats || []).map((s, i) => `<div class="reveal" style="transition-delay:${i * 80}ms"><b>${esc(s.v)}</b><span>${esc(s.l)}</span></div>`).join('')}</div>`;
const it = (t, s, d, pts) => `<div class="it reveal"><div class="meta"><b>${esc(t)}</b><span>${esc(d)}</span></div><p class="mu">${esc(s)}</p>${pts?.length ? `<ul>${pts.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>`;
function certKind(c){return ["credential","professional","course"].includes(c.kind)?c.kind:"course";}
function certKindLabel(kind){return T({credential:"certBadgeCredential",professional:"certBadgeProfessional",course:"certBadgeCourse"}[kind]);}
const certCard = (c, i) => `<div class="certcard reveal" data-cert-kind="${certKind(c)}" style="transition-delay:${(i % 4) * 70}ms"><button type="button" class="cthumb" ${c.image ? `data-lbsrc="${esc(safeImg(c.image))}"` : 'disabled aria-hidden="true" tabindex="-1"'} aria-label="${LANG === 'ar' ? T('enlarge') + ' ' + T('certificateWord') + ' ' + esc(c.title) : T('enlarge') + ' ' + esc(c.title) + ' ' + T('certificateWord')}" style="${c.image ? '' : 'cursor:default'}">${img(c.image, c.title, T('certificateWord'))}</button><div class="cb"><b>${esc(c.title)}</b><span class="mu">${esc(c.issuer)}</span>${c.date ? `<span class="cd">${esc(c.date)}</span>` : ''}<span class="certBadge">${esc(certKindLabel(certKind(c)))}</span></div></div>`;
const experienceListCard = (e, i) => `<a class="card reveal experienceCard" style="transition-delay:${(i % 3) * 90}ms" href="#/experience/${esc(e.id)}">
<div class="thumb">${img(e.thumbnail || e.image, e.title || e.company, e.role)}<span class="chip">${esc(e.category || T('industry'))}</span></div>
<div class="b"><div class="meta mono"><span>${esc(e.year || e.period)}</span><span class="view">${T('viewExperience')} &#8594;</span></div><h3>${esc(e.title || e.role)}</h3>
<p class="mu">${esc(e.tagline || e.company)}</p>${e.metrics?.length ? `<div class="cardMetrics">${e.metrics.slice(0, 2).map(m => `<span><b>${esc(m.value)}</b><small>${esc(m.label)}</small></span>`).join('')}</div>` : ''}<div class="tags">${(e.tags || []).slice(0, 4).map(t => `<span>${esc(t)}</span>`).join('')}</div></div></a>`;
const grp = (h, body) => body ? `<div class="cols"><h3 class="reveal">${h}</h3><div>${body}</div></div>` : '';
function richText(text) {
  const lines = String(text || '').split(/\r?\n/).map(l => l.replace(/^[\s\-\u2022\*\u2013\u2014]+/, '').trim()).filter(Boolean);
  if (!lines.length) return '';
  if (lines.length > 1) return `<ul>${lines.map(l => `<li>${esc(l)}</li>`).join('')}</ul>`;
  return `<p>${esc(lines[0])}</p>`;
}

function normalizeGallery(items, captions) {
  const caps = Array.isArray(captions) ? captions : [];
  return (Array.isArray(items) ? items : []).map((item, i) => {
    if (typeof item === 'string') return { src: safeImg(item), caption: caps[i] || '', pos: '' };
    const src = safeImg(item?.src || item?.image || '');
    return { src, caption: item?.caption || caps[i] || '', pos: item?.pos || item?.position || '' };
  }).filter(g => g.src);
}

/* ---------- pages ---------- */
function backgroundExperienceTeaser(e) {
  const tags = (e.tags || []).slice(0, 5);
  return `<a class="backgroundExp reveal" href="#/experience/${esc(e.id)}" aria-label="${esc(T('viewExperience') + ': ' + (e.company || e.title || ''))}">
    <div class="backgroundExpTop"><span class="k">${tr('Internship', 'تدريب عملي')}</span><span class="backgroundExpArrow" aria-hidden="true">&#8599;</span></div>
    <div class="backgroundExpHead"><div><h3>${esc(e.company || e.title)}</h3><p class="backgroundExpRole">${esc(e.role || e.title || '')}</p></div><span class="backgroundExpPeriod">${esc(e.timeline || '')}</span></div>
    <p class="backgroundExpSummary">${esc(e.tagline || e.summary || '')}</p>
    ${tags.length ? `<div class="tags backgroundExpTags">${tags.map(x => `<span>${esc(x)}</span>`).join('')}</div>` : ''}
  </a>`;
}

function certSection(){
  const certs = C.certifications || [];
  if(!certs.length) return "";
  const tabs = [
    ["all",T("certAll")],
    ["credential",T("certCredentials")],
    ["professional",T("certProfessional")],
    ["course",T("certCourses")]
  ];
  return `<div id="certifications" class="cols certSection" style="grid-template-columns:1fr">
    <div class="certSectionHead">
      <h3 class="reveal">${T("certs")}</h3>
      <div class="certFilters" role="group" aria-label="${esc(T("certFilterLabel"))}">
        ${tabs.map(([kind,label])=>`<button type="button" data-cert-filter="${kind}" aria-pressed="${kind==="all"}" class="${kind==="all"?"on":""}">${esc(label)}</button>`).join("")}
      </div>
    </div>
    <div class="certs">${certs.slice().sort((a,b)=>(a.priority||99)-(b.priority||99)).map(certCard).join("")}</div>
  </div>`;
}

function languageList() {
  const levels = {
    English: 'Professional working proficiency',
    Turkish: 'Limited working proficiency',
    الإنجليزية: 'كفاءة مهنية في العمل',
    التركية: 'كفاءة محدودة في العمل'
  };
  const languages = C.languages || [];
  return languages.length ? `<dl class="languageList">${languages.map(({ name, level }) =>
    `<div><dt>${esc(name)}</dt><dd>${esc(levels[name] || level)}</dd></div>`
  ).join('')}</dl>` : '';
}

function drawHeroDrone(canvas) {
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.ceil(canvas.width * dpr);
  canvas.height = Math.ceil(canvas.height * dpr);
  ctx.scale(dpr, dpr);
  ctx.strokeStyle = '#eefcf6';
  ctx.lineWidth = 1.35;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const line = points => {
    ctx.beginPath();
    points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.stroke();
  };
  const oval = (x, y, rx, ry) => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
  };
  line([[70, 46], [103, 33], [132, 46], [123, 62], [80, 62], [70, 46]]);
  line([[78, 54], [41, 35], [28, 32]]);
  line([[124, 54], [164, 35], [176, 32]]);
  line([[88, 44], [58, 22], [45, 21]]);
  line([[113, 44], [144, 22], [155, 21]]);
  for (const [x, y, r] of [[28, 29, 23], [176, 29, 23], [45, 18, 15], [155, 18, 15]]) {
    oval(x, y, r, r * .16);
    line([[x, y], [x, y + 6]]);
  }
  line([[83, 62], [73, 75], [65, 75]]);
  line([[120, 62], [130, 75], [138, 75]]);
  oval(103, 64, 6, 5);
}

function drawHeroMascot(canvas) {
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.ceil(canvas.width * dpr);
  canvas.height = Math.ceil(canvas.height * dpr);
  ctx.scale(dpr, dpr);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const shell = ctx.createLinearGradient(36, 16, 118, 128);
  shell.addColorStop(0, '#d4eee5');
  shell.addColorStop(.36, '#9ec9b8');
  shell.addColorStop(1, '#47766c');
  const visor = ctx.createLinearGradient(0, 38, 0, 74);
  visor.addColorStop(0, '#183535');
  visor.addColorStop(1, '#0a1b20');
  const shape = (outline, fill, stroke, width = 1) => {
    const path = new Path2D(outline);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(path);
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke(path);
    }
  };

  shape('M32 129C52 138 106 138 126 129C106 121 52 121 32 129Z', '#0a201a', '#467c6b');
  shape('M56 128H102M79 17V8', null, '#75baa3');
  shape('M76 7A3 3 0 1 1 82 7A3 3 0 1 1 76 7Z', '#80e4bd');
  shape('M52 86Q39 105 29 93L24 80M106 86Q119 105 129 93L134 80', null, '#517e73', 8);
  shape('M52 85Q39 103 30 92L26 82M106 85Q119 103 128 92L132 82', null, '#a3cdbf', 2);
  shape('M24 83Q17 80 19 73M24 83Q30 79 27 73M134 83Q141 80 139 73M134 83Q128 79 131 73', null, '#a3cdbf', 2.5);
  shape('M55 77Q79 68 103 77L105 93Q102 116 79 124Q56 116 53 93Z', shell, '#c1e6d8');
  shape('M67 88Q79 84 91 88V100Q89 109 79 111Q69 109 67 100Z', '#175347', '#477e70');
  shape('M73 97H76L78 93L81 101L83 97H86', null, '#99eac9', 1.25);
  shape('M40 47Q30 46 30 56Q30 66 40 66M118 47Q128 46 128 56Q128 66 118 66', '#31554e', '#9bc6b6');
  shape('M39 50Q41 29 61 22Q79 16 97 22Q117 29 119 50L118 62Q116 78 102 82Q79 87 56 82Q42 78 40 62Z', shell, '#d4eee5');
  shape('M48 48Q50 39 64 38H94Q108 39 110 48L109 63Q106 73 95 74H63Q52 73 49 63Z', visor, '#4b756a');
  shape('M55 46Q59 42 66 42H91', null, '#70a392');
  shape('M66 54V58M92 54V58M75 62Q79 66 83 62', null, '#d2fae9', 3);
}

function musnadRain() {
  const letters = Array.from({ length: 29 }, (_, index) => String.fromCodePoint(0x10A60 + index));
  const streams = Array.from({ length: 40 }, (_, column) => {
    const length = 6 + (column * 7 % 12);
    const glyphs = Array.from({ length }, (_, row) => {
      const index = (column * 17 + row * 11 + row * row * 3 + column * row) % letters.length;
      return letters[index];
    });
    const duration = 5.9 + (column * 1.7 % 4.6);
    const phase = (17 + (column * 37 % 57)) / 100;
    const delay = duration * phase;
    return `<span class="musnadStream" style="--rain-duration:${duration}s;--rain-delay:-${delay}s;--rain-rest:calc(-${(1 - phase) * 100}% + ${phase * 100}cqh)">${glyphs.slice(0, -1).join('\n')}
<b>${glyphs.at(-1)}</b></span>`;
  });
  return `<div class="musnadRain" aria-hidden="true">${streams.join('')}</div>`;
}

function home() {
  const role = String(SITE.role || '').split(' ');
  const title = LANG === 'en'
    ? Array.from(role[0], (letter, index) => `<i style="--letter-index:${index}">${esc(letter)}</i>`).join('')
    : esc(role[0]);
  const featured = DATA.slice(0, 3);
  return `<header class="hero homeHero" data-spot><div class="spot"></div>${musnadRain()}
<div class="wrap wide hin">${nav('home')}
<div class="hireHero">
  <div class="hireIntro">
    <canvas class="heroDrone" width="204" height="82" aria-hidden="true"></canvas>
    <h1 aria-label="${esc(SITE.role)}"><span class="${LANG === 'en' ? 'typedTitle' : ''}" aria-hidden="true">${title}</span><span class="grad" aria-hidden="true">${esc(role.slice(1).join(' '))}</span></h1>
    <p class="heroStatement">${tr(
      'I turn engineering concepts into functional hardware by combining mechanical design, electronics, embedded software, and system integration from initial concept to real-world testing.',
      'أحوّل الأفكار الهندسية إلى أجهزة تعمل فعليًا. أجمع بين التصميم الميكانيكي والإلكترونيات والبرمجيات المضمنة وتكامل الأنظمة، من الفكرة الأولى حتى الاختبار العملي.'
    )}</p>
    <p class="hireCredentials">${tr(
      'Certified SOLIDWORKS Professional (CSWP) · Saudi Arabia',
      'محترف SOLIDWORKS معتمد (CSWP) · السعودية'
    )}</p>
    <div class="heroEngineering">
      <canvas class="heroMascot" width="158" height="140" aria-hidden="true"></canvas>
      <ul aria-label="${tr('Engineering disciplines', 'المجالات الهندسية')}">
        <li><span role="img" aria-label="${tr('Mechanical design', 'التصميم الميكانيكي')}" title="${tr('Mechanical design', 'التصميم الميكانيكي')}">${ICON.mechanical}</span></li>
        <li><span role="img" aria-label="${tr('Embedded programming', 'البرمجة المضمنة')}" title="${tr('Embedded programming', 'البرمجة المضمنة')}">${ICON.embedded}</span></li>
        <li><span role="img" aria-label="${tr('Robotics simulation with ROS 2', 'محاكاة الروبوتات باستخدام ROS 2')}" title="${tr('Robotics simulation with ROS 2', 'محاكاة الروبوتات باستخدام ROS 2')}">${ICON.simulation}</span></li>
      </ul>
    </div>
  </div>
  <div class="hireDetails">
    <div class="heroActions">
      <a class="pill g heroProject" href="#/projects">${tr('Personal Engineering Projects', 'المشاريع الهندسية الشخصية')}<em>${ICON.projects}</em></a>
      <a class="pill o heroProject" href="#/projects/university">${universityText()}<em>${ICON.university}</em></a>
    </div>
    ${cvBtns(true)}
    <div class="heroContact">
      <a class="pill o heroEmail" href="${esc(safeUrl(mail))}">${T('email')}<em>${ICON.mail}</em></a>
      <button class="heroMotion" type="button" aria-label="${tr('Animate Musnad rain', 'تحريك حروف المسند')}" title="${tr('Animate Musnad rain', 'تحريك حروف المسند')}" aria-pressed="false"><span aria-hidden="true"></span></button>
    </div>
  </div>
</div></div></header>
<main id="mainContent" class="homeMain">
<section class="wrap sec featured" id="featured"><span class="k reveal">${T('selectedWork')}</span><h2 class="reveal" style="margin-bottom:14px">${T('featured')}</h2><p class="mu reveal sectionLead">${T('featuredLead')}</p><div class="grid featuredGrid">${featured.map((p, i) => card(p, i, true)).join('')}</div><div class="collectionLinks"><a href="#/projects">${tr("Explore engineering projects","استعرض المشاريع الهندسية")} <span>${DATA.length} &#8594;</span></a><a href="#/projects/university">${universityText()} <span>${ACADEMIC.length} &#8594;</span></a></div></section>
<section class="wrap sec experienceHome" id="industry"><span class="k reveal">${T("career")}</span><h2 class="reveal">${T("industry")}</h2><div class="internshipStack">${EXP.map(backgroundExperienceTeaser).join('')}</div></section>
<section class="wrap sec" id="about"><div class="cols" style="border:0;padding:0"><div><span class="k reveal">${T('about')}</span><h2 class="reveal">${esc(SITE.aboutTitle)}</h2></div><div><p class="reveal" style="font-size:clamp(17px,1.5vw,20px)">${esc(SITE.summary)}</p><div id="resume" class="resumeAnchor"><span class="k resumeLabel">${T('resumes')}</span>${cvBtns()}</div></div></div>
<div class="strip compactStack"><small>${T("coreStack")}</small><ul>${(SITE.stack || []).map(s => `<li>${esc(s)}</li>`).join("")}</ul></div>
<div class="skills">${(C.skills || []).map((g, i) => `<div class="reveal" style="transition-delay:${i * 70}ms"><h3>${esc(g.group)}</h3><div class="tags">${(g.items || []).map(x => `<span>${esc(x)}</span>`).join('')}</div></div>`).join('')}</div></section>
<section class="wrap sec backgroundSection"><span class="k reveal">${T('career')}</span><h2 class="reveal" style="margin-bottom:24px">${T('background')}</h2>
${grp(T('education'), (C.education || []).map(e => it(e.degree, e.school, e.period, e.notes)).join(''))}
${certSection()}
${grp(T('languages'), languageList())}</section>
</main>${foot()}`;
}
function archive(cat, group = projectGroup()) {
  const pool = group === 'university' ? ACADEMIC : DATA;
  cat = cat || T('all');
  const cats = [T('all'), ...new Set(pool.map(p => p.category))];
  const tabs = [[ 'main', '#/projects', LANG === 'ar' ? 'المشاريع الهندسية' : 'Engineering Projects', DATA.length ], ['university', '#/projects/university', universityText(), ACADEMIC.length]];
  const groupLabel = LANG === 'ar' ? 'أقسام المشاريع' : 'Project collections';
  const lead = group === 'university' ? (LANG === 'ar' ? 'مشاريع نفّذتها خلال دراستي للميكاترونكس في التصميم الميكانيكي والمحاكاة والإلكترونيات.' : 'Selected academic engineering studies in mechanical design, simulation and electronics completed during my Mechatronics Engineering degree.') : T('archiveLead');
  return `<header class="hero" style="min-height:0"><div class="wrap wide">${nav('projects')}<span class="k reveal" style="margin-top:clamp(36px,6vw,64px)">${T('selected')}</span><h1 class="reveal" style="font-size:clamp(56px,10vw,132px)">${T('projects')}</h1>
<p class="mu reveal" style="max-width:52ch;margin-top:20px">${esc(lead)}</p></div></header>
<section class="wrap"><div class="filters projectCollections" role="group" aria-label="${esc(groupLabel)}">${tabs.map(([key,href,label,count]) => `<a class="${key === group ? 'on' : ''}" href="${href}" ${key === group ? 'aria-current="page"' : ''}>${esc(label)} <span>${count}</span></a>`).join('')}</div><div class="filters" role="group" aria-label="${T('filter')}">${cats.map(c => `<button type="button" class="${c === cat ? 'on' : ''}" aria-pressed="${c === cat}" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>
<div class="grid">${pool.filter(p => cat === T('all') || p.category === cat).map((p, i) => card(p, i)).join('')}</div></section><div style="height:clamp(56px,8vw,96px)"></div>${foot()}`;
}

function experienceArchive() {
  return `<header class="hero" style="min-height:0"><div class="wrap wide">${nav('experience')}<span class="k reveal" style="margin-top:clamp(36px,6vw,64px)">${T('industry')}</span><h1 class="reveal" style="font-size:clamp(56px,10vw,132px)">${T('experience')}</h1>
<p class="mu reveal" style="max-width:52ch;margin-top:20px">${T('experienceLead')}</p></div></header>
<section class="wrap experienceArchiveSection"><div class="grid experienceArchiveGrid">${EXP.map(experienceListCard).join('')}</div></section><div style="height:clamp(56px,8vw,96px)"></div>${foot()}`;
}
function detailHeader({ page, title, category, summary, status, photo, alt, aspect, portrait = false }) {
  const src = safeImg(photo);
  return `<header class="projectLead">
  <div class="wrap wide">${nav(page)}</div>
  <div class="wrap projectLeadGrid${portrait ? ' projectLeadPortrait' : ''}${src ? '' : ' projectLeadTextOnly'}">
    <div class="projectLeadText">
      ${category ? `<span class="k">${page === 'projects' ? catIcon(category) : ''}${esc(category)}</span>` : ''}
      <h1>${esc(title)}</h1>
      ${summary ? `<p class="projectLeadSummary mu">${esc(summary)}</p>` : ''}
      ${status ? `<div class="statusWrap"><span class="statusBadge">${esc(status)}</span></div>` : ''}
    </div>
    ${src ? `<figure class="projectLeadPhoto">
      <img src="${esc(src)}" alt="${esc(alt || title)}"${aspect ? ` width="${aspect[0]}" height="${aspect[1]}"` : ''} fetchpriority="high" decoding="async">
    </figure>` : ''}
  </div>
</header>`;
}

function experienceDetail(id) {
  const e = EXP.find(x => x.id === id);
  if (!e) return `<div class="wrap wide">${nav('experience')}<h2 style="margin:80px 0 24px">${T('notFoundExperience')}</h2>${arrow(T('backExperience'), '#/experience')}</div>`;
  const GALI = normalizeGallery(e.gallery, e.galleryCaptions); GAL = GALI.map(g => g.src);
  const A = accentOf(e);
  const links = [[T('github'), e.githubUrl], [T('demo'), e.videoUrl], [T('cad'), e.cadUrl]].filter(l => l[1]).map(l => `<a href="${esc(safeUrl(l[1]))}" target="_blank" rel="noopener noreferrer">${l[0]}</a>`).join('') || `<span class="mu">${T('coming')}</span>`;
  const sec = (h, body) => body ? `<div class="cols"><h3 class="reveal">${h}</h3><div>${body}</div></div>` : '';
  const stackPreview = (e.tags || []).slice(0, 5).join(', ') + ((e.tags || []).length > 5 ? ` +${e.tags.length - 5} ${T('moreItems')}` : '');
  return `<div class="proj experienceDetail" style="--acc:${A.acc};--acc-soft:${A.soft};--acc-bd:${A.bd};--acc-glow:${A.glow}">
${detailHeader({
  page: 'experience', title: e.title || e.role, category: e.category || T('industry'),
  summary: e.tagline || e.company, status: e.status, photo: e.cover || e.thumbnail || e.image
})}
<main class="wrap">
<div class="bar"><div><small>${T('timeline')}</small>${esc(e.timeline || e.period || e.year)}</div><div><small>${T('role')}</small>${esc(e.role || '—')}</div><div><small>${T('stack')}</small>${esc(stackPreview)}</div><div><small>${T('links')}</small>${links}</div></div>
${(e.tags || []).length > 5 ? `<div class="cloud">${e.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
${sec(T('overview'), richText(e.summary))}
${sec(T('contribution'), e.contribution?.length ? `<ul>${e.contribution.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : richText(e.contribution))}
${sec(T('features'), e.features?.length ? `<ul>${e.features.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : (e.points?.length ? `<ul>${e.points.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''))}
${sec(T('architecture'), richText(e.architecture))}
${sec(T('results'), richText(e.results) + (e.metrics?.length ? `<div class="metrics" style="margin-top:${e.results ? '24px' : '0'}">${e.metrics.map(m => `<div><b>${esc(m.value)}</b><span>${esc(m.label)}</span></div>`).join('')}</div>` : ''))}
${GALI.length ? `<div class="cols" style="grid-template-columns:1fr"><h3 class="reveal">${T('gallery')}</h3><div class="gal">${GALI.map((g, gi) => `<figure class="gitem reveal" style="transition-delay:${(gi % 3) * 80}ms"><button type="button" data-gi="${gi}" aria-label="${T('enlarge')} ${T('imageWord')} ${gi + 1} ${T('ofWord')} ${GALI.length}">${img(g.src, g.caption || e.company || e.title, '', g.pos)}</button>${g.caption ? `<figcaption>${esc(g.caption)}</figcaption>` : ''}</figure>`).join('')}</div></div>` : ''}
<div class="pn" style="grid-template-columns:1fr"><a href="#/experience"><small class="mu">&#8592; ${T('backExperience')}</small><h3>${T('experience')}</h3></a></div></main>${foot()}</div>`;
}

const projectHighlights = {
  'scara-robotic-arm': [
    ['Owned the CAD, fabrication, firmware and integration.', 'تولّيت التصميم والتصنيع والبرمجة وتكامل الأنظمة.'],
    ['Built a 3-DOF arm with ESP32 control and MQTT integration.', 'بنيت ذراعًا بثلاث درجات حرية بتحكم ESP32 وربط MQTT.'],
    ['Handled 100 g at full reach and reduced the first link’s mass by 16.5%.', 'تحققت من حمل 100 غ عند أقصى امتداد وخفّضت كتلة الوصلة الأولى بنسبة 16.5٪.']
  ],
  'wd-drone-teknofest-2026': [
    ['Planned the schedule and coordinated tasks and procurement across our six-person team.', 'أعددت الجدول الزمني ونسّقت المهام والمشتريات ضمن فريقنا المكوّن من ستة أشخاص.'],
    ['Built the flight software and integrated the onboard hardware. I also ran frame analysis and made prototype parts.', 'طوّرت برنامج الطيران وربطت المكونات المدمجة، وأجريت تحليلًا للهيكل وصنّعت قطعًا للنموذج الأولي.'],
    ['Supported 15 flight tests. Target centering was verified in simulation.', 'ساهمت في 15 اختبار طيران. وتحققت من التمركز فوق الهدف في المحاكاة.']
  ],
  '6DOF_ROBOTIC_ARM': [
    ['Owned joint sizing, bearings, tolerances and manufacturing drawings.', 'تولّيت تحجيم المفاصل واختيار المحامل وتحديد التفاوتات وإعداد رسومات التصنيع.'],
    ['Completed the SolidWorks design with five custom 27:1 cycloidal reducers.', 'أكملت التصميم على SolidWorks بخمسة مخفّضات سيكلويدية مخصصة بنسبة 27:1.'],
    ['Completed the design phase. Physical validation is pending.', 'أكملت مرحلة التصميم، والتحقق العملي في مرحلة لاحقة.']
  ]
};

function detail(id, group = 'main') {
  const pool = group === 'university' ? ACADEMIC : DATA;
  const back = group === 'university' ? '#/projects/university' : '#/projects';
  const i = pool.findIndex(p => p.id === id), p = pool[i];
  if (!p) return `<div class="wrap wide">${nav('projects')}<h2 style="margin:80px 0 24px">${T('notFound')}</h2>${arrow(T('backProjects'), '#/projects')}</div>`;
  const gallery = normalizeGallery(p.gallery, p.galleryCaptions);
  const overviews = {
    'scara-robotic-arm': [
      [p.thumbnail, tr('SCARA design from several angles', 'تصميم ذراع SCARA من عدة زوايا')],
      [p.cover, tr('Full SCARA assembly render', 'عرض ثلاثي الأبعاد لتجميع ذراع SCARA بالكامل')]
    ],
    'wd-drone-teknofest-2026': [
      [p.thumbnail, tr('WD Drone overview and hardware details', 'نظرة عامة على طائرة WD Drone وتفاصيل مكوناتها')]
    ],
    '6DOF_ROBOTIC_ARM': [
      [p.thumbnail, tr('Cycloidal arm design from several angles', 'تصميم الذراع السيكلويدية من عدة زوايا')]
    ]
  };
  const firstImages = (overviews[p.id] || [])
    .map(([src, caption]) => ({ src: safeImg(src), caption, overview: true }))
    .filter((photo, index, photos) => photo.src && photos.findIndex(g => g.src === photo.src) === index);
  const firstSources = new Set(firstImages.map(photo => photo.src));
  const GALI = [...firstImages, ...gallery.filter(photo => !firstSources.has(photo.src))];
  const drawing = p.id === '6DOF_ROBOTIC_ARM' && GALI.find(photo => photo.src === 'assets/media/6d1711b035814326.jpg');
  if (drawing) {
    drawing.caption ||= tr('Mounting plate drawing prepared for fabrication', 'رسم صفيحة التثبيت المعدّ للتصنيع');
    drawing.overview = true;
  }
  GAL = GALI.map(g => g.src);
  const A = accentOf(p);
  const prev = pool[(i - 1 + pool.length) % pool.length], next = pool[(i + 1) % pool.length];
  const links = [[T('github'), p.githubUrl], [T('demo'), p.videoUrl], [T('cad'), p.cadUrl]].filter(l => l[1]).map(l => `<a href="${esc(safeUrl(l[1]))}" target="_blank" rel="noopener noreferrer">${l[0]}</a>`).join('') || `<span class="mu">${T('coming')}</span>`;
  const sec = (h, body) => body ? `<div class="cols"><h3 class="reveal">${h}</h3><div>${body}</div></div>` : '';
  const stackPreview = (p.tags || []).slice(0, 5).join(', ') + ((p.tags || []).length > 5 ? ` +${p.tags.length - 5} ${T('moreItems')}` : '');
  const portrait = p.id === 'scara-robotic-arm';
  const fieldPhoto = p.id === 'wd-drone-teknofest-2026';
  const lead = detailHeader({
    page: 'projects', title: p.title, category: p.category, summary: p.tagline, status: p.status,
    photo: fieldPhoto ? droneFieldPhoto : p.cover || p.thumbnail,
    alt: portrait ? tr('Full assembly render of the SCARA robotic arm', 'رسم ثلاثي الأبعاد يظهر ذراع SCARA كاملة')
      : fieldPhoto ? tr('Completed WD Drone on the field before testing', 'طائرة WD Drone كاملة في ميدان الاختبار') : p.title,
    aspect: portrait ? [1129, 1600] : fieldPhoto ? [1600, 899] : undefined,
    portrait
  });
  return `<div class="proj${p.academic ? ' academicProject' : ''}" style="--acc:${A.acc};--acc-soft:${A.soft};--acc-bd:${A.bd};--acc-glow:${A.glow}">
${lead}
<main class="wrap">${p.academic ? `<div style="padding-top:28px">${arrow(universityText(), back, 'o')}</div>` : ''}
<div class="bar"><div><small>${T('timeline')}</small>${esc(p.timeline || p.year)}</div><div><small>${T('role')}</small>${esc(p.role || '—')}</div><div><small>${T('stack')}</small>${esc(stackPreview)}</div><div><small>${T('links')}</small>${links}</div></div>
${projectHighlights[p.id] ? `<dl class="projectHighlights">${projectHighlights[p.id].map(([en, ar], index) => `<div><dt>${[
  tr('What I owned', 'مسؤوليتي'), tr('What I developed', 'ما طوّرته'), tr('Results', 'النتائج')
][index]}</dt><dd>${esc(tr(en, ar))}</dd></div>`).join('')}</dl>` : ''}
${(p.tags || []).length > 5 ? `<div class="cloud">${p.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
${sec(T('overview'), richText(p.summary))}
${sec(T('contribution'), p.contribution?.length ? `<ul>${p.contribution.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : richText(p.contribution))}
${sec(T('features'), p.features?.length ? `<ul>${p.features.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '')}
${sec(T('architecture'), richText(p.architecture))}
${sec(T('results'), richText(p.results) + (p.metrics?.length ? `<div class="metrics" style="margin-top:${p.results ? '24px' : '0'}">${p.metrics.map(m => `<div><b>${esc(m.value)}</b><span>${esc(m.label)}</span></div>`).join('')}</div>` : ''))}
${GALI.length ? `<div class="cols" style="grid-template-columns:1fr"><h3 class="reveal">${T('gallery')}</h3><div class="gal">${GALI.map((g, gi) => `<figure class="gitem reveal${g.overview ? ' galleryOverview' : ''}" style="transition-delay:${(gi % 3) * 80}ms"><button type="button" data-gi="${gi}" aria-label="${T('enlarge')} ${T('imageWord')} ${gi + 1} ${T('ofWord')} ${GALI.length}">${img(g.src, g.caption || p.title, '', g.pos)}</button>${g.caption ? `<figcaption>${esc(g.caption)}</figcaption>` : ''}</figure>`).join('')}</div></div>` : ''}
<div class="pn"><a href="${esc(projectPath(prev))}"><small class="mu">&#8592; ${T('previous')}</small><h3>${esc(prev.title)}</h3></a><a href="${esc(projectPath(next))}"><small class="mu">${T('next')} &#8594;</small><h3>${esc(next.title)}</h3></a></div></main>${foot()}</div>`;
}

/* ---------- routing ---------- */
const isHome = () => !location.hash || location.hash === '#/' || location.hash.startsWith('#/about') || location.hash.startsWith('#/resume') || location.hash.startsWith('#/certifications') || location.hash === '#/featured';
function go(id) { document.getElementById(id)?.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' }); }
function render() {
  applyLangMeta();
  const h = location.hash.replace(/^#\/?/, '').split('/');
  let scrollTarget = '';
  if (h[0] === 'featured') { app.innerHTML = home(); document.title = SITE.name + ' | ' + T('featured'); scrollTarget = 'featured'; }
  else if (h[0] === 'about') { app.innerHTML = home(); document.title = SITE.name + ' | ' + T('about'); scrollTarget = 'about'; }
  else if (h[0] === 'resume') { app.innerHTML = home(); document.title = SITE.name + ' | ' + T('downloadResume'); scrollTarget = 'resume'; }
  else if (h[0] === 'certifications') { app.innerHTML = home(); document.title = SITE.name + ' | ' + T('certs'); scrollTarget = 'certifications'; }
  else if (h[0] === 'experience' && h[1]) { const id = decodeURIComponent(h[1]); app.innerHTML = experienceDetail(id); document.title = (EXP.find(e => e.id === id)?.title || T('experience')) + ' | ' + SITE.name; }
  else if (h[0] === 'experience') { app.innerHTML = experienceArchive(); document.title = T('experience') + ' | ' + SITE.name; }
  else if (h[0] === 'projects' && h[1] === 'university' && h[2]) { const id = decodeURIComponent(h[2]); app.innerHTML = detail(id, 'university'); document.title = (ACADEMIC.find(p => p.id === id)?.title || universityText()) + ' | ' + SITE.name; }
  else if (h[0] === 'projects' && h[1] === 'university') { app.innerHTML = archive(undefined, 'university'); document.title = universityText() + ' | ' + SITE.name; }
  else if (h[0] === 'projects' && h[1]) { const id = decodeURIComponent(h[1]); app.innerHTML = detail(id); document.title = (DATA.find(p => p.id === id)?.title || 'Project') + ' | ' + SITE.name; }
  else if (h[0] === 'projects') { app.innerHTML = archive(); document.title = T('projects') + ' | ' + SITE.name; }
  else { app.innerHTML = home(); document.title = SITE.name + ' | ' + SITE.role; }
  closeMenu();
  if (scrollTarget) setTimeout(() => go(scrollTarget), 60); else scrollTo(0, 0);
  afterRender();
}

let io;
let rainLayoutObserver;
function afterRender() {
  const drone = app.querySelector('.heroDrone');
  drawHeroDrone(drone);
  drawHeroMascot(app.querySelector('.heroMascot'));
  rainLayoutObserver?.disconnect();
  rainLayoutObserver = undefined;
  const rain = app.querySelector('.musnadRain');
  if (rain) {
    const homeHero = rain.closest('.homeHero');
    const nav = homeHero.querySelector('.hin > nav');
    const intro = homeHero.querySelector('.hireIntro');
    const details = homeHero.querySelector('.hireDetails');
    const protectedAreas = [nav, intro, details];
    const updateRainClip = () => {
      const frame = rain.getBoundingClientRect();
      const rectangle = (left, top, right, bottom) => `M ${left} ${top} H ${right} V ${bottom} H ${left} Z`;
      const holes = protectedAreas.map(area => {
        const box = area.getBoundingClientRect();
        return rectangle(
          Math.max(0, box.left - frame.left - 12),
          Math.max(0, box.top - frame.top - 8),
          Math.min(frame.width, box.right - frame.left + 12),
          Math.min(frame.height, box.bottom - frame.top + 8)
        );
      });
      // Join the drone clearance to the intro hole without overlapping it under the even-odd fill rule.
      const introTop = intro.getBoundingClientRect().top - frame.top;
      const droneBox = drone.getBoundingClientRect();
      const droneTop = Math.max(nav.getBoundingClientRect().bottom - frame.top + 8, introTop - drone.offsetHeight - 14);
      if (droneTop < introTop - 8) {
        holes.push(rectangle(
          Math.max(0, droneBox.left - frame.left - 8), droneTop,
          Math.min(frame.width, droneBox.right - frame.left + 8), introTop - 8
        ));
      }
      rain.style.clipPath = `path(evenodd, "${rectangle(0, 0, frame.width, frame.height)} ${holes.join(' ')}")`;
    };
    updateRainClip();
    if ('ResizeObserver' in window) {
      rainLayoutObserver = new ResizeObserver(updateRainClip);
      for (const area of [rain, drone, ...protectedAreas]) rainLayoutObserver.observe(area);
    }
    const rainToggle = homeHero.querySelector('.heroMotion');
    rainToggle.addEventListener('click', () => {
      homeHero.classList.add('rainStarted');
      const active = homeHero.classList.toggle('rainActive');
      rainToggle.setAttribute('aria-pressed', String(active));
    });
  }
  const els = document.querySelectorAll('.reveal:not(.in)');
  if (REDUCED || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); }
  else {
    io = io || new IntersectionObserver(ents => ents.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: .1, rootMargin: '0px 0px -30px 0px' });
    els.forEach(e => io.observe(e));
  }
  const hero = document.querySelector('.hero[data-spot]');
  if (hero && !REDUCED && matchMedia('(hover:hover)').matches) hero.addEventListener('mousemove', e => { const r = hero.getBoundingClientRect(); hero.style.setProperty('--mx', (e.clientX - r.left) + 'px'); hero.style.setProperty('--my', (e.clientY - r.top) + 'px'); }, { passive: true });
}

/* ---------- menu, sticky bar, lightbox ---------- */
function closeMenu() { document.querySelectorAll('.mpanel.open').forEach(m => m.classList.remove('open')); document.querySelectorAll('[data-menu]').forEach(b => { b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-label', T('openMenu')); }); }
function renderStick() {
  $('#stick').innerHTML = `<div class="wrap wide stickin">${logo()}<div class="navr"><div class="links"><a href="#/projects">${T('projects')}</a><a href="#/experience">${T('experience')}</a><a href="#/about" data-about>${T('about')}</a><a href="#/certifications" data-certs-link>${T('certNav')}</a></div>${socials()}${langBtn(true)}<a class="ib st" href="${esc(safeUrl(mail))}" aria-label="${T('email')}" title="${T('email')}">${ICON.mail}</a></div></div>`;
  let t = false;
  addEventListener('scroll', () => { if (t) return; t = true; requestAnimationFrame(() => { $('#stick').classList.toggle('show', scrollY > 480); t = false; }); }, { passive: true });
}
let lbReturnFocus = null;
function openLB() {
  if (!GAL.length) return;
  const im = $('#lb img'); im.src = GAL[LBI]; im.alt = T('imageWord') + ' ' + (LBI + 1) + ' ' + T('ofWord') + ' ' + GAL.length;
  $('#lbCount').textContent = (LBI + 1) + ' / ' + GAL.length;
  document.querySelectorAll('[data-lbnav]').forEach(b => b.style.display = GAL.length > 1 ? 'grid' : 'none');
  const dialog = $('#lb');
  if (!dialog.classList.contains('on')) { lbReturnFocus = document.activeElement; dialog.classList.add('on'); app.inert = true; $('#stick').inert = true; $('#toTop').inert = true; $('#lbClose').focus(); }
}
function closeLB() { $('#lb').classList.remove('on'); app.inert = false; $('#stick').inert = false; $('#toTop').inert = false; if (lbReturnFocus?.isConnected) lbReturnFocus.focus(); lbReturnFocus = null; }

let secretN = 0, secretT;
function applyCertFilter(button){
  const kind=button.dataset.certFilter;
  if(!["all","credential","professional","course"].includes(kind)) return;
  document.querySelectorAll("[data-cert-filter]").forEach(tab=>{
    const selected=tab.dataset.certFilter===kind;
    tab.classList.toggle("on",selected);
    tab.setAttribute("aria-pressed",String(selected));
  });
  document.querySelectorAll(".certcard[data-cert-kind]").forEach(card=>{
    card.hidden=kind!=="all" && card.dataset.certKind!==kind;
  });
}

document.addEventListener('click', e => {
  const t = e.target;
  const certTab = t.closest('[data-cert-filter]');
  if (certTab) { applyCertFilter(certTab); return; }
  const f = t.closest('[data-c]');
  if (f) { const y = scrollY, selected = f.dataset.c; app.innerHTML = archive(selected); afterRender(); scrollTo(0, y); const active = [...app.querySelectorAll('[data-c]')].find(b => b.dataset.c === selected); active?.focus({preventScroll:true}); return; }
  const g = t.closest('[data-gi]'); if (g) { LBI = +g.dataset.gi; openLB(); return; }
  const ls = t.closest('[data-lbsrc]'); if (ls && !ls.disabled) { GAL = [ls.dataset.lbsrc]; LBI = 0; openLB(); return; }
  const n = t.closest('[data-lbnav]'); if (n) { LBI = (LBI + +n.dataset.lbnav + GAL.length) % GAL.length; openLB(); return; }
  if (t.id === 'lbClose' || t.id === 'lb' || t.closest('#lb img')) { closeLB(); return; }
  const lb = t.closest('[data-lang]'); if (lb) { toggleLang(); return; }
  const m = t.closest('[data-menu]');
  if (m) { const p = m.closest('nav').querySelector('.mpanel'), open = !p.classList.contains('open'); p.classList.toggle('open', open); m.setAttribute('aria-expanded', open); m.setAttribute('aria-label', open ? T('closeMenu') : T('openMenu')); return; }
  const certLink = t.closest('[data-certs-link]');
  if (certLink) { closeMenu(); if (isHome()) { e.preventDefault(); history.replaceState(null, '', '#/certifications'); go('certifications'); } return; }
  const ab = t.closest('[data-about]');
  if (ab) { closeMenu(); if (isHome()) { e.preventDefault(); history.replaceState(null, '', '#/about'); go('about'); } return; }
  if (t.closest('.mpanel a')) closeMenu();
  if (t.closest('[data-secret]')) { secretN++; clearTimeout(secretT); secretT = setTimeout(() => secretN = 0, 900); if (secretN >= 3) { secretN = 0; location.href = 'admin.html'; } }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeMenu();
  if (!$('#lb').classList.contains('on')) return;
  if (e.key === 'Tab') { const controls = [...$('#lb').querySelectorAll('button')].filter(b => b.getClientRects().length); const first = controls[0], last = controls[controls.length - 1]; if (first && last && ((e.shiftKey && document.activeElement === first) || (!e.shiftKey && document.activeElement === last))) { e.preventDefault(); (e.shiftKey ? last : first).focus(); } }
  if (e.key === 'Escape') closeLB();
  if (e.key === 'ArrowLeft') { LBI = (LBI - 1 + GAL.length) % GAL.length; openLB(); }
  if (e.key === 'ArrowRight') { LBI = (LBI + 1) % GAL.length; openLB(); }
});
/* broken images fall back to the gradient placeholder (no inline handlers, so CSP can stay strict) */
document.addEventListener('error', e => { const t = e.target; if (t && t.tagName === 'IMG' && t.hasAttribute('data-fb')) t.remove(); }, true);
addEventListener('hashchange', render);

/* back-to-top control */
const toTop = document.getElementById('toTop');
if (toTop) {
  const syncTop = () => toTop.classList.toggle('show', scrollY > 760);
  addEventListener('scroll', syncTop, { passive: true });
  toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: REDUCED ? 'auto' : 'smooth' }));
  syncTop();
}

/* ---------- boot ---------- */
let draft = null;
if (location.search.includes('preview')) try { draft = JSON.parse(localStorage.getItem('draft')); } catch (e) { }
function loadContent(){
  const source = draft ? Promise.resolve(draft) : fetch(LANG === 'ar' ? 'content.ar.json' : 'content.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
  const academicSource = fetch('university-projects.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(() => ({}));
  Promise.all([source, academicSource]).then(([c, academic]) => { C = c; SITE = c.profile; DATA = c.projects || []; ACADEMIC = academic[LANG] || []; EXP = c.experience || []; mail = 'mailto:' + SITE.email; applyLangMeta(); renderStick(); render(); })
    .catch(() => { app.innerHTML = `<div class="wrap" style="padding:80px 0"><h2>Could not load portfolio content</h2></div>`; });
}
loadContent();
