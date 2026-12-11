/* =====================================================================
 * quiz.js — ระบบแบบทดสอบวัดความเข้าใจเรื่อง VLAN (ปรนัย + เติมคำสั่ง CLI)
 * สุ่มคำถามจาก window.QUIZ_BANK, เฉลยพร้อมคำอธิบายทันที, สรุปผลคะแนน
 * ===================================================================== */
(function (global) {
  'use strict';
  const UI = global.UI;
  const LABELS = ['ก', 'ข', 'ค', 'ง'];

  let session = null;

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function normCmd(s) {
    return String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
  }

  function renderStart() {
    const root = document.getElementById('quiz-root');
    if (!root) return;
    const bank = global.QUIZ_BANK || [];
    const prev = global.App ? global.App.state.quiz : null;

    root.innerHTML = `<div class="container"><div class="quiz-wrap">
      <div class="glass quiz-card" style="text-align:center">
        <div style="font-size:56px;margin-bottom:8px">📝</div>
        <span class="eyebrow">VLAN KNOWLEDGE ASSESSMENT</span>
        <h1 style="margin:6px 0 10px">แบบทดสอบเรื่อง การสร้างระบบเครือข่าย VLAN</h1>
        <p class="muted" style="max-width:560px;margin:0 auto 24px">รวมคำถามปรนัย (4 ตัวเลือก) และโจทย์เติมคำสั่ง Cisco IOS CLI สุ่มลำดับข้อทุกครั้ง มีเฉลยและคำอธิบายละเอียดหลังตอบทุกข้อ</p>
        ${prev && prev.total ? `<div class="callout tip" style="text-align:left;max-width:480px;margin:0 auto 24px">
          <b>📊 ผลคะแนนล่าสุดของคุณ:</b> ได้ <b>${prev.score}/${prev.total}</b> คะแนน (${Math.round(prev.score / prev.total * 100)}%) · คะแนนสูงสุด: <b>${prev.bestPct}%</b>
        </div>` : ''}
        <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
          <button class="btn btn-primary btn-lg" data-n="15">เริ่มทำแบบทดสอบ 15 ข้อ (แนะนำ)</button>
          <button class="btn btn-lg" data-n="20">แบบทดสอบ 20 ข้อ</button>
          <button class="btn btn-lg" data-n="${bank.length}">ทำครบทุกข้อ (${bank.length} ข้อ)</button>
        </div>
      </div>
    </div></div>`;

    root.querySelectorAll('[data-n]').forEach(b => b.addEventListener('click', () => start(+b.dataset.n)));
  }

  function start(count) {
    const bank = global.QUIZ_BANK || [];
    const mc = shuffle(bank.filter(q => q.type === 'mc'));
    const cmd = shuffle(bank.filter(q => q.type === 'cmd'));
    // Balanced mix: ~25% CLI command questions
    const cmdWant = Math.min(cmd.length, Math.max(3, Math.round(count * 0.25)));
    const mcWant = Math.min(mc.length, count - cmdWant);
    const items = shuffle(mc.slice(0, mcWant).concat(cmd.slice(0, cmdWant)));

    session = { items, idx: 0, answers: [], answered: false };
    renderQuestion();
  }

  function renderQuestion() {
    const root = document.getElementById('quiz-root');
    if (!root || !session) return;
    const q = session.items[session.idx];
    const total = session.items.length;
    const pct = Math.round(((session.idx + (session.answered ? 1 : 0)) / total) * 100);
    const scoreSoFar = session.answers.filter(a => a.ok).length;

    // Separate optional CLI snippet after blank line if present
    let qHtml = UI.esc(q.q);
    if (q.q.includes('\n\n')) {
      const idx = q.q.indexOf('\n\n');
      const head = q.q.slice(0, idx);
      const rest = q.q.slice(idx + 2);
      if (/VLAN|Port|Interface|Switch|Router|FastEthernet|Gig/i.test(rest)) {
        qHtml = `${UI.esc(head)}<span class="pre">${UI.esc(rest)}</span>`;
      }
    }

    let bodyHtml = '';
    if (q.type === 'mc') {
      bodyHtml = q.choices.map((c, i) => `
        <button class="choice" data-i="${i}">
          <span class="cl">${LABELS[i]}</span>
          <span>${UI.esc(c)}</span>
        </button>`).join('');
    } else {
      bodyHtml = `
        <p class="muted" style="font-size:14px;margin:0 0 10px">พิมพ์คำสั่ง Cisco IOS ให้ถูกต้อง (รองรับคำสั่งย่อมาตรฐาน เช่น <code>sw mode access</code>, <code>sh vl br</code>):</p>
        <div class="cmd-q" id="q-cmd-box">
          <span class="cp">${UI.esc(q.prompt)}</span>
          <input type="text" id="q-cmd-in" autocomplete="off" spellcheck="false" placeholder="พิมพ์คำสั่งที่นี่แล้วกด Enter..." />
        </div>
        <div style="margin-top:12px"><button class="btn btn-primary" id="q-cmd-submit">ตรวจคำตอบ</button></div>`;
    }

    root.innerHTML = `<div class="container"><div class="quiz-wrap">
      <div class="glass quiz-card">
        <div class="quiz-top">
          <span>ข้อที่ <b>${session.idx + 1}</b> / ${total} · ${q.type === 'mc' ? 'ปรนัย 4 ตัวเลือก' : '⌨️ เติมคำสั่ง CLI'}</span>
          <span>คะแนนสะสม: <b style="color:#34d399">${scoreSoFar}</b></span>
        </div>
        <div class="quiz-progress"><i style="width:${pct}%"></i></div>
        <div class="quiz-q">${qHtml}</div>
        <div id="q-body">${bodyHtml}</div>
        <div id="q-explain"></div>
        <div class="quiz-actions" id="q-actions" style="display:none">
          <button class="btn btn-primary" id="q-next">${session.idx + 1 < total ? 'ข้อถัดไป →' : 'ดูผลคะแนนสรุป 🏆'}</button>
        </div>
      </div>
    </div></div>`;

    if (q.type === 'mc') {
      root.querySelectorAll('.choice').forEach(btn => btn.addEventListener('click', () => submitMC(+btn.dataset.i)));
    } else {
      const inp = document.getElementById('q-cmd-in');
      const sub = document.getElementById('q-cmd-submit');
      setTimeout(() => inp && inp.focus(), 30);
      sub.addEventListener('click', () => submitCmd(inp.value));
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') submitCmd(inp.value); });
    }
    document.getElementById('q-next').addEventListener('click', () => {
      session.idx++;
      session.answered = false;
      if (session.idx < total) renderQuestion();
      else renderResult();
    });
  }

  function submitMC(choiceIdx) {
    if (session.answered) return;
    session.answered = true;
    const q = session.items[session.idx];
    const ok = choiceIdx === q.answer;
    session.answers.push({ q, user: q.choices[choiceIdx], correct: q.choices[q.answer], ok });

    document.querySelectorAll('#q-body .choice').forEach(btn => {
      const i = +btn.dataset.i;
      btn.disabled = true;
      if (i === q.answer) btn.classList.add('correct');
      else if (i === choiceIdx && !ok) btn.classList.add('wrong');
    });
    showExplain(ok, q.explain);
  }

  function submitCmd(raw) {
    if (session.answered) return;
    const val = normCmd(raw);
    if (!val) { UI.toast('กรุณาพิมพ์คำสั่งก่อนกดตรวจคำตอบครับ', 'err'); return; }
    session.answered = true;
    const q = session.items[session.idx];
    const ok = q.answers.map(normCmd).includes(val);
    session.answers.push({ q, user: raw.trim(), correct: q.answers[0], ok });

    const box = document.getElementById('q-cmd-box');
    const inp = document.getElementById('q-cmd-in');
    const btn = document.getElementById('q-cmd-submit');
    box.classList.add(ok ? 'correct' : 'wrong');
    inp.disabled = true;
    btn.disabled = true;
    showExplain(ok, (ok ? '' : `คำตอบที่ถูกต้องคือ: <code>${UI.esc(q.answers[0])}</code><br>`) + q.explain);
  }

  function showExplain(ok, html) {
    const ex = document.getElementById('q-explain');
    ex.innerHTML = `<div class="explain ${ok ? 'ok' : 'bad'}"><b>${ok ? '✅ ถูกต้อง!' : '❌ ยังไม่ถูกครับ'}</b> — ${html}</div>`;
    document.getElementById('q-actions').style.display = 'flex';
  }

  function renderResult() {
    const root = document.getElementById('quiz-root');
    const total = session.items.length;
    const score = session.answers.filter(a => a.ok).length;
    const pct = Math.round((score / total) * 100);
    if (global.App) global.App.saveQuiz({ score, total, pct, date: new Date().toISOString() });
    if (pct >= 80) UI.confetti(70);

    const r = 74, circ = 2 * Math.PI * r;
    const dash = circ - (circ * pct / 100);
    const grade = pct >= 80 ? 'ดีเยี่ยม (ผ่านเกณฑ์)' : pct >= 60 ? 'ดี (ผ่านเกณฑ์)' : 'ควรทบทวนบทเรียนเพิ่มเติม';
    const ringCol = pct >= 80 ? '#34d399' : pct >= 60 ? '#38bdf8' : '#fbbf24';

    root.innerHTML = `<div class="container"><div class="quiz-wrap">
      <div class="glass quiz-card" style="text-align:center">
        <span class="eyebrow">QUIZ SUMMARY</span>
        <h1 style="margin:4px 0 12px">สรุปผลแบบทดสอบ</h1>
        <div class="result-ring">
          <svg width="180" height="180" viewBox="0 0 180 180">
            <circle cx="90" cy="90" r="${r}" fill="none" stroke="rgba(148,163,184,.18)" stroke-width="14"/>
            <circle cx="90" cy="90" r="${r}" fill="none" stroke="${ringCol}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${circ}" stroke-dashoffset="${dash}"/>
          </svg>
          <div class="rv"><div><b style="color:${ringCol}">${pct}%</b><span class="muted">${score} / ${total} ข้อ</span></div></div>
        </div>
        <h3 style="color:${ringCol}">${grade}</h3>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:20px 0 28px">
          <button class="btn btn-primary" id="q-retry">ทำแบบทดสอบอีกครั้ง</button>
          <button class="btn btn-success" id="q-report">📄 ไปหน้าสรุปคะแนนส่งครู</button>
          <button class="btn" id="q-review-btn">ทบทวนคำตอบทั้งหมด</button>
        </div>
        <div id="q-review" style="text-align:left;display:none">
          <h3>เฉลยและคำอธิบายทุกข้อ</h3>
          ${session.answers.map((a, i) => `
            <div class="review-item ${a.ok ? 'ok' : 'bad'}">
              <div><b>ข้อ ${i + 1}:</b> ${UI.esc(a.q.q.split('\n\n')[0])}</div>
              <div style="font-size:13.5px;margin-top:4px">
                คำตอบของคุณ: <b style="color:${a.ok ? '#34d399' : '#f87171'}">${UI.esc(a.user)}</b>
                ${a.ok ? '' : ` · เฉลย: <b style="color:#34d399">${UI.esc(a.correct)}</b>`}
              </div>
              <div class="muted" style="font-size:13px;margin-top:4px">${UI.esc(a.q.explain)}</div>
            </div>`).join('')}
        </div>
      </div>
    </div></div>`;

    document.getElementById('q-retry').addEventListener('click', renderStart);
    document.getElementById('q-report').addEventListener('click', () => global.App && global.App.go('report'));
    document.getElementById('q-review-btn').addEventListener('click', () => {
      const rv = document.getElementById('q-review');
      rv.style.display = rv.style.display === 'none' ? 'block' : 'none';
    });
  }

  global.Quiz = { init: renderStart };
})(window);
