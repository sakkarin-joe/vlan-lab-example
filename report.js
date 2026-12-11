/* =====================================================================
 * report.js — ระบบลงทะเบียนสมาชิกกลุ่ม (ไม่เกิน 3 คน) + ใบสรุปคะแนน
 * สำหรับครูพิมพ์ (A4 Print / PDF) และบันทึกเป็นภาพ PNG แบบออฟไลน์ 100%
 * ===================================================================== */
(function (global) {
  'use strict';
  const UI = global.UI;

  const AVATAR_COLORS = ['#38bdf8', '#f472b6', '#34d399'];

  function fmtTime(s) {
    if (!s) return '—';
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }

  function calcSummary(state) {
    const missions = (global.Game && global.Game.MISSIONS) || [];
    const gameTotal = missions.reduce((sum, m) => sum + ((state.game[m.id] && state.game[m.id].score) || 0), 0);
    const gameMax = missions.length * 100;
    const gamePct = gameMax ? Math.round((gameTotal / gameMax) * 100) : 0;
    const gameDone = missions.filter(m => state.game[m.id] && state.game[m.id].done).length;
    const stars = missions.reduce((sum, m) => sum + ((state.game[m.id] && state.game[m.id].stars) || 0), 0);

    const lessonsTotal = (global.LESSONS || []).length || 8;
    const lessonsDone = (state.lessonsRead || []).length;
    const lessonsPct = Math.round((lessonsDone / lessonsTotal) * 100);

    const quizPct = (state.quiz && state.quiz.bestPct) || 0;
    // น้ำหนักคะแนนรวม: บทเรียน 10% + เกมภารกิจ 60% + แบบทดสอบ 30%
    const overall = Math.round(lessonsPct * 0.1 + gamePct * 0.6 + quizPct * 0.3);
    const grade = overall >= 80 ? 'ดีเยี่ยม (4)' : overall >= 70 ? 'ดีมาก (3)' : overall >= 60 ? 'ดี (2)' : overall >= 50 ? 'พอใช้ (1)' : 'รอประเมิน';
    return { gameTotal, gameMax, gamePct, gameDone, stars, lessonsDone, lessonsTotal, lessonsPct, quizPct, overall, grade };
  }

  /* ---------------- Team Modal (1-3 Students + Multi-Session Isolation) ---------------- */
  function openTeamModal(onSaved) {
    const state = global.App.state;
    const sid = global.App.sid || '';
    const team = state.team;
    const members = [0, 1, 2].map(i => team.members[i] || { name: '', no: '' });
    const otherSessions = (global.App.listSavedSessions ? global.App.listSavedSessions() : []).filter(s => s.sid !== sid);

    const savedHtml = otherSessions.length ? `
      <div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--border)">
        <div class="lbl">📂 เซสชันกลุ่มอื่นที่บันทึกไว้ในเครื่องนี้ (${otherSessions.length} กลุ่ม) — แยกอิสระไม่ทับกัน</div>
        <div style="display:flex;flex-direction:column;gap:6px;max-height:150px;overflow:auto">
          ${otherSessions.map(s => {
            const names = (s.team && s.team.members && s.team.members.length)
              ? s.team.members.map(x => x.name).join(', ')
              : 'ยังไม่ระบุชื่อกลุ่ม';
            const sum = calcSummary(s);
            return `<div style="display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:10px;background:var(--panel-2);border:1px solid var(--border);font-size:13px">
              <div style="flex:1;min-width:0">
                <div style="font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${UI.esc(names)}</div>
                <div class="muted" style="font-size:12px">ห้อง ${UI.esc((s.team && s.team.room) || 'ม.4')} · ผ่าน ${sum.gameDone}/6 ด่าน · บทเรียน ${sum.lessonsDone}/8 · <code>#${UI.esc(s.sid.slice(-4))}</code></div>
              </div>
              <button class="btn btn-sm" data-load-sid="${UI.esc(s.sid)}">เปิดใช้</button>
              <button class="btn btn-sm btn-danger" data-del-sid="${UI.esc(s.sid)}" title="ลบเซสชันนี้">✕</button>
            </div>`;
          }).join('')}
        </div>
      </div>` : '';

    const m = UI.modal(`
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:6px">
        <h2 style="margin:0">👥 ข้อมูลผู้เรียน / สมาชิกกลุ่ม (ไม่เกิน 3 คน)</h2>
        <span class="badge v30" title="รหัสเซสชันเฉพาะแท็บนี้">🔒 เซสชัน #${UI.esc(sid.slice(-4))}</span>
      </div>
      <p class="muted" style="margin-top:0;font-size:14px">ระบบแยกพื้นที่บันทึกข้อมูลอิสระตามแต่ละแท็บและแต่ละเครื่อง ใช้งานพร้อมกันได้หลายคนโดยไม่ทับข้อมูลกัน</p>
      <div class="form-grid">
        <div>
          <label>ชั้น / ห้องเรียน</label>
          <input class="input text" id="tm-room" placeholder="เช่น ม.4/1" value="${UI.esc(team.room || 'ม.4/1')}">
        </div>
        <div>
          <label>ชื่อครูผู้สอน (ไม่บังคับ)</label>
          <input class="input text" id="tm-teacher" placeholder="เช่น ครูสมชาย ใจดี" value="${UI.esc(team.teacher || '')}">
        </div>
      </div>
      <div style="margin-bottom:14px">
        <label class="lbl">ชื่อโรงเรียน / รายวิชา (ไม่บังคับ)</label>
        <input class="input text" id="tm-school" placeholder="เช่น รายวิชาวิทยาการคำนวณ / เครือข่ายคอมพิวเตอร์ ม.4" value="${UI.esc(team.school || 'รายวิชาเครือข่ายคอมพิวเตอร์ ระดับชั้น ม.4')}">
      </div>
      <div class="lbl">รายชื่อสมาชิกกลุ่ม (ชื่อ-นามสกุล และเลขที่)</div>
      ${members.map((mb, i) => `
        <div class="member-row">
          <div class="mnum" style="background:${AVATAR_COLORS[i]}">${i + 1}</div>
          <input class="input text" data-mname="${i}" placeholder="${i === 0 ? 'ชื่อ-นามสกุล คนที่ 1 (จำเป็น)' : `ชื่อ-นามสกุล คนที่ ${i + 1} (ถ้ามี)`}" value="${UI.esc(mb.name)}">
          <input class="input text" data-mno="${i}" placeholder="เลขที่" value="${UI.esc(mb.no)}">
        </div>`).join('')}
      <div id="tm-err" style="color:#f87171;font-size:13.5px;min-height:20px"></div>
      <div class="modal-actions" style="justify-content:space-between">
        <button class="btn btn-sm" id="tm-new-sess" title="สร้างเซสชันใหม่สำหรับกลุ่มถัดไป โดยไม่ลบข้อมูลกลุ่มเดิม">➕ เริ่มเซสชันกลุ่มใหม่</button>
        <div style="display:flex;gap:10px">
          <button class="btn" id="tm-cancel">ยกเลิก</button>
          <button class="btn btn-primary" id="tm-save">บันทึกข้อมูลกลุ่ม</button>
        </div>
      </div>
      ${savedHtml}`);

    m.el.querySelector('#tm-cancel').addEventListener('click', () => m.close());
    m.el.querySelector('#tm-new-sess').addEventListener('click', () => {
      m.close();
      global.App.startNewSession();
      UI.toast(`เริ่มเซสชันกลุ่มใหม่ #${global.App.sid.slice(-4)} แล้ว (ข้อมูลกลุ่มเดิมยังอยู่ครบ)`, 'ok');
      if (onSaved) onSaved();
    });
    m.el.querySelectorAll('[data-load-sid]').forEach(btn => btn.addEventListener('click', () => {
      const ok = global.App.switchSession(btn.dataset.loadSid);
      m.close();
      if (ok) {
        UI.toast(`สลับไปยังเซสชัน #${btn.dataset.loadSid.slice(-4)} เรียบร้อย`, 'ok');
        if (onSaved) onSaved();
      }
    }));
    m.el.querySelectorAll('[data-del-sid]').forEach(btn => btn.addEventListener('click', () => {
      global.App.deleteSession(btn.dataset.delSid);
      m.close();
      UI.toast('ลบเซสชันที่เลือกเรียบร้อยแล้ว');
      openTeamModal(onSaved);
    }));
    m.el.querySelector('#tm-save').addEventListener('click', () => {
      const list = [];
      for (let i = 0; i < 3; i++) {
        const name = m.el.querySelector(`[data-mname="${i}"]`).value.trim();
        const no = m.el.querySelector(`[data-mno="${i}"]`).value.trim();
        if (name) list.push({ name, no });
      }
      if (!list.length) {
        m.el.querySelector('#tm-err').textContent = '⚠️ กรุณากรอกชื่อ-นามสกุลอย่างน้อย 1 คนครับ';
        return;
      }
      global.App.saveTeam({
        room: m.el.querySelector('#tm-room').value.trim() || 'ม.4',
        teacher: m.el.querySelector('#tm-teacher').value.trim(),
        school: m.el.querySelector('#tm-school').value.trim() || 'รายวิชาเครือข่ายคอมพิวเตอร์ ระดับชั้น ม.4',
        members: list.slice(0, 3)
      });
      m.close();
      UI.toast(`บันทึกสมาชิกกลุ่มจำนวน ${list.length} คนเรียบร้อย (เซสชัน #${global.App.sid.slice(-4)})`, 'ok');
      if (onSaved) onSaved();
      if (global.App.currentView === 'report') render();
    });
  }

  /* ---------------- Printable Report View ---------------- */
  function render() {
    const root = document.getElementById('report-root');
    if (!root || !global.App) return;
    const state = global.App.state;
    const team = state.team;
    const sum = calcSummary(state);
    const missions = (global.Game && global.Game.MISSIONS) || [];
    const nowStr = new Date().toLocaleString('th-TH', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });

    const membersRows = team.members.length
      ? team.members.map((mb, i) => `<tr><td class="c">${i + 1}</td><td>${UI.esc(mb.name)}</td><td class="c">${UI.esc(mb.no || '—')}</td><td class="c">${UI.esc(team.room || 'ม.4')}</td></tr>`).join('')
      : `<tr><td colspan="4" class="c" style="color:#94a3b8">ยังไม่ได้กรอกชื่อสมาชิกกลุ่ม — กดปุ่ม "แก้ไขรายชื่อกลุ่ม" ด้านบน</td></tr>`;

    root.innerHTML = `<div class="container">
      <div class="report-toolbar no-print">
        <button class="btn" id="rp-edit-team">👥 แก้ไขรายชื่อกลุ่ม (${team.members.length}/3 คน)</button>
        <button class="btn btn-primary" id="rp-save-png">🖼️ บันทึกเป็นภาพ (PNG)</button>
        <button class="btn btn-success" id="rp-print">🖨️ พิมพ์ / บันทึกเป็น PDF</button>
      </div>
      <div class="report-paper" id="rp-paper">
        <div class="rp-head">
          <div style="display:flex;align-items:center;gap:14px">
            <div class="rp-logo">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#04121c" stroke-width="2.2"><rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><path d="M7 7h.01M11 7h.01M7 17h.01M11 17h.01M12 10v4"/></svg>
            </div>
            <div>
              <div style="font-size:19px;font-weight:700;color:#0f172a">ใบสรุปผลการเรียนรู้และปฏิบัติการ VLAN</div>
              <div style="font-size:13.5px;color:#475569">${UI.esc(team.school || 'รายวิชาเครือข่ายคอมพิวเตอร์ ระดับชั้น ม.4')} · อ้างอิง Cisco Packet Tracer 9.0</div>
            </div>
          </div>
          <div style="text-align:right;font-size:13px;color:#475569">
            <div>วันที่ออกรายงาน</div>
            <div style="font-weight:600;color:#0f172a">${nowStr}</div>
          </div>
        </div>

        <h3>1. ข้อมูลผู้เรียน (สมาชิกกลุ่มไม่เกิน 3 คน)</h3>
        <table class="rp-table">
          <thead><tr><th class="c" style="width:65px">ลำดับ</th><th>ชื่อ – นามสกุล</th><th class="c" style="width:95px">เลขที่</th><th class="c" style="width:110px">ชั้น/ห้อง</th></tr></thead>
          <tbody>${membersRows}</tbody>
        </table>

        <h3>2. ผลการปฏิบัติภารกิจในเกมจำลองเครือข่าย VLAN (6 ด่าน)</h3>
        <table class="rp-table">
          <thead><tr><th class="c" style="width:65px">ด่าน</th><th>ชื่อภารกิจ</th><th class="c" style="width:110px">สถานะ</th><th class="c" style="width:95px">ดาว</th><th class="c" style="width:90px">เวลา</th><th class="c" style="width:95px">คะแนน</th></tr></thead>
          <tbody>
            ${missions.map(m => {
              const r = state.game[m.id] || {};
              const st = r.done ? 'ผ่านแล้ว' : 'ยังไม่ผ่าน';
              const starsStr = r.done ? '★'.repeat(r.stars || 0) + '☆'.repeat(3 - (r.stars || 0)) : '—';
              return `<tr>
                <td class="c">${m.num}</td>
                <td>${UI.esc(m.title)}</td>
                <td class="c" style="color:${r.done ? '#059669' : '#94a3b8'};font-weight:600">${st}</td>
                <td class="c rp-stars">${starsStr}</td>
                <td class="c">${r.done ? fmtTime(r.time) : '—'}</td>
                <td class="c"><b>${r.done ? r.score : 0}</b> / 100</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>

        <h3>3. สรุปคะแนนรวมทุกด้าน</h3>
        <div class="rp-total">
          <div><span>บทเรียน (${sum.lessonsDone}/${sum.lessonsTotal} บท)</span><b>${sum.lessonsPct}%</b><small style="color:#64748b">น้ำหนัก 10%</small></div>
          <div><span>เกมภารกิจ (${sum.gameDone}/6 ด่าน)</span><b>${sum.gameTotal}/${sum.gameMax}</b><small style="color:#64748b">น้ำหนัก 60% (${sum.stars}★)</small></div>
          <div><span>แบบทดสอบ</span><b>${state.quiz && state.quiz.total ? `${state.quiz.score}/${state.quiz.total}` : 'ยังไม่ทำ'}</b><small style="color:#64748b">สูงสุด ${sum.quizPct}% (30%)</small></div>
          <div class="grade"><span>คะแนนรวมสุทธิ</span><b>${sum.overall}%</b><small style="color:#059669;font-weight:600">${sum.grade}</small></div>
        </div>

        <div class="rp-sign">
          <div>
            <div class="line"></div>
            <div>ลงชื่อตัวแทนกลุ่ม (${UI.esc(team.members[0] ? team.members[0].name : '........................................')})</div>
            <div style="font-size:13px;color:#64748b">นักเรียนชั้น ${UI.esc(team.room || 'ม.4')}</div>
          </div>
          <div>
            <div class="line"></div>
            <div>ลงชื่อครูผู้ตรวจ (${UI.esc(team.teacher || '........................................')})</div>
            <div style="font-size:13px;color:#64748b">ครูผู้สอนรายวิชาเครือข่ายคอมพิวเตอร์</div>
          </div>
        </div>
        <div class="rp-foot">สร้างโดยสื่อการเรียนการสอน VLAN Lab Simulator (อ้างอิง Cisco Packet Tracer 9.0) · ระดับชั้นมัธยมศึกษาปีที่ 4</div>
      </div>
    </div>`;

    document.getElementById('rp-edit-team').addEventListener('click', () => openTeamModal());
    document.getElementById('rp-print').addEventListener('click', () => window.print());
    document.getElementById('rp-save-png').addEventListener('click', () => exportPNG(state, sum, nowStr));
  }

  /* ---------------- Pure Offline HTML5 Canvas PNG Exporter ---------------- */
  function exportPNG(state, sum, nowStr) {
    const W = 1240, H = 1754; // A4 @ 150 DPI
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const c = canvas.getContext('2d');

    // Background
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, W, H);

    // Top accent bar
    const grad = c.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0, '#0891b2'); grad.addColorStop(0.6, '#6366f1'); grad.addColorStop(1, '#10b981');
    c.fillStyle = grad;
    c.fillRect(0, 0, W, 18);

    const font = (size, weight) => `${weight || 'normal'} ${size}px "Sarabun","IBM Plex Sans Thai","Leelawadee UI","Tahoma",sans-serif`;
    const padX = 76;
    let y = 78;

    // Header
    c.fillStyle = '#0f172a'; c.font = font(34, 'bold');
    c.fillText('ใบสรุปผลการเรียนรู้และปฏิบัติการ VLAN เบื้องต้น', padX, y);
    y += 38;
    c.fillStyle = '#475569'; c.font = font(21);
    c.fillText(`${state.team.school || 'รายวิชาเครือข่ายคอมพิวเตอร์ ระดับชั้น ม.4'}  ·  อ้างอิง Cisco Packet Tracer 9.0`, padX, y);
    y += 30;
    c.fillStyle = '#64748b'; c.font = font(18);
    c.fillText(`วันที่ออกรายงาน: ${nowStr}   |   ชั้น/ห้อง: ${state.team.room || 'ม.4'}`, padX, y);

    y += 22;
    c.fillStyle = '#0891b2'; c.fillRect(padX, y, W - padX * 2, 4);
    y += 46;

    // Helper: draw table
    function drawTable(title, headers, widths, aligns, rows) {
      c.fillStyle = '#0e7490'; c.font = font(24, 'bold');
      c.fillText(title, padX, y);
      y += 18;
      const rowH = 46;
      const totalW = W - padX * 2;
      // Header bg
      c.fillStyle = '#ecfeff';
      c.fillRect(padX, y, totalW, rowH);
      c.strokeStyle = '#cbd5e1'; c.lineWidth = 1.5;
      c.strokeRect(padX, y, totalW, rowH);
      let x = padX;
      c.fillStyle = '#0f172a'; c.font = font(20, 'bold');
      headers.forEach((h, i) => {
        const w = widths[i];
        c.textAlign = aligns[i];
        const tx = aligns[i] === 'center' ? x + w / 2 : x + 14;
        c.fillText(h, tx, y + 30);
        if (i > 0) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + rowH); c.stroke(); }
        x += w;
      });
      y += rowH;

      rows.forEach((r, ri) => {
        c.fillStyle = ri % 2 === 1 ? '#f8fafc' : '#ffffff';
        c.fillRect(padX, y, totalW, rowH);
        c.strokeStyle = '#cbd5e1';
        c.strokeRect(padX, y, totalW, rowH);
        x = padX;
        r.forEach((cell, i) => {
          const w = widths[i];
          const txt = typeof cell === 'object' ? cell.text : String(cell);
          c.fillStyle = (typeof cell === 'object' && cell.color) || '#0f172a';
          c.font = font(20, (typeof cell === 'object' && cell.bold) ? 'bold' : 'normal');
          c.textAlign = aligns[i];
          const tx = aligns[i] === 'center' ? x + w / 2 : x + 14;
          c.fillText(txt, tx, y + 30);
          if (i > 0) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + rowH); c.stroke(); }
          x += w;
        });
        y += rowH;
      });
      c.textAlign = 'left';
      y += 44;
    }

    // 1. Students
    const tW = W - padX * 2;
    const stuRows = state.team.members.length
      ? state.team.members.map((mb, i) => [String(i + 1), mb.name, mb.no || '—', state.team.room || 'ม.4'])
      : [['—', '(ยังไม่ได้กรอกชื่อสมาชิกกลุ่ม)', '—', state.team.room || 'ม.4']];
    drawTable('1. รายชื่อผู้เรียน (สมาชิกกลุ่มไม่เกิน 3 คน)',
      ['ลำดับ', 'ชื่อ – นามสกุล', 'เลขที่', 'ชั้น/ห้อง'],
      [90, tW - 350, 120, 140],
      ['center', 'left', 'center', 'center'],
      stuRows);

    // 2. Game missions
    const missions = (global.Game && global.Game.MISSIONS) || [];
    const mRows = missions.map(m => {
      const r = state.game[m.id] || {};
      return [
        m.num,
        m.title,
        { text: r.done ? 'ผ่านแล้ว' : 'ยังไม่ผ่าน', color: r.done ? '#059669' : '#94a3b8', bold: true },
        { text: r.done ? '★'.repeat(r.stars || 0) + '☆'.repeat(3 - (r.stars || 0)) : '—', color: '#d97706' },
        r.done ? fmtTime(r.time) : '—',
        { text: `${r.done ? r.score : 0} / 100`, bold: true }
      ];
    });
    drawTable('2. ผลการปฏิบัติภารกิจในเกมจำลองเครือข่าย VLAN (6 ด่าน)',
      ['ด่าน', 'ชื่อภารกิจ', 'สถานะ', 'ดาว', 'เวลา', 'คะแนน'],
      [80, tW - 550, 130, 110, 110, 120],
      ['center', 'left', 'center', 'center', 'center', 'center'],
      mRows);

    // 3. Summary boxes
    c.fillStyle = '#0e7490'; c.font = font(24, 'bold');
    c.fillText('3. สรุปคะแนนรวมทุกด้าน', padX, y);
    y += 22;
    const cards = [
      { k: `บทเรียน (${sum.lessonsDone}/${sum.lessonsTotal})`, v: `${sum.lessonsPct}%`, sub: 'น้ำหนัก 10%', col: '#0284c7' },
      { k: `เกมภารกิจ (${sum.gameDone}/6 ด่าน)`, v: `${sum.gameTotal}/${sum.gameMax}`, sub: `น้ำหนัก 60% (${sum.stars}★)`, col: '#0891b2' },
      { k: 'แบบทดสอบ', v: state.quiz && state.quiz.total ? `${state.quiz.score}/${state.quiz.total}` : 'ยังไม่ทำ', sub: `สูงสุด ${sum.quizPct}% (30%)`, col: '#7c3aed' },
      { k: 'คะแนนรวมสุทธิ', v: `${sum.overall}%`, sub: sum.grade, col: '#059669' }
    ];
    const gap = 18;
    const cw = (tW - gap * 3) / 4;
    const ch = 138;
    cards.forEach((cd, i) => {
      const cx = padX + i * (cw + gap);
      c.fillStyle = i === 3 ? '#ecfdf5' : '#f8fafc';
      c.strokeStyle = i === 3 ? '#10b981' : '#cbd5e1';
      c.lineWidth = 2;
      c.fillRect(cx, y, cw, ch);
      c.strokeRect(cx, y, cw, ch);
      c.textAlign = 'center';
      c.fillStyle = '#475569'; c.font = font(18);
      c.fillText(cd.k, cx + cw / 2, y + 34);
      c.fillStyle = cd.col; c.font = font(36, 'bold');
      c.fillText(cd.v, cx + cw / 2, y + 84);
      c.fillStyle = i === 3 ? '#059669' : '#64748b'; c.font = font(17, i === 3 ? 'bold' : 'normal');
      c.fillText(cd.sub, cx + cw / 2, y + 118);
    });
    c.textAlign = 'left';
    y += ch + 95;

    // Signatures
    const sigW = (tW - 80) / 2;
    const drawSig = (sx, line1, line2) => {
      c.strokeStyle = '#64748b'; c.setLineDash([4, 4]);
      c.beginPath(); c.moveTo(sx + 40, y); c.lineTo(sx + sigW - 40, y); c.stroke();
      c.setLineDash([]);
      c.textAlign = 'center';
      c.fillStyle = '#1e293b'; c.font = font(20);
      c.fillText(line1, sx + sigW / 2, y + 34);
      c.fillStyle = '#64748b'; c.font = font(18);
      c.fillText(line2, sx + sigW / 2, y + 64);
    };
    drawSig(padX, `ลงชื่อตัวแทนกลุ่ม (${state.team.members[0] ? state.team.members[0].name : '................................'})`, `นักเรียนชั้น ${state.team.room || 'ม.4'}`);
    drawSig(padX + sigW + 80, `ลงชื่อครูผู้ตรวจ (${state.team.teacher || '................................'})`, 'ครูผู้สอนรายวิชาเครือข่ายคอมพิวเตอร์');

    // Footer
    c.textAlign = 'center'; c.fillStyle = '#94a3b8'; c.font = font(16);
    c.fillText('สื่อการเรียนการสอน VLAN Lab Simulator (อ้างอิง Cisco Packet Tracer 9.0) · ระดับชั้นมัธยมศึกษาปีที่ 4', W / 2, H - 44);

    // Download
    const link = document.createElement('a');
    const safeRoom = (state.team.room || 'M4').replace(/ม\./g, 'M').replace(/[^A-Za-z0-9-]+/g, '_').replace(/^_|_$/g, '') || 'M4';
    link.download = `VLAN_Score_Report_${safeRoom}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    UI.toast('บันทึกใบสรุปคะแนนเป็นภาพ PNG สำเร็จ!', 'ok');
  }

  global.Report = { render, openTeamModal, calcSummary };
})(window);
