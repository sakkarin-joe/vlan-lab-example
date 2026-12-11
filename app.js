/* =====================================================================
 * app.js — ตัวจัดการสถานะกลาง (localStorage), Router ระหว่างโมดูล,
 * หน้าแรก (Dashboard) และหน้าบทเรียน (Lesson Viewer)
 * ===================================================================== */
(function (global) {
  'use strict';
  const UI = global.UI;
  const STORAGE_KEY = 'vlan_lab_m4_v1';
  const AVATAR_COLORS = ['#38bdf8', '#f472b6', '#34d399'];

  function defaultState() {
    return {
      team: { room: 'ม.4/1', teacher: '', school: 'รายวิชาเครือข่ายคอมพิวเตอร์ ระดับชั้น ม.4', members: [] },
      lessonsRead: [],
      game: {},
      quiz: { score: 0, total: 0, bestPct: 0 }
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultState(), parsed, {
        team: Object.assign(defaultState().team, parsed.team || {})
      });
    } catch (e) {
      return defaultState();
    }
  }

  const App = {
    state: loadState(),
    currentView: 'home',
    currentLessonId: (global.LESSONS && global.LESSONS[0] && global.LESSONS[0].id) || 'l1',

    save() {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state)); } catch (e) {}
      this.renderTeamChip();
    },

    saveTeam(team) {
      this.state.team = team;
      this.save();
    },

    markLessonRead(id) {
      if (!this.state.lessonsRead.includes(id)) {
        this.state.lessonsRead.push(id);
        this.save();
      }
    },

    saveMission(mid, rec) {
      const prev = this.state.game[mid];
      if (!prev || rec.score >= (prev.score || 0)) {
        this.state.game[mid] = rec;
      } else {
        this.state.game[mid].done = true;
      }
      this.save();
    },

    saveQuiz(res) {
      this.state.quiz = {
        score: res.score,
        total: res.total,
        bestPct: Math.max((this.state.quiz && this.state.quiz.bestPct) || 0, res.pct),
        date: res.date
      };
      this.save();
    },

    renderTeamChip() {
      const chip = document.getElementById('nav-team');
      if (!chip) return;
      const ms = this.state.team.members || [];
      if (!ms.length) {
        chip.innerHTML = `<div class="avatars"><div class="avatar" style="background:#38bdf8">+</div></div><span class="names">ระบุชื่อกลุ่ม (0/3 คน)</span>`;
      } else {
        const cleanFirst = n => String(n || '?').replace(/^(นาย|นางสาว|นาง|เด็กชาย|เด็กหญิง|ด\.ช\.|ด\.ญ\.)\s*/, '').trim() || '?';
        const avs = ms.map((m, i) => `<div class="avatar" style="background:${AVATAR_COLORS[i]}">${UI.esc(cleanFirst(m.name)[0])}</div>`).join('');
        const label = ms.map(m => cleanFirst(m.name).split(' ')[0]).join(', ');
        chip.innerHTML = `<div class="avatars">${avs}</div><span class="names">${UI.esc(label)} (${UI.esc(this.state.team.room || 'ม.4')})</span>`;
      }
    },

    go(view, param) {
      if (this.currentView === 'game' && view !== 'game' && global.Game) {
        global.Game.stopRuntime();
      }
      this.currentView = view;
      document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + view));
      document.querySelectorAll('.nav-link').forEach(a => a.classList.toggle('active', a.dataset.view === view));
      const navLinks = document.getElementById('nav-links');
      if (navLinks) navLinks.classList.remove('open');
      window.scrollTo({ top: 0, behavior: 'instant' });

      if (view === 'home') this.renderHome();
      else if (view === 'lessons') this.renderLessons(param || this.currentLessonId);
      else if (view === 'cli' && global.CLILab) global.CLILab.init();
      else if (view === 'game' && global.Game) {
        if (param) global.Game.startMission(param);
        else global.Game.renderSelect();
      }
      else if (view === 'quiz' && global.Quiz) global.Quiz.init();
      else if (view === 'report' && global.Report) global.Report.render();
    },

    /* ---------------- Home Dashboard ---------------- */
    renderHome() {
      const root = document.getElementById('home-root');
      if (!root) return;
      const sum = global.Report ? global.Report.calcSummary(this.state) : { lessonsDone: 0, lessonsTotal: 8, lessonsPct: 0, gameDone: 0, stars: 0, quizPct: 0, overall: 0 };
      const teamCount = (this.state.team.members || []).length;

      root.innerHTML = `<div class="container">
        <section class="hero">
          <div>
            <span class="eyebrow">CISCO PACKET TRACER 9.0 · ระดับชั้น ม.4</span>
            <h1>เรียนรู้และลงมือสร้าง <span class="grad-text">ระบบเครือข่าย VLAN</span> อย่างสมจริง</h1>
            <p class="lead">สื่อการเรียนการสอนอินเทอร์แอ็กทีฟสำหรับนักเรียน ม.4 ครบทั้งบทเรียนภาพเคลื่อนไหว ห้องฝึกพิมพ์ Cisco IOS CLI เสมือนจริง เกมภารกิจ 6 ด่าน (ถึง Router-on-a-Stick) และใบสรุปคะแนนส่งครู</p>
            <div class="hero-cta">
              <button class="btn btn-primary btn-lg" data-go="lessons">📖 เริ่มเรียนบทที่ 1</button>
              <button class="btn btn-success btn-lg" data-go="game">🎮 เล่นเกมภารกิจ VLAN</button>
              <button class="btn btn-lg" id="home-team-btn">👥 ${teamCount ? `สมาชิกกลุ่ม (${teamCount}/3 คน)` : 'ลงทะเบียนกลุ่ม (ไม่เกิน 3 คน)'}</button>
            </div>
            <div class="hero-tags">
              <span class="tag">⚡ Switch 2960-24TT</span>
              <span class="tag">🧭 Router 2911 (802.1Q)</span>
              <span class="tag">💻 CLI คำสั่งย่อ / Tab / ?</span>
              <span class="tag">🖨️ พิมพ์ & บันทึกภาพคะแนน</span>
            </div>
          </div>
          <div class="hero-visual">
            <img src="assets/hero.png" alt="VLAN Network Topology Illustration" />
            <div class="hero-badge b1"><span>🟢</span><div><b>802.1Q Trunk</b><div style="font-size:12px;color:var(--muted)">VLAN 10 · VLAN 20 · Active</div></div></div>
            <div class="hero-badge b2"><span>⌨️</span><div><b>S1(config-vlan)#</b><div style="font-size:12px;color:var(--muted)">จำลอง Cisco IOS เสมือนจริง</div></div></div>
          </div>
        </section>

        <section class="stats">
          <div class="glass stat">
            <span class="ico">📚</span>
            <div class="k">บทเรียนที่อ่านแล้ว</div>
            <div class="v">${sum.lessonsDone} / ${sum.lessonsTotal}</div>
            <div class="bar"><i style="width:${sum.lessonsPct}%"></i></div>
          </div>
          <div class="glass stat">
            <span class="ico">🎮</span>
            <div class="k">ภารกิจเกม VLAN</div>
            <div class="v">${sum.gameDone} / 6 ด่าน</div>
            <div class="bar"><i style="width:${Math.round(sum.gameDone / 6 * 100)}%"></i></div>
          </div>
          <div class="glass stat">
            <span class="ico">⭐</span>
            <div class="k">ดาวที่สะสมได้</div>
            <div class="v">${sum.stars} / 18</div>
            <div class="bar"><i style="width:${Math.round(sum.stars / 18 * 100)}%"></i></div>
          </div>
          <div class="glass stat">
            <span class="ico">🏆</span>
            <div class="k">แบบทดสอบ (สูงสุด)</div>
            <div class="v">${sum.quizPct}%</div>
            <div class="bar"><i style="width:${sum.quizPct}%"></i></div>
          </div>
        </section>

        <div class="section-title">
          <div>
            <span class="eyebrow">LEARNING PATH</span>
            <h2>เส้นทางการเรียนรู้ 4 ขั้นตอน</h2>
            <p>เริ่มจากปูพื้นฐาน → ฝึกพิมพ์คำสั่ง CLI → ตะลุยเกมจำลอง → ทำแบบทดสอบและออกใบสรุปคะแนน</p>
          </div>
        </div>
        <div class="path-grid">
          <div class="glass path-card" style="--c:#38bdf8" data-go="lessons">
            <span class="num">STEP 01</span>
            <div class="ico">📖</div>
            <h3>บทเรียน VLAN 8 บท</h3>
            <p>อธิบายเข้าใจง่ายสำหรับ ม.4 พร้อมแผนภาพ 802.1Q เคลื่อนไหว และคู่มือทำแลบใน Packet Tracer 9.0</p>
          </div>
          <div class="glass path-card" style="--c:#34d399" data-go="cli">
            <span class="num">STEP 02</span>
            <div class="ico">⌨️</div>
            <h3>ห้องฝึก CLI เสมือนจริง</h3>
            <p>ฝึกพิมพ์คำสั่ง Cisco IOS บน 2960 & 2911 พร้อมแผงไฟพอร์ต Real-time และคู่มือคำสั่งคลิกใช้งานได้</p>
          </div>
          <div class="glass path-card" style="--c:#fbbf24" data-go="game">
            <span class="num">STEP 03</span>
            <div class="ico">🎮</div>
            <h3>เกมภารกิจ 6 ด่าน</h3>
            <p>ลากสาย ตั้งค่า VLAN, Access, Trunk, แก้ปัญหา และ Router-on-a-Stick พร้อมซอง PDU วิ่งบนสาย</p>
          </div>
          <div class="glass path-card" style="--c:#a78bfa" data-go="quiz">
            <span class="num">STEP 04</span>
            <div class="ico">📝</div>
            <h3>แบบทดสอบ & ใบคะแนน</h3>
            <p>วัดความเข้าใจทั้งปรนัยและเติมคำสั่ง CLI พร้อมออกใบสรุปคะแนนกลุ่ม (1–3 คน) พิมพ์หรือเซฟเป็น PNG</p>
          </div>
        </div>

        <div class="section-title">
          <div>
            <span class="eyebrow">COURSE OBJECTIVES</span>
            <h2>จุดประสงค์การเรียนรู้ (ระดับชั้น ม.4)</h2>
          </div>
        </div>
        <div class="objectives">
          <div class="glass">
            <h3>🎯 ด้านความรู้ (Knowledge)</h3>
            <ol>
              <li>อธิบายแนวคิดของ Broadcast Domain และประโยชน์ของการแบ่ง VLAN ได้</li>
              <li>แยกความแตกต่างระหว่าง Access Port, Trunk Port และมาตรฐาน IEEE 802.1Q ได้</li>
              <li>เข้าใจหลักการสื่อสารข้าม VLAN ด้วยเทคนิค Router-on-a-Stick (Sub-interface)</li>
            </ol>
          </div>
          <div class="glass">
            <h3>🛠️ ด้านทักษะปฏิบัติ (Skills)</h3>
            <ol>
              <li>ใช้คำสั่ง Cisco IOS สร้าง VLAN, กำหนด Access/Trunk Port และตรวจสอบผลด้วยคำสั่ง <code>show</code> ได้</li>
              <li>ออกแบบ ตั้งค่า IP/Gateway และทดสอบการเชื่อมต่อด้วย <code>ping</code> ในสภาพแวดล้อมจำลองแบบ Packet Tracer 9.0 ได้</li>
              <li>วิเคราะห์และแก้ไขจุดบกพร่อง (Troubleshooting) ของเครือข่าย VLAN เบื้องต้นได้</li>
            </ol>
          </div>
        </div>
      </div>`;

      root.querySelectorAll('[data-go]').forEach(el => el.addEventListener('click', () => this.go(el.dataset.go)));
      const tmBtn = document.getElementById('home-team-btn');
      if (tmBtn) tmBtn.addEventListener('click', () => global.Report && global.Report.openTeamModal(() => this.renderHome()));
    },

    /* ---------------- Lesson Viewer ---------------- */
    renderLessons(lessonId) {
      const root = document.getElementById('lessons-root');
      const list = global.LESSONS || [];
      if (!root || !list.length) return;
      const idx = Math.max(0, list.findIndex(l => l.id === lessonId));
      const cur = list[idx];
      this.currentLessonId = cur.id;
      this.markLessonRead(cur.id);

      const readSet = new Set(this.state.lessonsRead);
      const pct = Math.round((readSet.size / list.length) * 100);
      const prev = list[idx - 1];
      const next = list[idx + 1];

      root.innerHTML = `<div class="container">
        <div class="lesson-layout">
          <aside class="glass lesson-nav">
            <h3>📚 สารบัญบทเรียน (8 บท)</h3>
            <div class="lesson-progress">
              อ่านแล้ว <b>${readSet.size}/${list.length}</b> บท (${pct}%)
              <div class="bar"><i style="width:${pct}%"></i></div>
            </div>
            ${list.map((l, i) => `
              <div class="lesson-item ${l.id === cur.id ? 'active' : ''} ${readSet.has(l.id) ? 'read' : ''}" data-lid="${l.id}">
                <div class="li-ico">${l.icon}</div>
                <div style="min-width:0">
                  <div class="li-t">บทที่ ${i + 1}: ${UI.esc(l.title)}</div>
                  <div class="li-s">⏱️ ~${l.minutes} นาที</div>
                </div>
                <div class="li-check">${readSet.has(l.id) ? '✓' : ''}</div>
              </div>`).join('')}
          </aside>
          <article class="glass lesson-content">
            <div class="lesson-head">
              <div class="chap">บทที่ ${idx + 1} จาก ${list.length} · VLAN เบื้องต้น (ม.4)</div>
              <h1>${cur.icon} ${UI.esc(cur.title)}</h1>
              <div class="meta">
                <span>📌 ${UI.esc(cur.subtitle)}</span>
                <span>⏱️ เวลาเรียนโดยประมาณ ${cur.minutes} นาที</span>
              </div>
            </div>
            <div class="lesson-body" id="lesson-body">${cur.html}</div>
            <div class="lesson-foot">
              <div>${prev ? `<button class="btn" id="l-prev">← บทที่ ${idx}: ${UI.esc(prev.title)}</button>` : ''}</div>
              <div style="display:flex;gap:10px;flex-wrap:wrap">
                <button class="btn btn-warn" id="l-try-cli">⌨️ ลองฝึกพิมพ์ใน CLI Lab</button>
                ${next
                  ? `<button class="btn btn-primary" id="l-next">บทถัดไป (บทที่ ${idx + 2}) →</button>`
                  : `<button class="btn btn-success" id="l-to-game">🎮 ลุยเกมภารกิจ VLAN →</button>`}
              </div>
            </div>
          </article>
        </div>
      </div>`;

      // Attach copy buttons to every code-block
      root.querySelectorAll('.code-block').forEach(blk => {
        const btn = document.createElement('button');
        btn.className = 'copy-btn';
        btn.textContent = 'คัดลอกคำสั่ง';
        btn.addEventListener('click', () => {
          const cmds = [...blk.querySelectorAll('.cmd')].map(el => el.textContent.trim()).filter(Boolean);
          const text = cmds.length ? cmds.join('\n') : blk.querySelector('pre').textContent.trim();
          if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => UI.toast('คัดลอกคำสั่งเรียบร้อยแล้ว', 'ok'));
          else UI.toast('คัดลอกคำสั่งพร้อมใช้งาน');
        });
        blk.appendChild(btn);
      });

      root.querySelectorAll('.lesson-item').forEach(el => el.addEventListener('click', () => {
        this.renderLessons(el.dataset.lid);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }));
      const pBtn = document.getElementById('l-prev');
      if (pBtn) pBtn.addEventListener('click', () => { this.renderLessons(prev.id); window.scrollTo({ top: 0, behavior: 'smooth' }); });
      const nBtn = document.getElementById('l-next');
      if (nBtn) nBtn.addEventListener('click', () => { this.renderLessons(next.id); window.scrollTo({ top: 0, behavior: 'smooth' }); });
      const gBtn = document.getElementById('l-to-game');
      if (gBtn) gBtn.addEventListener('click', () => this.go('game'));
      const cBtn = document.getElementById('l-try-cli');
      if (cBtn) cBtn.addEventListener('click', () => this.go('cli'));
    },

    init() {
      this.renderTeamChip();
      document.querySelectorAll('.nav-link').forEach(a => a.addEventListener('click', e => {
        e.preventDefault();
        this.go(a.dataset.view);
      }));
      document.getElementById('nav-brand').addEventListener('click', e => {
        e.preventDefault();
        this.go('home');
      });
      document.getElementById('nav-team').addEventListener('click', () => {
        global.Report && global.Report.openTeamModal(() => {
          if (this.currentView === 'home') this.renderHome();
        });
      });
      document.getElementById('nav-toggle').addEventListener('click', () => {
        document.getElementById('nav-links').classList.toggle('open');
      });
      this.go('home');
    }
  };

  global.App = App;
  document.addEventListener('DOMContentLoaded', () => App.init());
})(window);
