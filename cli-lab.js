/* =====================================================================
 * cli-lab.js — ห้องฝึกพิมพ์คำสั่ง Cisco IOS อิสระ (CLI Practice Lab)
 * เชื่อมต่อ S1 (2960) <-> S2 (2960) และ S1 <-> R1 (2911) + PC1, PC2
 * พร้อมแผงหน้าปัด Switch 2960 แบบ Real-time, ตัวชี้โหมด และ Cheat Sheet
 * ===================================================================== */
(function (global) {
  'use strict';
  const Net = global.Net;
  const IOS = global.IOS;
  const UI = global.UI;

  const CHEATS = {
    switch: [
      { group: '1. เข้าโหมดและตั้งชื่อ', items: [
        { cmd: 'enable', mode: '>', desc: 'เข้าสู่ Privileged EXEC Mode (#)' },
        { cmd: 'configure terminal', mode: '#', desc: 'เข้าสู่ Global Configuration Mode (ย่อ: conf t)' },
        { cmd: 'hostname S1', mode: '(config)#', desc: 'เปลี่ยนชื่ออุปกรณ์เป็น S1' }
      ]},
      { group: '2. สร้าง VLAN และตั้งชื่อ', items: [
        { cmd: 'vlan 10', mode: '(config)#', desc: 'สร้าง/เข้าสู่ VLAN 10' },
        { cmd: 'name SALES', mode: '(config-vlan)#', desc: 'ตั้งชื่อ VLAN เป็น SALES' },
        { cmd: 'vlan 20', mode: '(config)#', desc: 'สร้าง/เข้าสู่ VLAN 20' },
        { cmd: 'name IT', mode: '(config-vlan)#', desc: 'ตั้งชื่อ VLAN เป็น IT' }
      ]},
      { group: '3. กำหนด Access Port', items: [
        { cmd: 'interface fa0/1', mode: '(config)#', desc: 'เลือกพอร์ต FastEthernet0/1' },
        { cmd: 'switchport mode access', mode: '(config-if)#', desc: 'กำหนดเป็นพอร์ตแบบ Access' },
        { cmd: 'switchport access vlan 10', mode: '(config-if)#', desc: 'นำพอร์ตเข้ากลุ่ม VLAN 10' },
        { cmd: 'interface range fa0/1 - 12', mode: '(config)#', desc: 'เลือกหลายพอร์ตพร้อมกัน (1 ถึง 12)' }
      ]},
      { group: '4. ตั้งค่า Trunk Port', items: [
        { cmd: 'interface gig0/1', mode: '(config)#', desc: 'เลือกพอร์ต GigabitEthernet0/1 (เชื่อม S2)' },
        { cmd: 'switchport mode trunk', mode: '(config-if)#', desc: 'เปิดโหมด Trunk (802.1Q)' },
        { cmd: 'switchport trunk allowed vlan 10,20', mode: '(config-if)#', desc: 'อนุญาตเฉพาะ VLAN 10, 20 ผ่าน Trunk' },
        { cmd: 'switchport trunk native vlan 99', mode: '(config-if)#', desc: 'เปลี่ยน Native VLAN เป็น 99' }
      ]},
      { group: '5. ตรวจสอบและบันทึก', items: [
        { cmd: 'end', mode: '(config*)#', desc: 'กลับสู่ Privileged EXEC Mode (#)' },
        { cmd: 'show vlan brief', mode: '#', desc: 'ดูตาราง VLAN และพอร์ตสมาชิก (ย่อ: sh vl br)' },
        { cmd: 'show interfaces trunk', mode: '#', desc: 'ดูสถานะ Trunk Port ทั้งหมด' },
        { cmd: 'show running-config', mode: '#', desc: 'ดูค่าคอนฟิกที่กำลังทำงานอยู่' },
        { cmd: 'copy running-config startup-config', mode: '#', desc: 'บันทึกค่าคอนฟิกลง NVRAM (หรือ wr)' }
      ]}
    ],
    router: [
      { group: '1. เปิดพอร์ตหลัก (Physical Interface)', items: [
        { cmd: 'enable', mode: '>', desc: 'เข้าสู่ Privileged EXEC Mode (#)' },
        { cmd: 'configure terminal', mode: '#', desc: 'เข้าสู่ Global Configuration Mode' },
        { cmd: 'hostname R1', mode: '(config)#', desc: 'ตั้งชื่อ Router เป็น R1' },
        { cmd: 'interface gig0/0', mode: '(config)#', desc: 'เลือกพอร์ตหลักที่เชื่อมกับ Switch S1' },
        { cmd: 'no shutdown', mode: '(config-if)#', desc: 'เปิดใช้งานพอร์ต (ค่าเริ่มต้น Router จะปิดอยู่)' }
      ]},
      { group: '2. สร้าง Sub-interface (Router-on-a-Stick)', items: [
        { cmd: 'interface gig0/0.10', mode: '(config)#', desc: 'สร้าง Sub-interface สำหรับ VLAN 10' },
        { cmd: 'encapsulation dot1Q 10', mode: '(config-subif)#', desc: 'ผูกมาตรฐาน 802.1Q กับ VLAN 10 (ต้องทำก่อนใส่ IP)' },
        { cmd: 'ip address 192.168.10.1 255.255.255.0', mode: '(config-subif)#', desc: 'กำหนด IP Gateway ของ VLAN 10' },
        { cmd: 'interface gig0/0.20', mode: '(config)#', desc: 'สร้าง Sub-interface สำหรับ VLAN 20' },
        { cmd: 'encapsulation dot1Q 20', mode: '(config-subif)#', desc: 'ผูกมาตรฐาน 802.1Q กับ VLAN 20' },
        { cmd: 'ip address 192.168.20.1 255.255.255.0', mode: '(config-subif)#', desc: 'กำหนด IP Gateway ของ VLAN 20' }
      ]},
      { group: '3. ตรวจสอบและบันทึก', items: [
        { cmd: 'end', mode: '(config*)#', desc: 'กลับสู่ Privileged EXEC Mode (#)' },
        { cmd: 'show ip interface brief', mode: '#', desc: 'ดูสรุป IP และสถานะทุกพอร์ต/Sub-interface' },
        { cmd: 'show running-config', mode: '#', desc: 'ตรวจสอบค่าคอนฟิกทั้งหมด' },
        { cmd: 'write memory', mode: '#', desc: 'บันทึกค่าคอนฟิกลง NVRAM' }
      ]}
    ]
  };

  let labTopo = null;
  let labDevs = [];
  let activeDevId = null;
  let termHandle = null;

  function buildLabTopo() {
    if (termHandle) { termHandle.destroy(); termHandle = null; }
    // Destroy previous lab sessions only
    labDevs.forEach(d => {
      if (IOS.sessions[d.id]) { IOS.sessions[d.id].destroy(); delete IOS.sessions[d.id]; }
    });
    const t = new Net.Topology();
    const s1 = t.add('switch', 200, 120, 'S1');
    const s2 = t.add('switch', 450, 120, 'S2');
    const r1 = t.add('router', 320, 40, 'R1');
    const pc1 = t.add('pc', 140, 240, 'PC1');
    const pc2 = t.add('pc', 500, 240, 'PC2');
    pc1.ip = '192.168.10.11'; pc1.mask = '255.255.255.0'; pc1.gateway = '192.168.10.1';
    pc2.ip = '192.168.20.11'; pc2.mask = '255.255.255.0'; pc2.gateway = '192.168.20.1';
    t.connect(pc1, 'FastEthernet0', s1, 'FastEthernet0/1');
    t.connect(pc2, 'FastEthernet0', s2, 'FastEthernet0/2');
    t.connect(s1, 'GigabitEthernet0/1', s2, 'GigabitEthernet0/1');
    t.connect(s1, 'GigabitEthernet0/2', r1, 'GigabitEthernet0/0');
    labTopo = t;
    labDevs = [s1, s2, r1, pc1, pc2];
    activeDevId = s1.id;
    labTopo.on(() => refreshSide());
  }

  function refreshSide() {
    const root = document.getElementById('cli-root');
    if (!root || !labTopo) return;
    const dev = labTopo.get(activeDevId);
    if (!dev) return;

    // Mode pills
    const modeBar = root.querySelector('#cli-modes');
    if (modeBar) {
      if (dev.type === 'pc') {
        modeBar.innerHTML = `<span class="mode-pill on">PC Command Prompt</span><span class="muted" style="font-size:12.5px;margin-left:6px">IP: ${dev.ip || 'unset'} · GW: ${dev.gateway || 'unset'}</span>`;
      } else {
        const S = IOS.sessions[dev.id];
        const m = S ? S.mode : 'boot';
        const pills = [
          ['user', 'User EXEC (>)'],
          ['priv', 'Privileged (#)'],
          ['config', 'Global (config)#'],
          ['vlan', 'VLAN (config-vlan)#'],
          ['if', 'Interface (config-if)#'],
          ['subif', 'Sub-if (config-subif)#']
        ];
        modeBar.innerHTML = pills.map(([id, label]) => {
          const on = m === id || (id === 'if' && (m === 'ifrange' || m === 'svi'));
          return `<span class="mode-pill ${on ? 'on' : ''}">${label}</span>`;
        }).join('');
      }
    }

    // Visual Panel + Live table
    const panelWrap = root.querySelector('#cli-panel');
    const liveWrap = root.querySelector('#cli-live');
    if (dev.type === 'switch') {
      UI.renderPanel2960(panelWrap, labTopo, dev);
      const rows = Object.keys(dev.vlans).map(Number).filter(v => v < 1002).sort((a, b) => a - b).map(v => {
        const ps = Object.keys(dev.ports)
          .filter(pn => dev.ports[pn].accessVlan === v && Net.swOperMode(labTopo, dev, pn) === 'access')
          .map(pn => pn.replace('FastEthernet', 'Fa').replace('GigabitEthernet', 'Gi'));
        return `<tr><td><span class="dot" style="background:${UI.vlanColor(v)}"></span><b>${v}</b></td><td>${UI.esc(dev.vlans[v].name)}</td><td style="font-family:var(--mono);font-size:12px">${ps.slice(0, 8).join(', ')}${ps.length > 8 ? ` (+${ps.length - 8})` : '' || '—'}</td></tr>`;
      }).join('');
      const trunks = Object.keys(dev.ports).filter(pn => Net.swOperMode(labTopo, dev, pn) === 'trunk' && Net.linkUp(labTopo, dev, pn));
      liveWrap.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center"><h4 style="margin:0">ตาราง VLAN แบบ Real-time (${UI.esc(dev.hostname)})</h4><span class="badge trunk">Trunk Active: ${trunks.length ? trunks.map(p => p.replace('GigabitEthernet', 'Gi')).join(', ') : 'ไม่มี'}</span></div>
        <table><thead><tr><th>VLAN ID</th><th>ชื่อ VLAN</th><th>Access Ports</th></tr></thead><tbody>${rows}</tbody></table>`;
    } else if (dev.type === 'router') {
      panelWrap.innerHTML = `<div class="callout info" style="margin:0;padding:12px 16px;font-size:14px">
        <b>Cisco 2911 ISR (${UI.esc(dev.hostname)})</b> — พอร์ต <code>Gig0/0</code> เชื่อมต่ออยู่กับ <code>S1 (Gig0/2)</code> สำหรับฝึกตั้งค่า Router-on-a-Stick
      </div>`;
      const subs = Object.values(dev.subifs);
      const g0 = Net.ifStatus(labTopo, dev, 'GigabitEthernet0/0');
      liveWrap.innerHTML = `<h4 style="margin:0 0 8px">สถานะ Interface บน ${UI.esc(dev.hostname)}</h4>
        <table><thead><tr><th>Interface</th><th>Encapsulation</th><th>IP Address</th><th>Status</th></tr></thead><tbody>
        <tr><td>Gig0/0 (Main)</td><td>—</td><td>${dev.ports['GigabitEthernet0/0'].ip || 'unassigned'}</td><td>${g0.status}/${g0.protocol}</td></tr>
        ${subs.length ? subs.map(s => {
          const st = Net.ifStatus(labTopo, dev, s.name);
          return `<tr><td>${s.name.replace('GigabitEthernet', 'Gig')}</td><td>802.1Q VLAN ${s.vlan || '—'}</td><td>${s.ip || 'unassigned'}</td><td>${st.status}/${st.protocol}</td></tr>`;
        }).join('') : `<tr><td colspan="4" class="muted">ยังไม่มี Sub-interface — ลองพิมพ์ <code>interface gig0/0.10</code></td></tr>`}
        </tbody></table>`;
    } else {
      panelWrap.innerHTML = `<div class="callout info" style="margin:0;padding:12px 16px;font-size:14px">
        <b>${UI.esc(dev.name)}</b> เชื่อมต่อกับ <b>${dev.name === 'PC1' ? 'S1 (Fa0/1)' : 'S2 (Fa0/2)'}</b> · IP: <code>${dev.ip}</code> · Mask: <code>${dev.mask}</code> · Gateway: <code>${dev.gateway}</code>
      </div>`;
      liveWrap.innerHTML = `<h4 style="margin:0 0 6px">ทดสอบการสื่อสารจาก PC</h4><p class="muted" style="margin:0;font-size:13.5px">ลองพิมพ์ <code>ipconfig</code> หรือ <code>ping ${dev.name === 'PC1' ? '192.168.20.11' : '192.168.10.11'}</code> เพื่อทดสอบหลังจากตั้งค่า VLAN, Trunk และ Router-on-a-Stick เสร็จแล้ว</p>`;
    }
  }

  function renderCheatSheet(root, dev) {
    const box = root.querySelector('#cli-cheat');
    if (dev.type === 'pc') {
      box.innerHTML = `<h3>📋 คำสั่งฝึกใช้บน PC</h3>
        <div class="cheat-group"><h4>Command Prompt</h4>
          <button class="cheat-item" data-cmd="ipconfig"><code>ipconfig</code><small>ดูค่า IP, Subnet Mask, Default Gateway</small></button>
          <button class="cheat-item" data-cmd="ping 192.168.10.1"><code>ping 192.168.10.1</code><small>ทดสอบ ping ไปยัง Gateway VLAN 10</small></button>
          <button class="cheat-item" data-cmd="ping 192.168.20.11"><code>ping 192.168.20.11</code><small>ทดสอบ ping ไปยัง PC2 (VLAN 20)</small></button>
          <button class="cheat-item" data-cmd="ping 192.168.10.11"><code>ping 192.168.10.11</code><small>ทดสอบ ping ไปยัง PC1 (VLAN 10)</small></button>
          <button class="cheat-item" data-cmd="cls"><code>cls</code><small>ล้างหน้าจอ</small></button>
        </div>`;
      box.querySelectorAll('.cheat-item').forEach(btn => btn.addEventListener('click', () => {
        const inp = root.querySelector('#cli-term .term-input');
        if (inp) { inp.value = btn.dataset.cmd; inp.focus(); }
      }));
      return;
    }
    const groups = CHEATS[dev.type] || [];
    box.innerHTML = `<h3>📋 คู่มือคำสั่ง (คลิกเพื่อส่งเข้า CLI)</h3>
      <p class="muted" style="font-size:13px;margin:0 0 12px">คลิก 1 ครั้งเพื่อกรอกคำสั่งลงช่องพิมพ์ · ดับเบิลคลิกเพื่อรันทันที</p>
      ${groups.map(g => `<div class="cheat-group"><h4>${g.group}</h4>${
        g.items.map(it => `<button class="cheat-item" data-cmd="${UI.esc(it.cmd)}"><div style="display:flex;justify-content:space-between;gap:8px"><code>${UI.esc(it.cmd)}</code><span class="mode">${UI.esc(it.mode)}</span></div><small>${UI.esc(it.desc)}</small></button>`).join('')
      }</div>`).join('')}`;
    box.querySelectorAll('.cheat-item').forEach(btn => {
      btn.addEventListener('click', () => { if (termHandle) termHandle.insertCommand(btn.dataset.cmd); });
      btn.addEventListener('dblclick', () => { if (termHandle) termHandle.runCommand(btn.dataset.cmd); });
    });
  }

  function selectDevice(devId) {
    activeDevId = devId;
    const root = document.getElementById('cli-root');
    if (!root) return;
    root.querySelectorAll('.dev-tab').forEach(t => t.classList.toggle('active', t.dataset.id === devId));
    const dev = labTopo.get(devId);
    const termBox = root.querySelector('#cli-term');
    if (termHandle && termHandle.destroy) { termHandle.destroy(); termHandle = null; }
    if (dev.type === 'pc') {
      termHandle = UI.mountPcCmd(termBox, labTopo, dev);
    } else {
      termHandle = UI.mountTerminal(termBox, labTopo, dev, () => refreshSide());
    }
    renderCheatSheet(root, dev);
    refreshSide();
  }

  function init() {
    const root = document.getElementById('cli-root');
    if (!root) return;
    if (!labTopo) buildLabTopo();

    root.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:end;flex-wrap:wrap;gap:12px;margin-bottom:20px">
        <div>
          <span class="eyebrow">CISCO IOS SIMULATOR</span>
          <h1 style="margin:4px 0">ห้องฝึกพิมพ์คำสั่ง CLI เสมือนจริง</h1>
          <p class="muted" style="margin:0">ผังจำลอง: <b>PC1</b> (Fa0/1) — <b>S1</b> (Gi0/1 ↔ Gi0/1) — <b>S2</b> (Fa0/2) — <b>PC2</b> และ <b>S1</b> (Gi0/2 ↔ Gi0/0) — <b>R1</b> · รองรับคำสั่งย่อ, <span class="kbd">Tab</span>, <span class="kbd">?</span> และ <span class="kbd">Ctrl+Z</span></p>
        </div>
        <div style="display:flex;gap:8px">
          <button class="btn btn-sm" id="cli-demo">⚡ โหลดตัวอย่าง Config สำเร็จรูป</button>
          <button class="btn btn-sm btn-danger" id="cli-reset">↺ รีเซ็ตอุปกรณ์ทั้งหมด</button>
        </div>
      </div>
      <div class="cli-layout">
        <div class="cli-main">
          <div class="glass cli-term-wrap">
            <div class="dev-tabs" id="cli-tabs">
              ${labDevs.map(d => `<div class="dev-tab ${d.id === activeDevId ? 'active' : ''}" data-id="${d.id}">${UI.Icons[d.type]}<span>${UI.esc(d.name)}</span></div>`).join('')}
            </div>
            <div class="mode-indicator" id="cli-modes"></div>
            <div id="cli-term" style="flex:1;min-height:0"></div>
          </div>
          <div class="glass" style="padding:16px" id="cli-panel"></div>
          <div class="glass vlan-live" id="cli-live"></div>
        </div>
        <aside class="glass cheat" id="cli-cheat"></aside>
      </div>`;

    root.querySelectorAll('.dev-tab').forEach(t => t.addEventListener('click', () => selectDevice(t.dataset.id)));
    root.querySelector('#cli-reset').addEventListener('click', () => {
      buildLabTopo();
      init();
      UI.toast('รีเซ็ตอุปกรณ์ใน CLI Lab กลับเป็นค่าเริ่มต้นแล้ว');
    });
    root.querySelector('#cli-demo').addEventListener('click', () => {
      const s1 = labTopo.byName('S1'), s2 = labTopo.byName('S2'), r1 = labTopo.byName('R1');
      const runBatch = (dev, cmds) => {
        const S = IOS.sessions[dev.id] || new IOS.Session(labTopo, dev);
        if (!S.started) { S.start(); S.submit(''); }
        S.ctrlZ();
        cmds.forEach(c => S.submit(c));
      };
      runBatch(s1, ['enable', 'conf t', 'hostname S1', 'vlan 10', 'name SALES', 'vlan 20', 'name IT',
        'int fa0/1', 'sw mode access', 'sw access vlan 10', 'int gig0/1', 'sw mode trunk',
        'int gig0/2', 'sw mode trunk', 'end']);
      runBatch(s2, ['enable', 'conf t', 'hostname S2', 'vlan 10', 'name SALES', 'vlan 20', 'name IT',
        'int fa0/2', 'sw mode access', 'sw access vlan 20', 'int gig0/1', 'sw mode trunk', 'end']);
      runBatch(r1, ['enable', 'conf t', 'hostname R1', 'int gig0/0', 'no shutdown',
        'int gig0/0.10', 'encapsulation dot1Q 10', 'ip address 192.168.10.1 255.255.255.0',
        'int gig0/0.20', 'encapsulation dot1Q 20', 'ip address 192.168.20.1 255.255.255.0', 'end']);
      selectDevice(activeDevId);
      UI.toast('โหลดตัวอย่าง Config VLAN 10/20 + Trunk + Router-on-a-Stick แล้ว! ลองกดแท็บ PC1 แล้วพิมพ์ ping 192.168.20.11', 'ok');
    });

    selectDevice(activeDevId);
  }

  global.CLILab = { init };
})(window);
