// Christmas invite builder
// Fills <div id="christmas-invite"></div> with the campus and service picker,
// the text invite button, the invite image maker and the bottom "Build your invite" bar.
// Settings (times, campuses, links, photos) live in settings.js.

(function () {
  const S = window.CHRISTMAS_INVITE;
  const root = document.getElementById('christmas-invite');
  if (!S || !root) return;

  // Images load from the img folder next to this file
  const BASE = new URL('.', document.currentScript.src).href;
  const img = (name, ext) => BASE + 'img/' + name + '.' + (ext || 'jpg');

  let campus = null;   // one of S.campuses
  let service = null;  // { day: '24', time: '3 PM' }
  let photo = S.photos[0];

  // ---------- Markup ----------

  const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="m6 13 6 6 6-6"/></svg>';

  root.innerHTML = `
    <section class="ci-section">
      <h2>Bring someone with you</h2>
      <p class="ci-lead">Most people come because a friend asked. Pick where and when, and we wrote the words for you</p>

      <div class="ci-step ci-next" id="ci-campus-step">
        <h3>Which campus? <span class="ci-cue">${arrow}</span></h3>
        <div class="ci-grid" id="ci-campuses"></div>
      </div>

      <div class="ci-step" id="ci-time-step" hidden>
        <h3>Which service? <span class="ci-cue">${arrow}</span></h3>
        <div id="ci-times"></div>
      </div>

      <div id="ci-ready">
        <div class="ci-summary" id="ci-summary" hidden></div>
        <p class="ci-hint" id="ci-hint">Pick a campus and a service first</p>
        <a class="ci-btn" id="ci-sms" href="#" aria-disabled="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z"/></svg>
          Text an invite
        </a>
        <a class="ci-btn ci-alt" id="ci-to-image" href="#ci-image" aria-disabled="true">Make an invite image</a>
        <p class="ci-copy">Or <button type="button" id="ci-copy">copy the link</button> and send it your way</p>
      </div>
    </section>

    <section class="ci-section" id="ci-image">
      <h2>Your invite image</h2>
      <p class="ci-lead">Pick a photo and send it in a text or post it to your story</p>
      <canvas id="ci-card" width="1080" height="1350" aria-label="Invite image preview"></canvas>
      <div class="ci-photos" id="ci-photos"></div>
      <button type="button" class="ci-btn" id="ci-share">Share image</button>
      <button type="button" class="ci-btn ci-alt" id="ci-save">Save to photos</button>
    </section>

    <div class="ci-dock" id="ci-dock">
      <a class="ci-btn" id="ci-dock-btn" href="#christmas-invite"><span id="ci-dock-label">Build your invite</span>${arrow}</a>
    </div>
    <div class="ci-toast" id="ci-toast" role="status"></div>
  `;

  const $ = (id) => document.getElementById(id);

  // ---------- Words ----------

  const when = () => S.days[service.day] + ' at ' + service.time;
  const directions = (c) => S.directionsUrl + '?campus=' + c.id;

  function inviteText() {
    return "Hey! I'm going to the Christmas candlelight service at Celebration " + campus.name +
      ' on ' + when() + " and I'd love for you to come with me. Want to go together?\n\n" +
      campus.address + '\n\n' +
      S.christmasUrl;
  }

  // ---------- Campus and service picker ----------

  function choice(label, onPick) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ci-choice';
    b.textContent = label;
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => {
      b.parentNode.closest('.ci-step').querySelectorAll('.ci-choice')
        .forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      onPick();
    });
    return b;
  }

  S.campuses.forEach((c) => {
    $('ci-campuses').appendChild(choice(c.name, () => {
      campus = c;
      service = null;
      showTimes();
      update();
      $('ci-time-step').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }));
  });

  function showTimes() {
    const box = $('ci-times');
    box.innerHTML = '';
    Object.keys(campus.services).forEach((day) => {
      const label = document.createElement('p');
      label.className = 'ci-day';
      label.textContent = S.days[day];
      const row = document.createElement('div');
      row.className = 'ci-grid ci-times';
      campus.services[day].forEach((time) => {
        row.appendChild(choice(time, () => {
          service = { day, time };
          update();
          $('ci-ready').scrollIntoView({ behavior: 'smooth', block: 'center' });
        }));
      });
      box.append(label, row);
    });
    const step = $('ci-time-step');
    step.hidden = false;
    replay(step, 'ci-fade');
  }

  // Restart a CSS animation
  function replay(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  function update() {
    const ready = !!(campus && service);

    // The bouncing arrow sits on whichever step comes next
    $('ci-campus-step').classList.toggle('ci-next', !campus);
    $('ci-time-step').classList.toggle('ci-next', !!campus && !service);

    $('ci-sms').setAttribute('aria-disabled', String(!ready));
    $('ci-to-image').setAttribute('aria-disabled', String(!ready));
    $('ci-sms').classList.toggle('ci-pulse', ready);
    $('ci-hint').hidden = ready;
    $('ci-hint').textContent = campus ? 'Now pick a service time' : 'Pick a campus and a service first';
    $('ci-summary').hidden = !ready;

    if (ready) {
      $('ci-summary').innerHTML =
        '<p>Inviting someone to</p><strong>' + when() + '</strong>' +
        '<p>Celebration ' + campus.name + '<br>' + campus.address + '</p>' +
        '<a href="' + directions(campus) + '" target="_blank" rel="noopener">Directions</a>';
      replay($('ci-summary'), 'ci-fade');
      $('ci-sms').href = 'sms:?&body=' + encodeURIComponent(inviteText());
    }
    updateDock();
    draw();
  }

  $('ci-sms').addEventListener('click', function () { this.classList.remove('ci-pulse'); });

  $('ci-copy').addEventListener('click', () => {
    navigator.clipboard.writeText(S.christmasUrl).then(() => toast('Link copied'), () => toast(S.christmasUrl));
  });

  let toastTimer;
  function toast(msg) {
    const t = $('ci-toast');
    t.textContent = msg;
    t.classList.add('ci-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('ci-show'), 1800);
  }

  // ---------- Bottom bar ----------
  // Shows once people scroll, hides while the picker or buttons are on screen

  const onScreen = {};
  function updateDock() {
    const ready = !!(campus && service);
    $('ci-dock-label').textContent = ready ? 'Send your invite' : campus ? 'Finish your invite' : 'Build your invite';
    $('ci-dock-btn').setAttribute('href', ready ? '#ci-ready' : '#christmas-invite');
    const busy = Object.values(onScreen).some(Boolean);
    $('ci-dock').classList.toggle('ci-show', window.scrollY > 160 && !busy);
  }
  const watcher = new IntersectionObserver((entries) => {
    entries.forEach((e) => { onScreen[e.target.id] = e.isIntersecting; });
    updateDock();
  }, { rootMargin: '0px 0px -18% 0px' });
  ['ci-campuses', 'ci-times', 'ci-ready', 'ci-image'].forEach((id) => watcher.observe($(id)));
  window.addEventListener('scroll', updateDock, { passive: true });

  // ---------- Invite image ----------

  const canvas = $('ci-card');
  const ctx = canvas.getContext('2d');
  const loaded = {};
  function load(src) {
    if (!loaded[src]) loaded[src] = new Promise((res) => {
      const i = new Image();
      i.onload = () => res(i);
      i.src = src;
    });
    return loaded[src];
  }

  // Draw an image filling a box, cropping the edges like background-size: cover
  function cover(image, x, y, w, h) {
    const r = Math.max(w / image.width, h / image.height);
    const sw = w / r, sh = h / r;
    ctx.drawImage(image, (image.width - sw) / 2, (image.height - sh) / 2, sw, sh, x, y, w, h);
  }

  // Shrink text until it fits the width
  function fit(text, size, family, maxWidth) {
    do { ctx.font = size + 'px ' + family; size -= 1; } while (ctx.measureText(text).width > maxWidth && size > 16);
  }

  const SERIF = 'Gelica, Georgia, serif';
  const SANS = 'Circular, Helvetica, Arial, sans-serif';

  function draw() {
    const name = photo;
    Promise.all([
      load(img(name)), load(img('c-mark', 'png')),
      document.fonts.load('80px Gelica'), document.fonts.load('30px Circular')
    ]).then(([pic, mark]) => {
      if (name !== photo) return;
      const W = 1080, H = 1350, top = H - 500, x = 72, width = W - x * 2;
      const ready = campus && service;

      ctx.fillStyle = '#27180d'; ctx.fillRect(0, 0, W, H);
      cover(pic, 0, 0, W, top);
      ctx.fillStyle = '#5a310f'; ctx.fillRect(0, top, W, 6);
      ctx.drawImage(mark, W - x - 130, top + 62, 130, 121);

      ctx.fillStyle = '#fae8a4';
      ctx.font = '80px ' + SERIF;
      ctx.fillText('Come to Christmas', x, top + 120);
      ctx.fillText('with me', x, top + 206);

      ctx.font = '40px ' + SANS;
      ctx.fillStyle = '#f8efdc';
      ctx.fillText(ready ? S.days[service.day] : 'Dec 23 and 24', x, top + 288);
      ctx.fillStyle = '#fae8a4';
      ctx.fillText(ready ? service.time + ' Candlelight service' : 'Candlelight services', x, top + 340);

      ctx.fillStyle = '#5a310f'; ctx.fillRect(x, top + 372, width, 2);

      ctx.fillStyle = '#f8efdc';
      fit(ready ? 'Celebration ' + campus.name : 'Celebration Church', 32, SANS, width);
      ctx.fillText(ready ? 'Celebration ' + campus.name : 'Celebration Church', x, top + 420);
      const where = ready ? campus.address : S.campuses.map((c) => c.name).join(', ');
      ctx.fillStyle = '#c9b48f';
      fit(where, 28, SANS, width);
      ctx.fillText(where, x, top + 462);
    });
  }

  S.photos.forEach((name) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ci-photo';
    b.setAttribute('aria-label', 'Use this photo');
    b.setAttribute('aria-pressed', String(name === photo));
    b.innerHTML = '<img src="' + img(name) + '" alt="" loading="lazy">';
    b.addEventListener('click', () => {
      photo = name;
      $('ci-photos').querySelectorAll('.ci-photo').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      draw();
    });
    $('ci-photos').appendChild(b);
  });

  // Share and save. On phones the share sheet is also the way to save to Photos.
  const toBlob = () => new Promise((res) => canvas.toBlob(res, 'image/jpeg', 0.9));

  function download() {
    toBlob().then((blob) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'christmas-invite.jpg';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      toast('Image saved');
    });
  }

  function share(withText) {
    toBlob().then((blob) => {
      const file = new File([blob], 'christmas-invite.jpg', { type: 'image/jpeg' });
      const data = { files: [file] };
      if (withText) data.text = campus && service ? inviteText() : S.christmasUrl;
      if (navigator.canShare && navigator.canShare(data)) navigator.share(data).catch(() => {});
      else download();
    });
  }

  $('ci-share').addEventListener('click', () => share(true));
  $('ci-save').addEventListener('click', () => share(false));

  update();
})();
