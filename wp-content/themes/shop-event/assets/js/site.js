(() => {
  // ボタンが押された数を記録する。イベントの地図と電話は、広告の成果としても送る（個人情報は送らない）
  window.dataLayer = window.dataLayer || [];
  const goal = { event_map: 'FindLocation', event_tel: 'Contact' };
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-track]'); if (!t) return;
    dataLayer.push({ event: 'cta_click', cta: t.dataset.track });
    if (goal[t.dataset.track] && window.fbq) fbq('track', goal[t.dataset.track]);
  });
  // 今日の営業：今の時刻に合わせる（日本時間）
  const bar = document.querySelector('.bar24'), now = document.querySelector('[data-now]');
  if (bar && now && now.dataset.now !== 'closed') {
    const tick = () => {
      const [h, m] = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tokyo', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format().split(':').map(Number), t = h * 60 + m;
      const { open, close, from, to } = bar.dataset, on = t >= +open && t < +close, hm = x => `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`;
      now.textContent = on ? (close - t <= 60 ? `まもなく閉店（${hm(+close)}まで）` : 'ただいま営業中') : t < +open ? `今日は${hm(+open)}に開きます` : '今日の営業は終わりました';
      now.classList.toggle('is-on', on); bar.classList.toggle('is-on', on);
      bar.style.setProperty('--p', Math.min(100, Math.max(0, (t - from) / (to - from) * 100)) + '%');
    };
    tick(); setInterval(tick, 30000);
  }
  // 用件を選ぶ
  const need = document.querySelector('.need');
  if (need) {
    const tabs = [...need.querySelectorAll('.need__tab')], panels = [...need.querySelectorAll('.need__panel')];
    need.classList.add('is-js');
    const pick = (n, focus) => { tabs.forEach((t, i) => { t.setAttribute('aria-selected', i === n); t.tabIndex = i === n ? 0 : -1; panels[i].hidden = i !== n; }); if (focus) tabs[n].focus(); };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => { pick(i); dataLayer.push({ event: 'need_pick', need: t.textContent.trim() }); });
      t.addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); pick((i + d + tabs.length) % tabs.length, true); } });
    });
    pick(0);
  }
})();
