/* =====================================================================
 * ui-core.js — องค์ประกอบ UI กลาง: ไอคอน SVG, Terminal จำลอง Cisco IOS,
 * หน้าต่างอุปกรณ์แบบ Packet Tracer 9.0 (Switch/Router CLI + PC Desktop),
 * แผงหน้าปัด Switch 2960, Toast, Modal และ Confetti
 * ===================================================================== */
(function (global) {
  'use strict';
  const Net = global.Net;
  const IOS = global.IOS;

  const esc = s => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const VLAN_COLORS = {
    1: '#94a3b8',
    10: '#38bdf8',
    20: '#f472b6',
    30: '#a3e635',
    40: '#fb923c',
    50: '#2dd4bf',
    99: '#a78bfa'
  };
  function vlanColor(v) {
    if (VLAN_COLORS[v]) return VLAN_COLORS[v];
    const palette = ['#38bdf8', '#f472b6', '#a3e635', '#fb923c', '#2dd4bf', '#a78bfa', '#facc15', '#818cf8'];
    return palette[Math.abs(+v || 0) % palette.length];
  }

  /* ---------------- SVG Device Icons (Packet Tracer style) ---------------- */
  const Icons = {
    switch: `<svg viewBox="0 0 80 56" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="swTop" x1="0" y1="0" x2="80" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0284c7"/>
        </linearGradient>
        <linearGradient id="swFront" x1="0" y1="24" x2="0" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#0369a1"/><stop offset="100%" stop-color="#0c4a6e"/>
        </linearGradient>
      </defs>
      <polygon points="12,10 68,10 76,26 4,26" fill="url(#swTop)" stroke="#7dd3fc" stroke-width="1.3"/>
      <rect x="4" y="26" width="72" height="22" rx="3" fill="url(#swFront)" stroke="#38bdf8" stroke-width="1.3"/>
      <path d="M22 15h14m0 0-4-3m4 3-4 3M58 21H44m0 0 4-3m-4 3 4 3" stroke="#e0f2fe" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="10" y="33" width="6" height="5" rx="1" fill="#082f49" stroke="#38bdf8" stroke-width=".8"/>
      <rect x="19" y="33" width="6" height="5" rx="1" fill="#082f49" stroke="#38bdf8" stroke-width=".8"/>
      <rect x="28" y="33" width="6" height="5" rx="1" fill="#082f49" stroke="#38bdf8" stroke-width=".8"/>
      <rect x="37" y="33" width="6" height="5" rx="1" fill="#082f49" stroke="#38bdf8" stroke-width=".8"/>
      <rect x="52" y="33" width="7" height="5" rx="1" fill="#082f49" stroke="#fbbf24" stroke-width=".9"/>
      <rect x="62" y="33" width="7" height="5" rx="1" fill="#082f49" stroke="#fbbf24" stroke-width=".9"/>
      <circle cx="13" cy="42" r="1.5" fill="#34d399"/><circle cx="22" cy="42" r="1.5" fill="#34d399"/>
      <circle cx="31" cy="42" r="1.5" fill="#34d399"/><circle cx="55.5" cy="42" r="1.5" fill="#fbbf24"/>
    </svg>`,
    router: `<svg viewBox="0 0 80 56" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="rtTop" x1="10" y1="6" x2="70" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#34d399"/><stop offset="100%" stop-color="#059669"/>
        </linearGradient>
        <linearGradient id="rtSide" x1="10" y1="22" x2="70" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#047857"/><stop offset="100%" stop-color="#064e3b"/>
        </linearGradient>
      </defs>
      <path d="M12 20v20c0 6.6 12.5 12 28 12s28-5.4 28-12V20H12z" fill="url(#rtSide)" stroke="#34d399" stroke-width="1.3"/>
      <ellipse cx="40" cy="20" rx="28" ry="12" fill="url(#rtTop)" stroke="#a7f3d0" stroke-width="1.3"/>
      <path d="M26 17l10 3-4 2m14-5l-10 3 4 2M32 25l8-3 8 3M40 12v5" stroke="#ecfdf5" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="26" cy="39" r="2" fill="#34d399"/><circle cx="34" cy="40.5" r="2" fill="#fbbf24"/><circle cx="42" cy="41" r="2" fill="#38bdf8"/>
    </svg>`,
    pc: `<svg viewBox="0 0 80 56" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="14" y="5" width="52" height="33" rx="4" fill="#1e293b" stroke="#94a3b8" stroke-width="1.6"/>
      <rect x="18" y="9" width="44" height="25" rx="2" fill="#0f172a"/>
      <path d="M23 16h16M23 21h26M23 26h12" stroke="#38bdf8" stroke-width="1.6" stroke-linecap="round" opacity=".85"/>
      <rect x="34" y="38" width="12" height="7" fill="#475569"/>
      <rect x="24" y="45" width="32" height="5" rx="2.5" fill="#64748b" stroke="#94a3b8" stroke-width="1"/>
      <circle cx="60" cy="35" r="1.4" fill="#34d399"/>
    </svg>`,
    cable: `<svg viewBox="0 0 48 36" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M6 28 C14 28, 16 8, 24 18 C32 28, 34 8, 42 8" stroke="#fbbf24" stroke-width="3" stroke-linecap="round"/>
      <rect x="2" y="24" width="7" height="8" rx="1.5" fill="#38bdf8"/>
      <rect x="39" y="4" width="7" height="8" rx="1.5" fill="#38bdf8"/>
    </svg>`,
    pdu: `<svg viewBox="0 0 36 26" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="2" width="32" height="22" rx="4" fill="#fbbf24" stroke="#fef08a" stroke-width="1.8"/>
      <path d="M3 4l15 11L33 4" stroke="#78350f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    select: `<svg viewBox="0 0 40 32" fill="none"><path d="M12 4l16 12-7 1 3 8-3.5 1.5-3-8-5.5 4.5V4z" fill="#e2e8f0" stroke="#22d3ee" stroke-width="1.4"/></svg>`,
    trash: `<svg viewBox="0 0 40 32" fill="none"><path d="M12 10h16l-1.5 17h-13L12 10zm3-3h10v3H15V7zm-5 3h20" stroke="#f87171" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  };

  /* ---------------- Toast ---------------- */
  function toast(msg, kind) {
    let box = document.getElementById('toasts');
    if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.className = 'toasts'; document.body.appendChild(box); }
    const el = document.createElement('div');
    el.className = 'toast ' + (kind || '');
    const ico = kind === 'ok' ? '✅' : kind === 'err' ? '⚠️' : '💡';
    el.innerHTML = `<span>${ico}</span><span>${esc(msg)}</span>`;
    box.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 320); }, 3400);
  }

  /* ---------------- Modal ---------------- */
  function modal(html, opts) {
    opts = opts || {};
    const back = document.createElement('div');
    back.className = 'modal-back';
    back.innerHTML = `<div class="modal ${opts.cls || ''}">${html}</div>`;
    const close = () => { back.remove(); opts.onClose && opts.onClose(); };
    if (!opts.locked) back.addEventListener('click', e => { if (e.target === back) close(); });
    document.body.appendChild(back);
    return { el: back.firstElementChild, back, close };
  }

  /* ---------------- Confetti ---------------- */
  function confetti(count) {
    const colors = ['#22d3ee', '#34d399', '#fbbf24', '#f472b6', '#a78bfa', '#38bdf8'];
    for (let i = 0; i < (count || 65); i++) {
      const c = document.createElement('div');
      c.className = 'confetti';
      c.style.left = (Math.random() * 100) + 'vw';
      c.style.background = colors[i % colors.length];
      c.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
      c.style.animationDuration = (2 + Math.random() * 2) + 's';
      c.style.animationDelay = (Math.random() * 0.6) + 's';
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 4600);
    }
  }

  /* ---------------- Cisco IOS Terminal Widget ---------------- */
  function mountTerminal(container, topo, dev, onStateChange) {
    const S = IOS.sessions[dev.id] || new IOS.Session(topo, dev);
    container.innerHTML = '';
    const term = document.createElement('div');
    term.className = 'term';
    term.innerHTML = `<pre class="term-out"></pre><div class="term-line"><span class="tp"></span><input class="term-input" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" /></div>`;
    container.appendChild(term);

    const outEl = term.querySelector('.term-out');
    const promptEl = term.querySelector('.tp');
    const inputEl = term.querySelector('.term-input');

    let histIdx = S.history.length;
    let draft = '';

    function appendOut(text) {
      if (!text) return;
      const lines = text.split(/(%LINK-[^\n]+|%LINEPROTO-[^\n]+|%SYS-[^\n]+)/g);
      lines.forEach(part => {
        if (!part) return;
        if (/^%(LINK|LINEPROTO|SYS)-/.test(part)) {
          const sp = document.createElement('span');
          sp.className = 'syslog';
          sp.textContent = part;
          outEl.appendChild(sp);
        } else {
          outEl.appendChild(document.createTextNode(part));
        }
      });
      term.scrollTop = term.scrollHeight;
    }

    function syncPrompt() {
      promptEl.textContent = S.prompt();
      inputEl.classList.toggle('secret', S.isSecret());
      term.classList.toggle('term-busy', !!S.busy);
      if (S.more) inputEl.placeholder = 'กด Space เพื่อดูต่อ, Enter ดูทีละบรรทัด, q ยกเลิก';
      else inputEl.placeholder = '';
      term.scrollTop = term.scrollHeight;
      onStateChange && onStateChange(S);
    }

    // Replay existing buffer so reopening a window keeps history!
    if (S.buffer) appendOut(S.buffer);
    const unsub = S.onOutput(ev => {
      if (ev.type === 'out') appendOut(ev.text);
      syncPrompt();
    });
    if (!S.started) S.start();
    syncPrompt();

    term.addEventListener('click', () => {
      if (window.getSelection && window.getSelection().toString()) return;
      inputEl.focus();
    });

    inputEl.addEventListener('keydown', e => {
      if (S.busy) { e.preventDefault(); return; }

      // --More-- paging
      if (S.more) {
        e.preventDefault();
        if (e.key === ' ' || e.key === 'Enter' || e.key.toLowerCase() === 'q' || (e.ctrlKey && e.key.toLowerCase() === 'c')) {
          S.moreKey(e.key === ' ' ? ' ' : e.key === 'Enter' ? 'Enter' : 'q');
          syncPrompt();
        }
        return;
      }

      // Ctrl+Z or Ctrl+C
      if (e.ctrlKey && (e.key.toLowerCase() === 'z' || e.key.toLowerCase() === 'c')) {
        e.preventDefault();
        const cur = inputEl.value;
        appendOut(S.prompt() + (S.isSecret() ? '' : cur) + (e.key.toLowerCase() === 'z' ? '^Z\n' : '^C\n'));
        inputEl.value = '';
        if (e.key.toLowerCase() === 'z') S.ctrlZ();
        syncPrompt();
        return;
      }

      // Tab completion
      if (e.key === 'Tab') {
        e.preventDefault();
        const before = inputEl.value;
        const after = S.complete(before);
        if (after !== before) inputEl.value = after;
        return;
      }

      // ? help (immediate like real IOS!)
      if (e.key === '?' && !S.pending && S.mode !== 'boot') {
        e.preventDefault();
        const cur = inputEl.value;
        appendOut(S.prompt() + cur + '?\n');
        S.help(cur);
        syncPrompt();
        return;
      }

      // History Up / Down
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (!S.history.length) return;
        if (histIdx === S.history.length) draft = inputEl.value;
        histIdx = Math.max(0, histIdx - 1);
        inputEl.value = S.history[histIdx] || '';
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (histIdx < S.history.length) {
          histIdx++;
          inputEl.value = histIdx === S.history.length ? draft : (S.history[histIdx] || '');
        }
        return;
      }

      // Enter
      if (e.key === 'Enter') {
        e.preventDefault();
        const val = inputEl.value;
        const p = S.prompt();
        const secret = S.isSecret();
        appendOut(p + (secret ? '' : val) + '\n');
        inputEl.value = '';
        S.submit(val);
        histIdx = S.history.length;
        draft = '';
        syncPrompt();
      }
    });

    function runCommand(cmd) {
      if (S.busy) return;
      if (S.more) { S.moreKey('q'); syncPrompt(); }
      if (S.mode === 'boot' && S.pending) {
        appendOut('\n');
        S.submit('');
      }
      const p = S.prompt();
      appendOut(p + cmd + '\n');
      S.submit(cmd);
      histIdx = S.history.length;
      syncPrompt();
      inputEl.focus();
    }

    function insertCommand(cmd) {
      if (S.mode === 'boot' && S.pending) {
        appendOut('\n');
        S.submit('');
        syncPrompt();
      }
      inputEl.value = cmd;
      inputEl.focus();
    }

    setTimeout(() => inputEl.focus(), 40);
    return {
      session: S,
      focus: () => inputEl.focus(),
      runCommand,
      insertCommand,
      destroy: () => unsub()
    };
  }

  /* ---------------- PC Command Prompt ---------------- */
  function mountPcCmd(container, topo, pc, onPingVisual) {
    container.innerHTML = '';
    const term = document.createElement('div');
    term.className = 'term';
    term.innerHTML = `<pre class="term-out"></pre><div class="term-line"><span class="tp">C:\\&gt;</span><input class="term-input" type="text" autocomplete="off" spellcheck="false" /></div>`;
    container.appendChild(term);
    const outEl = term.querySelector('.term-out');
    const inputEl = term.querySelector('.term-input');
    const hist = []; let hi = 0; let busy = false;

    const write = t => { outEl.appendChild(document.createTextNode(t)); term.scrollTop = term.scrollHeight; };
    write(`Cisco Packet Tracer PC Command Line 1.0\nพิมพ์คำสั่งเช่น ipconfig, ping <IP>, cls, help\n\n`);

    term.addEventListener('click', () => { if (!window.getSelection().toString()) inputEl.focus(); });

    inputEl.addEventListener('keydown', e => {
      if (busy) { e.preventDefault(); return; }
      if (e.key === 'ArrowUp') { e.preventDefault(); if (hist.length) { hi = Math.max(0, hi - 1); inputEl.value = hist[hi] || ''; } return; }
      if (e.key === 'ArrowDown') { e.preventDefault(); if (hi < hist.length) { hi++; inputEl.value = hist[hi] || ''; } return; }
      if (e.key !== 'Enter') return;
      e.preventDefault();
      const raw = inputEl.value.trim();
      write('C:\\>' + inputEl.value + '\n');
      inputEl.value = '';
      if (!raw) return;
      hist.push(raw); hi = hist.length;
      const parts = raw.split(/\s+/);
      const cmd = parts[0].toLowerCase();

      if (cmd === 'cls' || cmd === 'clear') { outEl.textContent = ''; return; }
      if (cmd === 'help' || cmd === '?') {
        write('คำสั่งที่ใช้งานได้:\n  ipconfig        แสดงค่า IP Address, Subnet Mask, Default Gateway\n  ping <IP>       ทดสอบการเชื่อมต่อไปยัง IP ปลายทาง\n  cls             ล้างหน้าจอ\n\n');
        return;
      }
      if (cmd === 'ipconfig') {
        const up = Net.linkUp(topo, pc, 'FastEthernet0');
        write(`\nFastEthernet0 Connection:(default port)\n\n   Connection-specific DNS Suffix..: \n   Link-local IPv6 Address.........: FE80::20${pc.id.slice(3)}:${pc.name.length}0FF:FE01:0001\n   IPv4 Address....................: ${pc.ip || '0.0.0.0'}\n   Subnet Mask.....................: ${pc.mask || '0.0.0.0'}\n   Default Gateway.................: ${pc.gateway || '0.0.0.0'}\n   Media State.....................: ${up ? 'Connected' : 'Media disconnected'}\n\n`);
        return;
      }
      if (cmd === 'ping') {
        const target = parts[1];
        if (!target || !Net.ipValid(target)) {
          write('Usage: ping <IP Address>  (ตัวอย่าง: ping 192.168.10.12)\n\n');
          return;
        }
        const src = Net.sourceEndpoint(topo, pc, target);
        const res = src ? Net.ping(topo, src, target) : { ok: false, reason: 'เครื่องนี้ยังไม่ได้ตั้งค่า IP Address' };
        if (onPingVisual) onPingVisual(pc, target, res);
        write(`\nPinging ${target} with 32 bytes of data:\n\n`);
        busy = true;
        term.classList.add('term-busy');
        const firstArp = res.ok && !res.self && !pc.arp.has(target);
        if (res.ok) pc.arp.add(target);
        let sent = 0, recv = 0;
        const ttl = res.viaRouter ? 127 : 128;
        const step = () => {
          sent++;
          if (res.ok && !(firstArp && sent === 1)) {
            recv++;
            write(`Reply from ${target}: bytes=32 time=${res.viaRouter ? 1 : '<1'}ms TTL=${ttl}\n`);
          } else {
            write('Request timed out.\n');
          }
          if (sent < 4) setTimeout(step, res.ok ? 280 : 420);
          else {
            const lost = 4 - recv;
            write(`\nPing statistics for ${target}:\n    Packets: Sent = 4, Received = ${recv}, Lost = ${lost} (${lost * 25}% loss),\n`);
            if (recv > 0) write(`Approximate round trip times in milli-seconds:\n    Minimum = 0ms, Maximum = ${res.viaRouter ? 2 : 1}ms, Average = ${res.viaRouter ? 1 : 0}ms\n`);
            else if (res.reason) write(`[วิเคราะห์สาเหตุ: ${res.reason}]\n`);
            write('\n');
            busy = false;
            term.classList.remove('term-busy');
            inputEl.focus();
            if (IOS.onPing) IOS.onPing(pc, target, res);
          }
        };
        setTimeout(step, 260);
        return;
      }
      write(`'${parts[0]}' is not recognized as an internal or external command.\nพิมพ์ help เพื่อดูคำสั่งที่ใช้ได้\n\n`);
    });

    setTimeout(() => inputEl.focus(), 40);
    return { focus: () => inputEl.focus() };
  }

  /* ---------------- Switch 2960 Front Panel ---------------- */
  let tipEl = null;
  function showPortTip(e, html) {
    if (!tipEl) { tipEl = document.createElement('div'); tipEl.className = 'port-tip'; document.body.appendChild(tipEl); }
    tipEl.innerHTML = html;
    tipEl.style.display = 'block';
    tipEl.style.left = Math.min(window.innerWidth - 260, e.clientX + 14) + 'px';
    tipEl.style.top = (e.clientY + 14) + 'px';
  }
  function hidePortTip() { if (tipEl) tipEl.style.display = 'none'; }

  function renderPanel2960(container, topo, sw) {
    if (!sw || sw.type !== 'switch') { container.innerHTML = ''; return; }
    // Order: top row odd (1,3..23) + Gig0/1, bottom row even (2,4..24) + Gig0/2
    const rows = [[], []];
    for (let i = 1; i <= 24; i++) rows[i % 2 === 1 ? 0 : 1].push('FastEthernet0/' + i);
    rows[0].push('GAP', 'GigabitEthernet0/1', 'GAP2');
    rows[1].push('GAP', 'GigabitEthernet0/2', 'GAP2');

    const vlansUsed = new Set([1]);
    let gridHtml = '';
    rows.forEach(row => {
      row.forEach(pn => {
        if (pn === 'GAP' || pn === 'GAP2') { gridHtml += `<div class="port-gap"></div>`; return; }
        const p = sw.ports[pn];
        const up = Net.linkUp(topo, sw, pn);
        const mode = Net.swOperMode(topo, sw, pn);
        const isTrunk = mode === 'trunk';
        if (!isTrunk) vlansUsed.add(p.accessVlan);
        const col = isTrunk ? '#fbbf24' : vlanColor(p.accessVlan);
        const shortNum = pn.startsWith('Gig') ? 'G' + pn.split('/')[1] : pn.split('/')[1];
        gridHtml += `<div class="port ${up ? 'up' : ''} ${isTrunk ? 'trunk' : ''}" data-port="${pn}" style="--pc:${col}">${shortNum}</div>`;
      });
    });

    const legend = [...vlansUsed].sort((a, b) => a - b).map(v => {
      const nm = sw.vlans[v] ? sw.vlans[v].name : 'inactive';
      return `<span><i style="border-color:${vlanColor(v)};background:${vlanColor(v)}33"></i>VLAN ${v} (${esc(nm)})</span>`;
    }).join('') + `<span><i style="border-color:#fbbf24;border-style:dashed;background:#fbbf2433"></i>Trunk (802.1Q)</span>`;

    container.innerHTML = `
      <div class="panel2960">
        <div class="p-brand">
          <span><b>CISCO</b> Catalyst 2960-24TT</span>
          <span>Hostname: <b>${esc(sw.hostname)}</b></span>
        </div>
        <div class="ports">${gridHtml}</div>
      </div>
      <div class="legend">${legend}</div>`;

    container.querySelectorAll('.port').forEach(el => {
      const pn = el.dataset.port;
      el.addEventListener('mouseenter', e => {
        const p = sw.ports[pn];
        const up = Net.linkUp(topo, sw, pn);
        const mode = Net.swOperMode(topo, sw, pn);
        const peer = topo.peer(sw, pn);
        const info = mode === 'trunk'
          ? `Mode: <b style="color:#fbbf24">Trunk</b> | Native: VLAN ${p.nativeVlan} | Allowed: ${p.allowed === 'all' ? '1-1005' : (Net.compressList(p.allowed) || 'none')}`
          : `Mode: Access (${p.mode}) | VLAN: <b style="color:${vlanColor(p.accessVlan)}">${p.accessVlan}</b>`;
        showPortTip(e, `<b>${pn}</b> (${p.shutdown ? 'shutdown' : up ? 'connected' : 'notconnect'})<br>${info}${peer ? `<br>เชื่อมกับ: ${esc(peer.dev.name)} (${peer.port.name})` : ''}`);
      });
      el.addEventListener('mousemove', e => {
        if (tipEl && tipEl.style.display === 'block') {
          tipEl.style.left = Math.min(window.innerWidth - 260, e.clientX + 14) + 'px';
          tipEl.style.top = (e.clientY + 14) + 'px';
        }
      });
      el.addEventListener('mouseleave', hidePortTip);
    });
  }

  /* ---------------- Draggable Packet-Tracer Device Windows ---------------- */
  let topZ = 210;
  const openWindows = new Map();

  function closeAllWindows() {
    openWindows.forEach(w => w.close());
    openWindows.clear();
  }

  function openDeviceWindow(topo, dev, opts) {
    opts = opts || {};
    if (openWindows.has(dev.id)) {
      const existing = openWindows.get(dev.id);
      existing.focus();
      if (opts.tab) existing.switchTab(opts.tab);
      return existing;
    }

    const win = document.createElement('div');
    win.className = 'win focused';
    const offset = (openWindows.size % 5) * 28;
    const w = dev.type === 'pc' ? 660 : 740;
    const h = dev.type === 'pc' ? 490 : 520;
    win.style.width = Math.min(w, window.innerWidth - 30) + 'px';
    win.style.height = Math.min(h, window.innerHeight - 60) + 'px';
    win.style.left = Math.max(16, Math.min(window.innerWidth - w - 20, Math.round((window.innerWidth - w) / 2) + offset)) + 'px';
    win.style.top = Math.max(72, Math.min(window.innerHeight - h - 20, 86 + offset)) + 'px';
    win.style.zIndex = ++topZ;

    const iconSvg = Icons[dev.type] || Icons.pc;
    const modelLabel = dev.type === 'switch' ? 'Catalyst 2960-24TT' : dev.type === 'router' ? 'Cisco 2911 ISR' : 'PC-PT';

    const tabs = dev.type === 'pc'
      ? [{ id: 'desktop', label: 'Desktop' }, { id: 'config', label: 'Config (IP)' }]
      : [{ id: 'cli', label: 'CLI' }, { id: 'physical', label: 'Physical / Status' }];

    win.innerHTML = `
      <div class="win-title">
        <span class="wt-ico">${iconSvg}</span>
        <span>${esc(dev.name)}</span>
        <span class="wt-sub">— ${modelLabel}</span>
        <span class="spacer"></span>
        <button class="win-close" title="ปิดหน้าต่าง">&times;</button>
      </div>
      <div class="win-tabs">
        ${tabs.map((t, idx) => `<div class="win-tab ${idx === 0 ? 'active' : ''}" data-tab="${t.id}">${t.label}</div>`).join('')}
      </div>
      <div class="win-body"></div>`;

    document.body.appendChild(win);

    // Dragging
    const titleBar = win.querySelector('.win-title');
    let drag = null;
    titleBar.addEventListener('mousedown', e => {
      if (e.target.closest('.win-close')) return;
      focusWin();
      drag = { dx: e.clientX - win.offsetLeft, dy: e.clientY - win.offsetTop };
    });
    const onMove = e => {
      if (!drag) return;
      win.style.left = Math.max(0, Math.min(window.innerWidth - 140, e.clientX - drag.dx)) + 'px';
      win.style.top = Math.max(0, Math.min(window.innerHeight - 60, e.clientY - drag.dy)) + 'px';
    };
    const onUp = () => { drag = null; };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);

    function focusWin() {
      document.querySelectorAll('.win.focused').forEach(x => x.classList.remove('focused'));
      win.classList.add('focused');
      win.style.zIndex = ++topZ;
    }
    win.addEventListener('mousedown', focusWin);

    const body = win.querySelector('.win-body');
    let termHandle = null;
    let physRefresh = null;

    if (dev.type === 'pc') {
      const desktopPane = document.createElement('div');
      desktopPane.className = 'pane active';
      const configPane = document.createElement('div');
      configPane.className = 'pane';
      body.appendChild(desktopPane);
      body.appendChild(configPane);

      function renderDesktopHome() {
        desktopPane.innerHTML = `
          <div class="desktop">
            <div class="app-ico" data-app="ip">
              <div class="ai" style="background:linear-gradient(135deg,#38bdf8,#0284c7)">🌐</div>
              <span>IP Configuration</span>
            </div>
            <div class="app-ico" data-app="cmd">
              <div class="ai" style="background:linear-gradient(135deg,#1e293b,#0f172a);border:1px solid #475569;font-family:var(--mono);font-size:20px;color:#34d399">C:\\&gt;</div>
              <span>Command Prompt</span>
            </div>
            <div class="app-ico disabled" title="ไม่ใช้ในบทเรียน VLAN เบื้องต้น">
              <div class="ai" style="background:#1e293b">🖥️</div>
              <span>Terminal</span>
            </div>
            <div class="app-ico disabled" title="ไม่ใช้ในบทเรียน VLAN เบื้องต้น">
              <div class="ai" style="background:#1e293b">🌍</div>
              <span>Web Browser</span>
            </div>
          </div>`;
        desktopPane.querySelector('[data-app="ip"]').addEventListener('click', () => renderIpApp());
        desktopPane.querySelector('[data-app="cmd"]').addEventListener('click', () => renderCmdApp());
      }

      function renderIpForm(targetEl, withBack) {
        targetEl.innerHTML = `
          ${withBack ? `<div class="app-bar"><span>🌐 IP Configuration — ${esc(dev.name)}</span><button class="btn btn-sm" data-back>✕ ปิด</button></div>` : ''}
          <div class="ipconf">
            <fieldset>
              <legend>IP Configuration</legend>
              <div class="radio-row">
                <label><input type="radio" name="ipm-${dev.id}-${withBack ? 'd' : 'c'}" value="static" checked> Static (กำหนดเอง)</label>
                <label style="opacity:.45"><input type="radio" name="ipm-${dev.id}-${withBack ? 'd' : 'c'}" value="dhcp" disabled> DHCP (ปิดใช้งานในแลบนี้)</label>
              </div>
              <div class="form-row">
                <label>IPv4 Address</label>
                <input class="input" data-f="ip" placeholder="เช่น 192.168.10.11" value="${esc(dev.ip || '')}">
              </div>
              <div class="form-row">
                <label>Subnet Mask</label>
                <input class="input" data-f="mask" placeholder="เช่น 255.255.255.0" value="${esc(dev.mask || '')}">
              </div>
              <div class="form-row">
                <label>Default Gateway</label>
                <input class="input" data-f="gw" placeholder="เช่น 192.168.10.1" value="${esc(dev.gateway || '')}">
              </div>
              <div class="form-row">
                <label>DNS Server</label>
                <input class="input" data-f="dns" placeholder="0.0.0.0 (ไม่บังคับ)" value="${esc(dev.dns || '')}">
              </div>
              <div style="display:flex;gap:10px;align-items:center;margin-top:14px">
                <button class="btn btn-primary btn-sm" data-save>บันทึกค่า IP</button>
                <span class="muted" data-msg style="font-size:13px"></span>
              </div>
            </fieldset>
            <div class="callout tip" style="margin:0;padding:12px 14px;font-size:13.5px">
              <b>💡 เคล็ดลับแบบ Packet Tracer:</b> เมื่อพิมพ์ IPv4 Address แล้วคลิกช่อง Subnet Mask ระบบจะเติม Subnet Mask มาตรฐานให้โดยอัตโนมัติ (เช่น 192.168.x.x → 255.255.255.0)
            </div>
          </div>`;

        const ipIn = targetEl.querySelector('[data-f="ip"]');
        const maskIn = targetEl.querySelector('[data-f="mask"]');
        const gwIn = targetEl.querySelector('[data-f="gw"]');
        const dnsIn = targetEl.querySelector('[data-f="dns"]');
        const msg = targetEl.querySelector('[data-msg]');

        maskIn.addEventListener('focus', () => {
          const ip = ipIn.value.trim();
          if (!maskIn.value.trim() && Net.ipValid(ip)) {
            const first = +ip.split('.')[0];
            if (first >= 1 && first <= 126) maskIn.value = '255.0.0.0';
            else if (first >= 128 && first <= 191) maskIn.value = '255.255.0.0';
            else if (first >= 192 && first <= 223) maskIn.value = '255.255.255.0';
          }
        });

        function applyIp(showToast) {
          const ip = ipIn.value.trim();
          const mask = maskIn.value.trim();
          const gw = gwIn.value.trim();
          const dns = dnsIn.value.trim();
          [ipIn, maskIn, gwIn, dnsIn].forEach(i => i.classList.remove('invalid'));
          msg.textContent = '';

          if (!ip && !mask && !gw) {
            dev.ip = null; dev.mask = null; dev.gateway = null; dev.dns = null;
            topo.emit('config', dev);
            if (showToast) toast('ล้างค่า IP ของ ' + dev.name + ' แล้ว');
            return true;
          }
          if (!Net.ipValid(ip)) { ipIn.classList.add('invalid'); msg.style.color = '#f87171'; msg.textContent = '❌ รูปแบบ IPv4 Address ไม่ถูกต้อง'; return false; }
          if (!Net.maskValid(mask) || mask === '0.0.0.0') { maskIn.classList.add('invalid'); msg.style.color = '#f87171'; msg.textContent = '❌ Subnet Mask ไม่ถูกต้อง'; return false; }
          if (!Net.isHostAddr(ip, mask)) { ipIn.classList.add('invalid'); msg.style.color = '#f87171'; msg.textContent = '❌ IP นี้เป็น Network หรือ Broadcast Address ใช้กับเครื่องไม่ได้'; return false; }
          if (gw && !Net.ipValid(gw)) { gwIn.classList.add('invalid'); msg.style.color = '#f87171'; msg.textContent = '❌ รูปแบบ Default Gateway ไม่ถูกต้อง'; return false; }
          if (dns && !Net.ipValid(dns)) { dnsIn.classList.add('invalid'); msg.style.color = '#f87171'; msg.textContent = '❌ รูปแบบ DNS ไม่ถูกต้อง'; return false; }

          dev.ip = ip; dev.mask = mask; dev.gateway = gw || null; dev.dns = dns || null;
          topo.emit('config', dev);
          msg.textContent = '✅ บันทึกค่า IP เรียบร้อย';
          msg.style.color = '#34d399';
          if (showToast) toast(`ตั้งค่า IP ${dev.name} = ${ip} สำเร็จ`, 'ok');
          return true;
        }

        targetEl.querySelector('[data-save]').addEventListener('click', () => applyIp(true));
        [ipIn, maskIn, gwIn, dnsIn].forEach(inp => inp.addEventListener('keydown', e => { if (e.key === 'Enter') applyIp(true); }));
        if (withBack) {
          targetEl.querySelector('[data-back]').addEventListener('click', () => { applyIp(false); renderDesktopHome(); });
        }
      }

      function renderIpApp() {
        desktopPane.innerHTML = '<div class="app-view"></div>';
        renderIpForm(desktopPane.firstElementChild, true);
      }

      function renderCmdApp() {
        desktopPane.innerHTML = `<div class="app-view"><div class="app-bar"><span>💻 Command Prompt — ${esc(dev.name)}</span><button class="btn btn-sm" data-back>✕ ปิด</button></div><div style="flex:1;min-height:0"></div></div>`;
        desktopPane.querySelector('[data-back]').addEventListener('click', renderDesktopHome);
        mountPcCmd(desktopPane.querySelector('.app-view > div:last-child'), topo, dev, opts.onPingVisual);
      }

      renderDesktopHome();
      renderIpForm(configPane, false);

      if (opts.pcApp === 'ip') renderIpApp();
      if (opts.pcApp === 'cmd') renderCmdApp();
    } else {
      const cliPane = document.createElement('div');
      cliPane.className = 'pane active';
      cliPane.innerHTML = `<div class="ios-header">IOS Command Line Interface — กด <span class="kbd">Tab</span> เติมคำสั่ง · พิมพ์ <span class="kbd">?</span> ดูคำช่วย · <span class="kbd">↑</span>/<span class="kbd">↓</span> ดูประวัติ</div><div style="flex:1;min-height:0"></div>`;
      const physPane = document.createElement('div');
      physPane.className = 'pane';
      physPane.style.padding = '18px';
      physPane.style.overflow = 'auto';
      body.appendChild(cliPane);
      body.appendChild(physPane);

      termHandle = mountTerminal(cliPane.lastElementChild, topo, dev, () => physRefresh && physRefresh());

      physRefresh = () => {
        if (dev.type === 'switch') {
          physPane.innerHTML = `<div id="p2960-${dev.id}"></div><h4 style="margin-top:18px">ตาราง VLAN ปัจจุบัน (${esc(dev.hostname)})</h4><div class="vlan-live" style="padding:0"><table><thead><tr><th>VLAN</th><th>Name</th><th>Access Ports</th></tr></thead><tbody>${
            Object.keys(dev.vlans).map(Number).filter(v => v < 1002).sort((a, b) => a - b).map(v => {
              const ps = Object.keys(dev.ports).filter(pn => dev.ports[pn].accessVlan === v && Net.swOperMode(topo, dev, pn) === 'access').map(pn => pn.replace('FastEthernet', 'Fa').replace('GigabitEthernet', 'Gi'));
              return `<tr><td><span class="dot" style="background:${vlanColor(v)}"></span>${v}</td><td>${esc(dev.vlans[v].name)}</td><td style="font-family:var(--mono);font-size:12px">${ps.join(', ') || '—'}</td></tr>`;
            }).join('')
          }</tbody></table></div>`;
          renderPanel2960(physPane.querySelector(`#p2960-${dev.id}`), topo, dev);
        } else {
          const rows = Object.values(dev.ports).map(p => {
            const st = Net.ifStatus(topo, dev, p.name);
            return `<tr><td>${p.name}</td><td>${p.ip || 'unassigned'}</td><td>${p.mask || '—'}</td><td>—</td><td><span class="badge ${st.protocol === 'up' ? 'v30' : 'v1'}">${st.status}/${st.protocol}</span></td></tr>`;
          }).concat(Object.values(dev.subifs).map(s => {
            const st = Net.ifStatus(topo, dev, s.name);
            return `<tr><td>${s.name}</td><td>${s.ip || 'unassigned'}</td><td>${s.mask || '—'}</td><td>802.1Q VLAN ${s.vlan || '—'}${s.native ? ' (native)' : ''}</td><td><span class="badge ${st.protocol === 'up' ? 'v30' : 'v1'}">${st.status}/${st.protocol}</span></td></tr>`;
          })).join('');
          physPane.innerHTML = `<h4>สถานะ Interface — Cisco 2911 (${esc(dev.hostname)})</h4>
            <table class="data-table" style="font-size:13.5px"><thead><tr><th>Interface</th><th>IP Address</th><th>Subnet Mask</th><th>Encapsulation</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table>`;
        }
      };
      physRefresh();
    }

    function switchTab(id) {
      win.querySelectorAll('.win-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === id));
      const idx = tabs.findIndex(t => t.id === id);
      win.querySelectorAll('.win-body > .pane').forEach((p, i) => p.classList.toggle('active', i === idx));
      if (id === 'physical' && physRefresh) physRefresh();
      if (id === 'cli' && termHandle) termHandle.focus();
      if (id === 'config' && dev.type === 'pc') {
        const cfg = body.children[1];
        const ipIn = cfg.querySelector('[data-f="ip"]');
        if (ipIn) {
          ipIn.value = dev.ip || '';
          cfg.querySelector('[data-f="mask"]').value = dev.mask || '';
          cfg.querySelector('[data-f="gw"]').value = dev.gateway || '';
          cfg.querySelector('[data-f="dns"]').value = dev.dns || '';
        }
      }
    }
    win.querySelectorAll('.win-tab').forEach(t => t.addEventListener('click', () => switchTab(t.dataset.tab)));

    function close() {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      if (termHandle) termHandle.destroy();
      win.remove();
      openWindows.delete(dev.id);
    }
    win.querySelector('.win-close').addEventListener('click', close);

    const handle = { win, close, focus: focusWin, switchTab };
    openWindows.set(dev.id, handle);
    if (opts.tab) switchTab(opts.tab);
    return handle;
  }

  global.UI = {
    esc, Icons, vlanColor, toast, modal, confetti,
    mountTerminal, mountPcCmd, renderPanel2960,
    openDeviceWindow, closeAllWindows
  };
})(window);
