(() => {
  const D = window.CHUA, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const TINH = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const kep = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), tron = (a, b, t) => a + (b - a) * t;
  const doan = (x, a, b) => kep((x - a) / (b - a)), em = (t) => t * t * (3 - 2 * t);
  const nay = (t) => 1 + 2.3 * (t - 1) ** 3 + 1.3 * (t - 1) ** 2; // vượt nhẹ rồi về chỗ

  /* ---------- Lịch: buổi thứ Tư gần nhất, tính theo giờ Việt Nam ---------- */
  const VN = 7 * 36e5, NGAY = 864e5, THU = ['Chủ nhật', 'thứ Hai', 'thứ Ba', 'thứ Tư', 'thứ Năm', 'thứ Sáu', 'thứ Bảy'];
  const khoa = (d) => d.toISOString().slice(0, 10), tach = (s) => { const m = /^(\d{1,2})\s*[:h]\s*(\d{2})?$/i.exec(String(s).trim()); return m && [+m[1], +(m[2] || 0)]; };
  const phut = (s) => { const [h, m] = tach(s) || [0, 0]; return (h * 60 + m) * 6e4; }; // nhận cả '19:30' lẫn '19h30'
  const gio = (s) => { const t = tach(s); return t ? t[0] + 'h' + (t[1] ? String(t[1]).padStart(2, '0') : '') : ''; };
  function cacBuoi(so, luc = Date.now()) {
    const ra = [];
    const vn = new Date(luc + VN), dau = Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate());
    for (let i = 0; i < 180 && ra.length < so; i++) {
      const d = new Date(dau + i * NGAY);
      if (d.getUTCDay() !== D.buoiTu.thu || D.ngayNghi.includes(khoa(d))) continue;
      const tu = +d - VN + phut(D.buoiTu.batDau), den = +d - VN + phut(D.buoiTu.ketThuc);
      if (luc < den) ra.push({ d, tu, den, dang: luc >= tu });
    }
    return ra;
  }
  const viet = (sel, chu) => $$(sel).forEach((e) => (e.textContent = chu));

  /* ---------- Giờ và địa chỉ: điền từ data.js vào mọi chỗ trên trang ---------- */
  const DC = D.diaChi, GIO = { ...D.motToi, batDau: D.buoiTu.batDau, ketThuc: D.buoiTu.ketThuc };
  const noi = (...a) => a.filter(Boolean).join(', '), NGAN = noi(`${DC.so} ${DC.ngo}`, DC.thanhPho);
  const chuDC = { so: DC.so, ngo: noi(DC.ngo, DC.thon), dayDu: noi(`Số ${DC.so}`, DC.ngo, DC.thon, DC.thanhPho) };
  $$('[data-gio]').forEach((e) => { const g = gio(GIO[e.dataset.gio]); if (g) e.textContent = g; }); $$('[data-dc]').forEach((e) => (e.textContent = chuDC[e.dataset.dc]));
  const BANDO = D.banDo || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`Chùa Bồ Đề Ngọa Long, ${NGAN}`);
  const ten = (b) => `${THU[b.d.getUTCDay()]}, ${b.d.getUTCDate()}/${b.d.getUTCMonth() + 1}`;
  let buoi, ds = [], chon = 0; // chon: thời điểm bắt đầu của buổi khách tự chọn ở cuối trang
  const hen = () => ds.find((b) => b.tu === chon) || buoi;
  function capNhat() {
    ds = cacBuoi(4); buoi = ds[0]; if (!buoi) return;
    const m = Math.max(0, Math.ceil((buoi.tu - Date.now()) / 6e4)), con = m >= 1440 ? `${m / 1440 | 0} ngày` : m >= 60 ? `${m / 60 | 0} giờ` : `${m} phút`;
    const tenBuoi = ten(buoi);
    viet('[data-con]', buoi.dang ? 'Tối nay' : con); viet('[data-toi]', buoi.dang ? 'Buổi tu tập đang diễn ra' : `nữa là tới buổi ${tenBuoi}`);
    $$('[data-con]').forEach((e) => e.classList.toggle('dai', e.textContent.length > 5));
    viet('[data-thanh]', `${gio(D.buoiTu.batDau)} ${tenBuoi}`); viet('[data-thanh-con]', buoi.dang ? 'Đang diễn ra' : `Còn ${con}`);
    veHen();
  }
  function veHen() {
    const b = hen(), z = (t) => new Date(t).toISOString().replace(/[-:]|\.\d+/g, ''), o = $('[data-chon]');
    viet('[data-hen]', `${$('.cho-ban.roi') ? 'Vậy là có hẹn nhé:' : 'Hẹn bạn'} ${gio(D.buoiTu.batDau)} ${ten(b)}.`);
    $$('[data-lich]').forEach((a) => {
      const q = { action: 'TEMPLATE', text: 'Đi chùa Bồ Đề', dates: `${z(b.tu)}/${z(b.den)}`, ctz: 'Asia/Ho_Chi_Minh', location: `Chùa Bồ Đề Ngọa Long, ${NGAN}`, details: 'Buổi tu tập tối thứ Tư. Mặc đồ lịch sự, thoải mái. Tuần nào nghỉ, chùa báo trên TikTok @bode_pagoda.' };
      if ($('[data-lap]').checked) q.recur = 'RRULE:FREQ=WEEKLY'; a.href = 'https://calendar.google.com/calendar/render?' + new URLSearchParams(q);
    });
    const dau = ds.map((x) => x.tu).join(); if (o.dau !== dau) { // chỉ vẽ lại khi danh sách ngày đổi
      o.dau = dau; o.replaceChildren(...ds.map((x) => {
        const l = document.createElement('label'), i = document.createElement('input'), s = document.createElement('span');
        i.type = 'radio'; i.name = 'thu-tu'; i.checked = x === b; s.textContent = `${x.d.getUTCDate()}/${x.d.getUTCMonth() + 1}`;
        i.addEventListener('change', () => { chon = x.tu; veHen(); }); l.append(i, s); return l;
      }));
    }
  }
  capNhat(); setInterval(capNhat, 2e4);

  $$('[data-bando]').forEach((a) => (a.href = BANDO)); $$('[data-tiktok]').forEach((a) => (a.href = D.tiktok));
  $$('[data-bando],[data-lich],[data-tiktok]').forEach((a) => { a.target = '_blank'; a.rel = 'noopener'; });

  $('[data-video]').append(...D.video.map((v) => {
    const a = document.createElement('a'), i = new Image(), s = document.createElement('span'), b = document.createElement('b');
    a.href = `${D.tiktok}/video/${v.id}`; a.target = '_blank'; a.rel = 'noopener'; i.src = `anh/${v.anh}.webp`; i.alt = ''; i.loading = 'lazy';
    b.textContent = v.ten; s.append(b, `${v.xem} lượt xem`); a.append(i, s); return a;
  }));

  /* ---------- Liên hệ: chỉ hiện những gì đã điền trong data.js ---------- */
  const so = (s) => String(s).replace(/[^\d+]/g, ''), LH = D.lienHe || {};
  const noiLH = [['TikTok', D.tiktok], LH.zalo && ['Zalo', /^http/.test(LH.zalo) ? LH.zalo : `https://zalo.me/${so(LH.zalo)}`], LH.facebook && ['Facebook', LH.facebook]].filter(Boolean);
  $$('[data-lienhe]').forEach((o) => o.replaceChildren(...noiLH.flatMap(([ten, url], i) => {
    const a = document.createElement('a'); a.textContent = ten; a.href = url; if (/^http/.test(url)) { a.target = '_blank'; a.rel = 'noopener'; }
    return i ? [', ', a] : [a];
  })));
  $$('[data-goi]').forEach((o) => {
    const ds = (LH.goi || []).filter((n) => n.so); o.hidden = !ds.length;
    $('ul', o).replaceChildren(...ds.map((n) => {
      const li = document.createElement('li'), a = document.createElement('a'), s = document.createElement('span'), b = document.createElement('b');
      s.textContent = n.ten; b.textContent = n.so; a.append(s, ' ', b); a.href = `tel:${so(n.so)}`; li.append(a); return li;
    }));
  });

  /* ---------- Tệp lịch .ics cho iPhone, iPad, máy Mac ---------- */
  function tepLich() {
    const b = hen(), lap = $('[data-lap]').checked, z = (t) => new Date(t).toISOString().replace(/[-:]|\.\d+/g, ''), chu = (s) => s.replace(/([\\;,])/g, '\\$1');
    const nghi = D.ngayNghi.map((n) => Date.parse(n + 'T00:00:00Z') - VN + phut(D.buoiTu.batDau)).filter((t) => t > b.tu);
    const dong = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Chua Bo De Ngoa Long//Toi thu Tu//VI', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT', `UID:${z(b.tu)}${lap ? '-tuan' : ''}@chua-bo-de-ngoa-long`, `DTSTAMP:${z(Date.now())}`, `DTSTART:${z(b.tu)}`, `DTEND:${z(b.den)}`,
      ...(lap ? ['RRULE:FREQ=WEEKLY', ...nghi.map((t) => `EXDATE:${z(t)}`)] : []), `SUMMARY:${chu('Đi chùa Bồ Đề')}`, `LOCATION:${chu(`Chùa Bồ Đề Ngọa Long, ${NGAN}`)}`, `DESCRIPTION:${chu('Buổi tu tập tối thứ Tư. Mặc đồ lịch sự, thoải mái. Tuần nào nghỉ, chùa báo trên TikTok @bode_pagoda.')}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${chu('Tối nay đi chùa Bồ Đề')}`, 'TRIGGER:-PT2H', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'];
    const ma = new TextEncoder(); // chuẩn .ics: mỗi dòng tối đa 75 byte, dài hơn thì xuống dòng rồi thụt một dấu cách
    return dong.map((d) => { let ra = '', n = 0; for (const k of d) { const l = ma.encode(k).length; if (n + l > 74) { ra += '\r\n '; n = 1; } ra += k; n += l; } return ra; }).join('\r\n') + '\r\n';
  }
  $('[data-lap]').addEventListener('change', veHen);
  $('[data-ics]').addEventListener('click', () => {
    const a = document.createElement('a'), u = URL.createObjectURL(new Blob([tepLich()], { type: 'text/calendar;charset=utf-8' }));
    a.href = u; a.download = 'di-chua-bo-de.ics'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4);
  });
  if (/iPhone|iPad|Macintosh/.test(navigator.userAgent)) { const g = $('[data-lich]'), i = $('[data-ics]'); g.before(i); i.className = 'nut vang'; g.className = 'nut vien'; }

  /* ---------- Rủ bạn ---------- */
  const bao = (chu) => { const e = $('.bao'); e.textContent = chu; e.classList.add('hien'); clearTimeout(bao.t); bao.t = setTimeout(() => e.classList.remove('hien'), 2600); };
  $$('[data-ru]').forEach((n) => n.addEventListener('click', async () => {
    const text = `Tối ${ten(hen())} đi chùa Bồ Đề với mình không? ${gio(D.buoiTu.batDau)}, số ${NGAN}.`, url = /^http/.test(location.href) ? location.href.split('#')[0] : D.tiktok;
    if (navigator.share) { try { await navigator.share({ text, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(`${text} ${url}`); bao('Đã chép lời rủ, dán cho bạn bè nhé'); } catch { bao(text); }
  }));

  /* ---------- Hình tấm thảm xốp ghép ---------- */
  const RANG = [[.37, 0], [.29, -.26], ['Q', .26, -.34, .36, -.34], [.64, -.34], ['Q', .74, -.34, .71, -.26], [.63, 0]];
  function tam(s, n, loi) {
    const p = s / n, h = loi ? p : -p, canh = [(t, o) => [t, o], (t, o) => [s - o, t], (t, o) => [s - t, s - o], (t, o) => [o, s - t]];
    return canh.map((f, k) => {
      const P = (a, b, i) => f((i + a) * p, b * h).map((v) => +v.toFixed(2)).join(' '); let d = (k ? 'L' : 'M') + P(0, 0, 0);
      for (let i = 0; i < n; i++) for (const q of RANG) d += q[0] === 'Q' ? `Q${P(q[1], q[2], i)} ${P(q[3], q[4], i)}` : 'L' + P(q[0], q[1], i);
      return d;
    }).join('') + 'Z';
  }
  const van = '<pattern id="van" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M2 5l3-3M9 5l-3-3M2 12l3-3M9 12l-3-3" transform="translate(1.500 0)" stroke="#fff" stroke-opacity=".13" stroke-width="1.6" stroke-linecap="round"/></pattern>';
  $$('.tam').forEach((e, i) => e.insertAdjacentHTML('afterbegin', `<svg viewBox="-20 -20 240 240" aria-hidden="true">${i ? '' : `<defs>${van}</defs>`}<path d="${tam(200, 5, e.classList.contains('hong'))}" fill="currentColor"/><path d="M0 0h200v200H0z" fill="url(#van)"/></svg>`));

  /* ---------- Chữ rơi ---------- */
  const xemChu = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('vao'); xemChu.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
  if (!TINH) $$('h2').forEach((h) => { h.innerHTML = h.textContent.trim().split(/\s+/).map((w, i) => `<span style="--i:${i};--r:${i % 2 ? 7 : -6}deg">${w}</span>`).join(' '); h.classList.add('tu'); xemChu.observe(h); });

  /* ---------- Video ngắn: chỉ tải khi sắp tới, chỉ chạy khi đang nhìn thấy ---------- */
  const clip = $$('video[data-clip]').map((v) => { v.poster = `anh/v-${v.dataset.clip}.webp`; v.muted = true; if (TINH) v.controls = true; return { v, the: v.closest('.the') }; });
  const THE = $$('.the'), rong = matchMedia('(min-width:900px)');
  function chayClip() {
    const H = innerHeight, W = innerWidth;
    for (const c of clip) {
      const r = c.v.getBoundingClientRect(), gan = r.top < H * 2 && r.bottom > -H && r.left < W * 1.6;
      if (gan && !c.v.src) c.v.src = `video/${c.v.dataset.clip}.mp4`;
      if (TINH) continue;
      let thay = r.top < H * (c.the && !rong.matches ? .5 : .8) && r.bottom > H * .2 && r.left < W * .95 && r.right > W * .05 && !document.hidden;
      if (thay && c.the && !rong.matches) { const sau = THE[THE.indexOf(c.the) + 1]; if (sau && sau.getBoundingClientRect().top < H * .35) thay = false; }
      if (thay && c.v.paused) c.v.play().catch(() => {}); else if (!thay && !c.v.paused) { c.v.pause(); if (!c.v.muted) tieng(false); }
    }
  }
  setInterval(chayClip, 250);

  /* ---------- Mở đầu: đi xuyên qua khung ảnh ---------- */
  const mo = $('.mo'), ghim = $('.mo-ghim'), bo = $('.mo-bo'), cho = $('.khung-cho'), khung = $('.mo .khung'), canh = $('.canh'), canhAnh = $('.canh-anh'), lop = $('.lop-tren'), h1 = $('h1'), moLoi = $('.mo-loi'), moDau = $('.mo-dau'), loi1 = $('.loi-1'), loi2 = $('.loi-2');
  const TIEU = [.5, .635]; // chỗ đám đông trong ảnh
  let M = {}, vaoLuc = 0;
  function doMo() {
    const W = ghim.clientWidth, H = ghim.clientHeight, w = cho.offsetWidth, h = cho.offsetHeight, x = bo.offsetLeft + cho.offsetLeft, y = bo.offsetTop + cho.offsetTop;
    const pw = Math.max(W, H * 4 / 3), ph = pw * 3 / 4;
    M = { W, H, w, h, pw, ph, cx: x + w * .503, cy: y + h * .456, S: Math.max(W / (w * .56), H / (h * .44)) };
    canhAnh.style.width = pw + 'px'; canhAnh.style.height = ph + 'px';
  }
  function veMo(p, luc) {
    const vao = TINH ? 1 : kep((luc - vaoLuc) / 850), z = TINH ? 0 : em(doan(p, 0, .5)), s = Math.exp(Math.log(M.S) * z);
    const nhay = (1 - nay(vao)) * M.H * .55, dua = TINH ? 0 : Math.sin(luc / 1300) * .7 * (1 - doan(z, 0, .1));
    const cx = tron(M.cx, M.W / 2, z), cy = tron(M.cy, M.H / 2, z) + nhay, goc = -2 * (1 - z) + dua + (1 - vao) * 9;
    khung.style.transform = `translate(${cx - M.cx}px,${cy - M.cy}px) rotate(${goc}deg) scale(${s})`;
    khung.style.visibility = z > .985 ? 'hidden' : '';
    // ô cửa của khung, nới ra chút để nằm dưới lớp giấy
    const l = kep(cx - M.w * .425 * s, 0, M.W), r = kep(cx + M.w * .425 * s, 0, M.W), t = kep(cy - M.h * .35 * s, 0, M.H), b = kep(cy + M.h * .37 * s, 0, M.H);
    canh.style.clipPath = z > .985 ? 'none' : `inset(${t}px ${M.W - r}px ${M.H - b}px ${l}px)`;
    const fx = cx, fy = tron(cy + M.h * .03, M.H * .64, z), v = 1.03 * Math.max((fx - l) / (TIEU[0] * M.pw), (r - fx) / ((1 - TIEU[0]) * M.pw), (fy - t) / (TIEU[1] * M.ph), (b - fy) / ((1 - TIEU[1]) * M.ph)) + doan(p, .5, 1) * .05;
    canhAnh.style.transform = `translate(${fx - TIEU[0] * M.pw * v}px,${fy - TIEU[1] * M.ph * v}px) scale(${v})`;
    const chu = 1 - doan(p, .03, .17);
    for (const [e, k] of [[h1, -1], [moLoi, 1]]) { e.style.opacity = chu; e.style.transform = `translateY(${(1 - chu) * 60 * k}px)`; e.style.visibility = chu ? '' : 'hidden'; }
    lop.style.opacity = 1 - doan(p, .7, .77);
    const a1 = doan(p, .47, .54) * (1 - doan(p, .68, .73)), a2 = doan(p, .75, .81);
    loi1.style.opacity = a1; loi1.style.transform = `translateY(${(1 - doan(p, .47, .56)) * 30}px)`;
    loi2.style.opacity = a2; loi2.style.transform = `translateY(${(1 - em(doan(p, .75, .84))) * 30}px)`;
  }

  /* ---------- Chong chóng ở đường vào ---------- */
  const chong = $('.chong'), MAU = ['#ffce1f', '#ff5a36', '#4fd08a', '#ff7eb0', '#8fd0ff', '#ffffff'];
  let cc = [], goc = 0;
  function treo() {
    const W = chong.clientWidth, H = chong.clientHeight, n = W < 700 ? 6 : 11, day = [[-.02, .42, .95], [-.12, .1, .62]];
    chong.innerHTML = `<svg class="day-treo" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${day.map(([, a, c]) => `<path d="M0 ${H * a}Q${W / 2} ${H * (2 * c - a)} ${W} ${H * a}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2"/>`).join('')}</svg>`;
    day.forEach(([, a, c], k) => { for (let i = 0; i < n; i++) {
      const t = (i + (k ? .95 : .45)) / (n + .4), y = (1 - t) ** 2 * a + 2 * t * (1 - t) * (2 * c - a) + t * t * a, m = MAU[(i * 2 + k * 3) % MAU.length];
      const canhQuat = [0, 90, 180, 270].map((g) => `<g transform="rotate(${g})"><path d="M0 0V-47Q31-46 30-17Z" fill="${m}"/><path d="M0 0V-47L-13-24Z" fill="${m}"/><path d="M0 0V-47L-13-24Z" fill="#0d1430" fill-opacity=".28"/></g>`).join('');
      chong.insertAdjacentHTML('beforeend', `<svg class="cc" viewBox="-50 -50 100 100" style="left:${t * 100}%;top:${y * 100}%">${canhQuat}<circle r="6" fill="#0d1430"/></svg>`);
    } });
    cc = $$('.cc', chong).map((e, i) => ({ e, v: (i % 2 ? -1 : 1) * (.7 + (i * 37 % 10) / 16), g: i * 47 }));
  }

  /* ---------- Sân thảm cuối trang ---------- */
  const san = $('.san'), svg = $('.san svg'), choBan = $('.cho-ban'); let tamSan = [];
  function trai() {
    const nho = innerWidth < 700, cot = nho ? 4 : 8, hang = nho ? 5 : 4, [oc, oh] = nho ? [1, 2] : [4, 2];
    svg.setAttribute('viewBox', `0 0 ${cot * 100} ${hang * 100}`); svg.innerHTML = '<defs></defs>'; tamSan = [];
    for (let r = 0; r < hang; r++) for (let c = 0; c < cot; c++) {
      if (r === oh && c === oc) continue;
      const loi = (r + c) % 2 === 0, g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('transform', `translate(${c * 100} ${r * 100})`);
      g.innerHTML = `<g><path d="${tam(100, 4, loi)}" fill="${loi ? '#db2450' : '#1c62de'}"/><path d="M0 0h100v100H0z" fill="url(#van)"/></g>`; svg.append(g);
      tamSan.push({ e: g.firstChild, tre: ((c * 5 + r * 11) % 13) / 13, nghieng: ((c * 7 + r * 3) % 9 - 4) * 5 });
    }
    choBan.style.cssText = `left:${(oc + .1) / cot * 100}%;top:${(oh + .1) / hang * 100}%;width:${80 / cot}%;height:${80 / hang}%`;
    choBan.o = [oc, oh]; if (choBan.classList.contains('roi')) datTam(false);
  }
  function datTam(dong) {
    const [c, r] = choBan.o, g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('transform', `translate(${c * 100} ${r * 100})`);
    g.innerHTML = `<g><path class="moi" d="${tam(100, 4, (r + c) % 2 === 0)}"/></g>`; svg.append(g);
    if (dong && !TINH) g.firstChild.animate([{ transform: 'translate(0,-150px) rotate(-22deg) scale(1.5)', opacity: 0 }, { transform: 'translate(0,4px) rotate(1deg) scale(.97)', opacity: 1, offset: .75 }, { transform: 'none', opacity: 1 }], { duration: 620, easing: 'cubic-bezier(.3,.7,.3,1)' });
  }
  choBan.addEventListener('click', () => {
    if (choBan.classList.contains('roi')) return;
    choBan.classList.add('roi'); datTam(true); choBan.textContent = 'Chỗ của bạn';
    veHen();
  });

  /* ---------- Trước / sau: sáu tấm thảm che, cuộn tới đâu nhấc ra tới đó ---------- */
  const che = TINH ? [] : [0, 1, 2, 3, 4, 5].map((i) => {
    const c = i % 3, r = i / 3 | 0, loi = (r + c) % 2 === 0, g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('transform', `translate(${c * 100} ${r * 100})`);
    g.innerHTML = `<g><path d="${tam(100, 4, loi)}" fill="${loi ? '#1c62de' : '#ffce1f'}"/><path d="M0 0h100v100H0z" fill="url(#van)"/></g>`; $('.ts-sau svg').append(g);
    return { e: g.firstChild, x: (c - 1) * 150 + (r ? 40 : -30), y: r ? 190 : -190, g: [-28, 14, 32, 24, -18, -30][i], tre: [.1, .3, 0, .42, .2, .5][i] };
  });

  /* ---------- Bạn học trường nào: tên trường sáng theo video ---------- */
  const phim = $('[data-clip="hoi-truong"]'), nutTieng = $('[data-tieng]'), truongN = $$('[data-tu]'), moc = truongN.map((b) => +b.dataset.tu);
  const sang = () => { const t = phim.currentTime; let k = -1; moc.forEach((m, i) => { if (t >= m - .05) k = i; }); truongN.forEach((b, i) => { b.classList.toggle('dang', i === k); if (i === k) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); };
  const tieng = (bat) => { phim.muted = !bat; nutTieng.textContent = bat ? 'Tắt tiếng' : 'Bật tiếng'; nutTieng.setAttribute('aria-pressed', bat); };
  phim.addEventListener('timeupdate', sang); phim.addEventListener('seeked', sang);
  nutTieng.addEventListener('click', () => { const bat = phim.muted; tieng(bat); if (bat) { if (phim.readyState) phim.currentTime = 0; phim.play().catch(() => {}); } });
  truongN.forEach((b, i) => b.addEventListener('click', () => {
    if (!phim.src) phim.src = 'video/hoi-truong.mp4';
    const toi = () => { phim.currentTime = moc[i]; phim.play().catch(() => {}); }; if (phim.readyState) toi(); else phim.addEventListener('loadedmetadata', toi, { once: true });
    const r = phim.getBoundingClientRect(); if (r.bottom < innerHeight * .35 || r.top > innerHeight * .7) phim.scrollIntoView({ behavior: TINH ? 'auto' : 'smooth', block: 'center' });
  }));

  /* ---------- Vòng cập nhật theo cuộn trang ---------- */
  const toi = $('.toi'), dayThe = $('.day'), thuoc = $('.thuoc b'), tamBon = $$('.tam'), hang = $('.hang'), ts = $('.ts-sau'), tsAnh = $$('.ts figure'), thanh = $('.thanh'), cuoi = $('.cuoi'), duong = $('.duong');
  let Y = {}, buocThe = 1, dai = 0, cu = -1, luiCu = 0;
  function doDac() {
    doMo();
    if (rong.matches && !TINH) { dai = Math.max(0, dayThe.scrollWidth - innerWidth); toi.style.height = dai + innerHeight + 'px'; } else { dai = 0; toi.style.height = ''; dayThe.style.transform = ''; if (rong.matches) dayThe.style.cssText = 'width:auto;overflow-x:auto'; }
    const top = (e) => e.getBoundingClientRect().top + scrollY;
    buocThe = THE[0].offsetHeight + parseFloat(getComputedStyle(THE[0]).marginBottom) || 1;
    Y = { mo: [0, mo.offsetHeight], toi: [top(toi), toi.offsetHeight], bon: [top($('.tham4')), $('.tham4').offsetHeight], hang: [top(hang), hang.offsetHeight], ts: [top(ts), ts.offsetHeight], duong: [top(duong), duong.offsetHeight], san: [top(san), san.offsetHeight], cuoi: [top(cuoi), cuoi.offsetHeight] };
    cu = -1;
  }
  const gan = ([a, h], y, H) => y + H > a - 60 && y < a + h + 60;
  function ve(luc) {
    const y = scrollY, H = innerHeight, doi = y !== cu, trongMo = y < Y.mo[1];
    if (trongMo) veMo(TINH ? 0 : kep(y / Math.max(1, Y.mo[1] - H)), luc);
    if (gan(Y.duong, y, H) && !TINH) { goc = goc * .93 + kep(Math.abs(y - luiCu), 0, 90) * .07; for (const c of cc) { c.g += c.v * (1.1 + goc * .55); c.e.style.transform = `rotate(${c.g}deg)`; } }
    luiCu = y;
    if (doi) {
      const day = y + H - 50; // chỗ thanh nổi đang đứng; tới phần chỉ đường thì ẩn, khỏi đè nút Mở Google Maps
      thanh.classList.toggle('hien', !(day > Y.duong[0] && day < Y.duong[0] + Y.duong[1] + 60) && y > Y.mo[1] - H * 1.2 && y < Y.cuoi[0] - H * .35 && !(dai && y > Y.toi[0] - H * .5 && y < Y.toi[0] + dai + H * .3));
      if (!TINH) {
        if (gan(Y.bon, y, H)) {
          const q = doan(y + H, Y.bon[0] + H * .02, Y.bon[0] + Math.min(Y.bon[1], H * .5) + H * .2), k = 1 - em(q), huong = rong.matches ? [[-1.6, -.4, -12], [-.5, .7, 9], [1.6, .5, 14], [.5, -.7, -8]] : [[-1, -.5, -13], [1, -.7, 11], [-1, .8, 10], [1, .6, -12]];
          tamBon.forEach((e, i) => { const [a, b, g] = huong[i]; e.style.transform = `translate(${a * k * 90}px,${b * k * 110}px) rotate(${g * k}deg)`; });
        }
        if (gan(Y.toi, y, H)) {
          if (dai) { const p = kep((y - Y.toi[0]) / (Y.toi[1] - H)); dayThe.style.transform = `translate3d(${-dai * p}px,0,0)`; thuoc.style.left = p * 100 + '%'; }
          else if (!rong.matches) for (let i = 0; i < THE.length - 1; i++) { const q = 1 - kep((THE[i + 1].getBoundingClientRect().top - 14) / buocThe); THE[i].style.transform = q > 0 ? `scale(${1 - q * .07})` : ''; THE[i].style.setProperty('--toi', q * .55); }
        }
        if (gan(Y.hang, y, H)) { const p = kep((y + H - Y.hang[0]) / (H + Y.hang[1])); hang.style.transform = `translate3d(${-p * Math.max(0, hang.scrollWidth - innerWidth)}px,0,0)`; }
        if (gan(Y.ts, y, H)) {
          const q = doan(y + H, Y.ts[0] + Y.ts[1] + H * .04, Y.ts[0] + Y.ts[1] + H * .36);
          for (const c of che) { const k = em(doan(q, c.tre, c.tre + .5)); c.e.style.transform = `translate(${c.x * k}px,${c.y * k}px) rotate(${c.g * k}deg) scale(${1 + k * .25})`; c.e.style.opacity = 1 - doan(k, .55, 1); }
        }
      }
      if (gan(Y.san, y, H)) { const q = TINH ? 1 : doan(y + H, Y.san[0] + H * .05, Y.san[0] + Math.min(Y.san[1], H * .75) * .9 + H * .1); for (const t of tamSan) { const k = 1 - em(doan(q, t.tre * .6, t.tre * .6 + .4)); t.e.style.transform = `translate(0px,${-k * 130}px) rotate(${t.nghieng * k}deg) scale(${1 + k * .35})`; t.e.style.opacity = 1 - k; } }
      cu = y;
    }
  }

  /* ---------- Khung ảnh của bạn ---------- */
  const trong = $('.trong'), anhBan = $('#anh-ban'), phong = $('#phong'), hop = $('.hop'), mau = $$('.trong img:not(#anh-ban)'); let A = null, thu = 0;
  setInterval(() => { if (A || TINH || document.hidden) return; mau[thu].classList.remove('hien'); thu = (thu + 1) % mau.length; mau[thu].classList.add('hien'); }, 2600);
  const datAnh = () => {
    const W = trong.clientWidth, H = trong.clientHeight, s = Math.max(W / A.w, H / A.h) * A.z; A.s = s;
    A.x = kep(A.x, W - A.w * s, 0); A.y = kep(A.y, H - A.h * s, 0); anhBan.style.transform = `translate(${A.x}px,${A.y}px) scale(${s})`;
  };
  $('#chon-anh').addEventListener('change', (e) => {
    const f = e.target.files[0]; if (!f) return; const u = URL.createObjectURL(f);
    anhBan.onload = () => {
      A = { w: anhBan.naturalWidth, h: anhBan.naturalHeight, x: 0, y: 0, z: 1 }; anhBan.hidden = false; anhBan.style.width = A.w + 'px'; anhBan.style.height = A.h + 'px'; phong.value = 1; datAnh();
      A.x = (trong.clientWidth - A.w * A.s) / 2; A.y = (trong.clientHeight - A.h * A.s) * .3; datAnh();
      $('#luu-anh').hidden = false; $('.thu-phong').hidden = false; $('.buong .nut.den span').textContent = 'Đổi ảnh khác'; mau.forEach((m) => m.classList.remove('hien'));
    };
    anhBan.onerror = () => bao('Máy này chưa mở được ảnh đó, bạn thử ảnh khác nhé'); anhBan.src = u;
  });
  phong.addEventListener('input', () => { if (!A) return; const W = trong.clientWidth / 2, H = trong.clientHeight / 2, c = A.s, z = +phong.value, k = z / A.z; A.z = z; A.x = W - (W - A.x) * k; A.y = H - (H - A.y) * k; datAnh(); });
  anhBan.addEventListener('pointerdown', (e) => { anhBan.setPointerCapture(e.pointerId); A.keo = [e.clientX - A.x, e.clientY - A.y]; });
  anhBan.addEventListener('pointermove', (e) => { if (!A?.keo) return; A.x = e.clientX - A.keo[0]; A.y = e.clientY - A.keo[1]; datAnh(); });
  for (const t of ['pointerup', 'pointercancel']) anhBan.addEventListener(t, () => { if (A) A.keo = null; });
  $('#luu-anh').addEventListener('click', () => {
    const c = document.createElement('canvas'), g = c.getContext('2d'), W = c.width = 1400, H = c.height = 1001, k = W / $('.may-anh').clientWidth, ox = trong.offsetLeft * k, oy = trong.offsetTop * k;
    g.fillStyle = '#ffce1f'; g.fillRect(0, 0, W, H); g.save(); g.beginPath(); g.rect(ox, oy, trong.clientWidth * k, trong.clientHeight * k); g.clip();
    g.drawImage(anhBan, ox + A.x * k, oy + A.y * k, A.w * A.s * k, A.h * A.s * k); g.restore(); g.drawImage($('.may-anh .khung'), 0, 0, W, H);
    try {
      c.toBlob((b) => {
        const u = URL.createObjectURL(b), f = new File([b], 'mai-chua-yeu-thuong.jpg', { type: 'image/jpeg' }); $('img', hop).src = u; $('a', hop).href = u;
        const n = $('[data-chia]', hop); n.hidden = !navigator.canShare?.({ files: [f] }); n.onclick = () => navigator.share({ files: [f] }).catch(() => {}); hop.showModal();
      }, 'image/jpeg', .92);
    } catch { bao('Trình duyệt này chưa cho lưu, bạn chụp màn hình giúp nhé'); }
  });
  $('[data-dong]').addEventListener('click', () => hop.close());

  /* ---------- Khởi động ---------- */
  const cuon = !TINH && window.Lenis ? new Lenis({ lerp: .11, anchors: true }) : null; window.cuon = cuon;
  treo(); trai(); doDac(); mo.classList.add('xong'); vaoLuc = performance.now() + 120;
  const hienCanh = () => canh.classList.add('ro'); if (lop.complete) hienCanh(); else lop.addEventListener('load', hienCanh);
  let W0 = innerWidth, cho2;
  addEventListener('resize', () => { clearTimeout(cho2); cho2 = setTimeout(() => { if (innerWidth !== W0) { W0 = innerWidth; treo(); trai(); } doDac(); if (A) datAnh(); }, 120); });
  new ResizeObserver(() => { clearTimeout(cho2); cho2 = setTimeout(doDac, 120); }).observe(document.body);
  document.fonts?.ready.then(doDac);
  const vong = (t) => { cuon?.raf(t); ve(t); requestAnimationFrame(vong); }; requestAnimationFrame(vong);
})();
