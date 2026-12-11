/* =====================================================================
 * ios-engine.js — ตัวจำลอง Cisco IOS CLI (Catalyst 2960 / ISR 2911)
 * รองรับ: โหมดคำสั่ง, คำสั่งย่อ, ? help, Tab completion, ข้อความ error
 * แบบ IOS จริง, --More--, syslog, show commands ที่ใช้ในบทเรียน VLAN
 * ===================================================================== */
(function (global) {
  'use strict';
  const Net = global.Net;

  /* ------------------------------------------------------------------ */
  /* Utilities                                                          */
  /* ------------------------------------------------------------------ */
  const pad = (s, n) => s + ' '.repeat(Math.max(0, n - s.length));
  function tokenize(line) {
    const out = []; const re = /\S+/g; let m;
    while ((m = re.exec(line))) out.push({ text: m[0], start: m.index });
    return out;
  }
  function shortIf(name) {
    return name.replace('FastEthernet', 'Fa').replace('GigabitEthernet', 'Gig');
  }
  function fakeHash(str, salt) {
    let h = 5381; for (const c of (salt + str)) h = ((h << 5) + h + c.charCodeAt(0)) >>> 0;
    const chars = './0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
    let s = ''; let x = h;
    for (let i = 0; i < 22; i++) { s += chars[x % 64]; x = ((x * 1103515245 + 12345) >>> 0) ^ (h >>> (i % 13)); }
    return s;
  }
  function type7(str) {
    let s = '08'; for (let i = 0; i < str.length; i++) s += ((str.charCodeAt(i) ^ (0x2b + i * 7)) & 255).toString(16).toUpperCase().padStart(2, '0');
    return s;
  }

  const IFACE_TYPES = {
    switch: [['FastEthernet', 'FastEthernet IEEE 802.3'], ['GigabitEthernet', 'GigabitEthernet IEEE 802.3z'], ['Vlan', 'Catalyst Vlans']],
    router: [['GigabitEthernet', 'GigabitEthernet IEEE 802.3z']]
  };

  /** แปลงชื่อ interface (รองรับ fa0/1, f0/1, fa 0/1, gig0/0.10, vlan 10) */
  function parseIface(tk, i, S) {
    const dev = S.dev;
    const types = IFACE_TYPES[dev.type];
    const m = tk[i].text.match(/^([A-Za-z-]+)([\d\/.]*)$/);
    if (!m) return null;
    const pre = m[1].toLowerCase();
    const cand = types.filter(t => t[0].toLowerCase().startsWith(pre));
    if (cand.length !== 1) return null;
    const type = cand[0][0];
    let num = m[2], consumed = 1;
    if (!num) {
      if (tk[i + 1] && /^[\d\/.]+$/.test(tk[i + 1].text)) { num = tk[i + 1].text; consumed = 2; }
      else return { incomplete: true };
    }
    if (type === 'Vlan') {
      if (!/^\d+$/.test(num) || +num < 1 || +num > 4094) return null;
      return { consumed, value: 'Vlan' + (+num) };
    }
    const pm = num.match(/^0\/(\d+)(?:\.(\d+))?$/);
    if (!pm) return null;
    const base = type + '0/' + (+pm[1]);
    if (!dev.ports[base]) return null;
    if (pm[2] !== undefined) {
      if (dev.type !== 'router' || +pm[2] < 1) return null;
      return { consumed, value: base + '.' + (+pm[2]) };
    }
    return { consumed, value: base };
  }

  /** interface range fa0/1 - 12 , fa0/1-12, f0/1-5,f0/7 */
  function parseRange(tk, i, S) {
    const raw = S.line.slice(tk[i].start).trim().replace(/\s*-\s*/g, '-').replace(/\s*,\s*/g, ',');
    const parts = raw.split(',');
    const list = [];
    let lastType = null;
    for (const part of parts) {
      const m = part.match(/^([A-Za-z]*)\s*0\/(\d+)(?:-(?:[A-Za-z]*\s*0\/)?(\d+))?$/);
      if (!m) return null;
      let type = lastType;
      if (m[1]) {
        const cand = IFACE_TYPES[S.dev.type].filter(t => t[0] !== 'Vlan' && t[0].toLowerCase().startsWith(m[1].toLowerCase()));
        if (cand.length !== 1) return null;
        type = cand[0][0];
      }
      if (!type) return null;
      lastType = type;
      const a = +m[2], b = m[3] ? +m[3] : a;
      if (a > b) return null;
      for (let n = a; n <= b; n++) {
        const nm = type + '0/' + n;
        if (!S.dev.ports[nm]) return null;
        if (!list.includes(nm)) list.push(nm);
      }
    }
    return list.length ? { consumed: tk.length - i, value: list } : null;
  }

  /* ------------------------------------------------------------------ */
  /* Command-tree DSL                                                   */
  /* ------------------------------------------------------------------ */
  const K = (kw, help, children, run, when) => ({ kw, help, children: children || [], run: run || null, when });
  const P = (param, help, match, children, run, extra) => Object.assign({ param, help, match, children: children || [], run: run || null }, extra || {});
  const M = {
    num: (a, b) => (tk, i) => (/^\d+$/.test(tk[i].text) && +tk[i].text >= a && +tk[i].text <= b) ? { consumed: 1, value: +tk[i].text } : null,
    word: () => (tk, i) => ({ consumed: 1, value: tk[i].text }),
    line: () => (tk, i, S) => ({ consumed: tk.length - i, value: S.line.slice(tk[i].start).trim() }),
    ip: () => (tk, i) => Net.ipValid(tk[i].text) ? { consumed: 1, value: tk[i].text } : null,
    vlist: () => (tk, i) => { const r = Net.parseVlanList(tk[i].text); return r ? { consumed: 1, value: r } : null; },
    iface: () => (tk, i, S) => parseIface(tk, i, S),
    range: () => (tk, i, S) => parseRange(tk, i, S)
  };
  const IFACE_PARAM = (children, run) => P('IFACE', '', M.iface(), children, run, { ifaceList: true });

  function walk(tree, tokens, S) {
    let list = tree, node = null; const vals = [], kws = [];
    let i = 0;
    while (i < tokens.length) {
      const tt = tokens[i].text.toLowerCase();
      const vis = list.filter(n => !n.when || n.when(S));
      const kms = vis.filter(n => n.kw && n.kw.toLowerCase().startsWith(tt));
      const ch = kms.find(n => n.kw.toLowerCase() === tt) || (kms.length === 1 ? kms[0] : null);
      if (!ch && kms.length > 1) return { err: 'ambiguous', i };
      if (ch) { kws.push(ch.kw); node = ch; list = ch.children; i++; continue; }
      let ok = false;
      for (const p of vis.filter(n => n.param)) {
        const r = p.match(tokens, i, S);
        if (r) {
          if (r.incomplete) return { err: 'incomplete', i };
          vals.push(r.value); node = p; list = p.children; i += r.consumed; ok = true; break;
        }
      }
      if (!ok) return { err: 'invalid', i };
    }
    return { node, list, vals, kws };
  }

  /* ------------------------------------------------------------------ */
  /* Show commands                                                       */
  /* ------------------------------------------------------------------ */
  function showVlanBrief(S) {
    const d = S.dev, topo = S.topo;
    let o = 'VLAN Name                             Status    Ports\n' +
            '---- -------------------------------- --------- -------------------------------\n';
    Object.keys(d.vlans).map(Number).sort((a, b) => a - b).forEach(v => {
      const ports = Object.keys(d.ports).filter(pn => d.ports[pn].accessVlan === v && Net.swOperMode(topo, d, pn) === 'access').map(shortIf);
      const lines = [];
      for (let k = 0; k < ports.length; k += 4) lines.push(ports.slice(k, k + 4).join(', ') + (k + 4 < ports.length ? ',' : ''));
      o += pad(String(v), 5) + pad(d.vlans[v].name, 33) + pad('active', 10) + (lines[0] || '') + '\n';
      for (let k = 1; k < lines.length; k++) o += ' '.repeat(48) + lines[k] + '\n';
    });
    S.page(o);
  }
  function showInterfacesTrunk(S) {
    const d = S.dev, topo = S.topo;
    const trunks = Object.keys(d.ports).filter(pn => Net.swOperMode(topo, d, pn) === 'trunk' && Net.linkUp(topo, d, pn));
    if (!trunks.length) return;
    let o = 'Port        Mode         Encapsulation  Status        Native vlan\n';
    trunks.forEach(pn => {
      const p = d.ports[pn];
      const mode = p.mode === 'trunk' ? 'on' : p.mode === 'dynamic desirable' ? 'desirable' : 'auto';
      o += pad(shortIf(pn), 12) + pad(mode, 13) + pad('802.1q', 15) + pad('trunking', 14) + p.nativeVlan + '\n';
    });
    o += '\nPort        Vlans allowed on trunk\n';
    trunks.forEach(pn => { const p = d.ports[pn]; o += pad(shortIf(pn), 12) + (p.allowed === 'all' ? '1-1005' : (p.allowed.length ? Net.compressList(p.allowed) : 'none')) + '\n'; });
    const active = pn => { const p = d.ports[pn]; return Object.keys(d.vlans).map(Number).filter(v => v < 1002 && Net.allowedHas(p, v)); };
    o += '\nPort        Vlans allowed and active in management domain\n';
    trunks.forEach(pn => { const a = active(pn); o += pad(shortIf(pn), 12) + (a.length ? Net.compressList(a) : 'none') + '\n'; });
    o += '\nPort        Vlans in spanning tree forwarding state and not pruned\n';
    trunks.forEach(pn => { const a = active(pn); o += pad(shortIf(pn), 12) + (a.length ? Net.compressList(a) : 'none') + '\n'; });
    S.page(o);
  }
  function allIfNames(d) {
    let names = Object.keys(d.ports);
    if (d.type === 'router') {
      const subs = Object.keys(d.subifs);
      names = names.reduce((acc, n) => acc.concat(n, subs.filter(s => s.split('.')[0] === n).sort((a, b) => +a.split('.')[1] - +b.split('.')[1])), []);
      names.push('Vlan1');
    } else {
      names = names.concat(Object.keys(d.svis).map(Number).sort((a, b) => a - b).map(v => 'Vlan' + v));
    }
    return names;
  }
  function showIpIntBrief(S) {
    const d = S.dev;
    let o = 'Interface              IP-Address      OK? Method Status                Protocol \n';
    allIfNames(d).forEach(n => {
      let ip = 'unassigned';
      if (d.type === 'router') { const x = n.includes('.') ? d.subifs[n] : d.ports[n]; if (x && x.ip) ip = x.ip; }
      else if (n.startsWith('Vlan')) { const s = d.svis[+n.slice(4)]; if (s && s.ip) ip = s.ip; }
      const st = Net.ifStatus(S.topo, d, n);
      o += pad(n, 23) + pad(ip, 16) + 'YES ' + pad(ip === 'unassigned' ? 'unset' : 'manual', 7) + pad(st.status, 22) + st.protocol + ' \n';
    });
    S.page(o);
  }
  function showInterfaces(S) {
    const d = S.dev; let o = '';
    allIfNames(d).forEach(n => {
      const st = Net.ifStatus(S.topo, d, n);
      o += `${n} is ${st.status}, line protocol is ${st.protocol}${d.type === 'switch' && !n.startsWith('Vlan') ? (st.protocol === 'up' ? ' (connected)' : ' (disabled)') : ''}\n`;
      o += `  Hardware is ${n.startsWith('Vlan') ? 'CPU Interface' : n.startsWith('Fast') ? 'Lance' : 'CN Gigabit Ethernet'}, address is 00${(d.id.charCodeAt(3) * 7 % 99).toString().padStart(2, '0')}.${(n.length * 1234 % 9999).toString(16).padStart(4, '0')}.${(n.charCodeAt(n.length - 1) * 321 % 9999).toString(16).padStart(4, '0')}\n`;
      o += `  MTU 1500 bytes, BW ${n.startsWith('Fast') ? '100000' : '1000000'} Kbit, DLY 100 usec,\n     reliability 255/255, txload 1/255, rxload 1/255\n  Encapsulation ARPA, loopback not set\n`;
    });
    S.page(o);
  }
  function showVersion(S) {
    const d = S.dev;
    const o = d.type === 'switch'
      ? `Cisco IOS Software, C2960 Software (C2960-LANBASEK9-M), Version 15.0(2)SE4, RELEASE SOFTWARE (fc1)
Technical Support: http://www.cisco.com/techsupport
Copyright (c) 1986-2013 by Cisco Systems, Inc.
Compiled Wed 26-Jun-13 02:49 by mnguyen

ROM: Bootstrap program is C2960 boot loader
BOOTLDR: C2960 Boot Loader (C2960-HBOOT-M) Version 12.2(25r)FX, RELEASE SOFTWARE (fc4)

${d.hostname} uptime is 12 minutes
System returned to ROM by power-on
System image file is "flash:c2960-lanbasek9-mz.150-2.SE4.bin"

cisco WS-C2960-24TT-L (PowerPC405) processor (revision B0) with 65536K bytes of memory.
24 FastEthernet interfaces
2 Gigabit Ethernet interfaces
64K bytes of flash-simulated non-volatile configuration memory.

Switch Ports Model              SW Version            SW Image
------ ----- -----              ----------            ----------
*    1 26    WS-C2960-24TT-L    15.0(2)SE4            C2960-LANBASEK9-M

Configuration register is 0xF
`
      : `Cisco IOS Software, C2900 Software (C2900-UNIVERSALK9-M), Version 15.1(4)M5, RELEASE SOFTWARE (fc2)
Technical Support: http://www.cisco.com/techsupport
Copyright (c) 1986-2012 by Cisco Systems, Inc.
Compiled Thurs 5-Jan-12 15:41 by pt_team

ROM: System Bootstrap, Version 15.1(4)M4, RELEASE SOFTWARE (fc1)
cisco2911 uptime is 12 minutes
System returned to ROM by power-on
System image file is "flash0:c2900-universalk9-mz.SPA.151-1.M4.bin"

Cisco CISCO2911/K9 (revision 1.0) with 491520K/32768K bytes of memory.
3 Gigabit Ethernet interfaces
DRAM configuration is 64 bits wide with parity disabled.
255K bytes of non-volatile configuration memory.
249856K bytes of ATA System CompactFlash 0 (Read/Write)

Configuration register is 0x2102
`;
    S.page(o);
  }

  /* ---------------- running-config generator ---------------- */
  function runningConfig(d) {
    const L = [];
    const pw = p => d.servicePE ? '7 ' + type7(p) : p;
    L.push('!');
    L.push(d.type === 'switch' ? 'version 15.0' : 'version 15.1');
    L.push('no service timestamps log datetime msec', 'no service timestamps debug datetime msec');
    L.push(d.servicePE ? 'service password-encryption' : 'no service password-encryption');
    L.push('!', 'hostname ' + d.hostname, '!');
    if (d.enableSecret) L.push('enable secret 5 $1$mERr$' + fakeHash(d.enableSecret, 'mERr'));
    if (d.enablePassword) L.push('enable password ' + pw(d.enablePassword));
    L.push('!', '!', '!');
    if (d.type === 'router') L.push('!', 'no ip cef', 'no ipv6 cef', '!', '!', '!', 'license udi pid CISCO2911/K9 sn FTX1524ZX9K-', '!', '!');
    L.push('spanning-tree mode pvst');
    if (d.type === 'switch') L.push('spanning-tree extend system-id');
    L.push('!');
    if (d.type === 'switch') {
      Object.values(d.ports).forEach(p => {
        L.push('interface ' + p.name);
        if (p.description) L.push(' description ' + p.description);
        if (p.accessVlan !== 1) L.push(' switchport access vlan ' + p.accessVlan);
        if (p.nativeVlan !== 1) L.push(' switchport trunk native vlan ' + p.nativeVlan);
        if (p.allowed !== 'all') L.push(' switchport trunk allowed vlan ' + (p.allowed.length ? Net.compressList(p.allowed) : 'none'));
        if (p.mode !== 'dynamic auto') L.push(' switchport mode ' + p.mode);
        if (p.nonegotiate) L.push(' switchport nonegotiate');
        if (p.shutdown) L.push(' shutdown');
        L.push('!');
      });
      Object.keys(d.svis).map(Number).sort((a, b) => a - b).forEach(v => {
        const s = d.svis[v];
        L.push('interface Vlan' + v);
        if (s.description) L.push(' description ' + s.description);
        L.push(s.ip ? ' ip address ' + s.ip + ' ' + s.mask : ' no ip address');
        if (s.shutdown) L.push(' shutdown');
        L.push('!');
      });
      if (d.defaultGateway) L.push('ip default-gateway ' + d.defaultGateway);
    } else {
      allIfNames(d).forEach(n => {
        if (n === 'Vlan1') { L.push('interface Vlan1', ' no ip address', ' shutdown', '!'); return; }
        const sub = n.includes('.');
        const x = sub ? d.subifs[n] : d.ports[n];
        L.push('interface ' + n);
        if (x.description) L.push(' description ' + x.description);
        if (sub && x.vlan) L.push(' encapsulation dot1Q ' + x.vlan + (x.native ? ' native' : ''));
        L.push(x.ip ? ' ip address ' + x.ip + ' ' + x.mask : ' no ip address');
        if (!sub) L.push(' duplex auto', ' speed auto');
        if (x.shutdown) L.push(' shutdown');
        L.push('!');
      });
      L.push('ip classless', '!', 'ip flow-export version 9');
    }
    L.push('!');
    if (d.banner) L.push('banner motd ^C' + d.banner + '^C');
    L.push('!', '!', '!', 'line con 0');
    if (d.lines.con.password) L.push(' password ' + pw(d.lines.con.password));
    if (d.lines.con.logsync) L.push(' logging synchronous');
    if (d.lines.con.login) L.push(' login');
    L.push('!');
    if (d.type === 'router') L.push('line aux 0', '!');
    L.push('line vty 0 4');
    if (d.lines.vty.password) L.push(' password ' + pw(d.lines.vty.password));
    if (d.lines.vty.login) L.push(' login');
    if (d.type === 'switch') { L.push('line vty 5 15'); if (d.lines.vty.password) L.push(' password ' + pw(d.lines.vty.password)); if (d.lines.vty.login) L.push(' login'); }
    L.push('!', '!', '!', 'end');
    const body = L.join('\n') + '\n';
    return 'Building configuration...\n\nCurrent configuration : ' + body.length + ' bytes\n' + body;
  }

  /* ------------------------------------------------------------------ */
  /* Interface state change helpers (syslog)                             */
  /* ------------------------------------------------------------------ */
  function notifyPeer(S, portName, msg) {
    const peer = S.topo.peer(S.dev, portName);
    if (peer && IOS.sessions[peer.dev.id]) IOS.sessions[peer.dev.id].syslog(msg.replace(/\{IF\}/g, peer.port.name));
  }
  function setShutdown(S, name, down) {
    const d = S.dev;
    if (d.type === 'switch' && name.startsWith('Vlan')) {
      const v = +name.slice(4); const s = d.svis[v];
      if (s.shutdown === down) return;
      s.shutdown = down;
      if (down) S.syslog(`%LINK-5-CHANGED: Interface ${name}, changed state to administratively down\n\n%LINEPROTO-5-UPDOWN: Line protocol on Interface ${name}, changed state to down`);
      else {
        S.syslog(`%LINK-5-CHANGED: Interface ${name}, changed state to up`);
        if (Net.sviActive(S.topo, d, v)) S.syslog(`%LINEPROTO-5-UPDOWN: Line protocol on Interface ${name}, changed state to up`);
      }
      return;
    }
    if (name.includes('.')) {
      const s = d.subifs[name];
      if (s.shutdown === down) return;
      const parentUp = Net.linkUp(S.topo, d, name.split('.')[0]);
      s.shutdown = down;
      if (down) S.syslog(`%LINK-5-CHANGED: Interface ${name}, changed state to administratively down\n\n%LINEPROTO-5-UPDOWN: Line protocol on Interface ${name}, changed state to down`);
      else if (parentUp) S.syslog(`%LINK-5-CHANGED: Interface ${name}, changed state to up\n\n%LINEPROTO-5-UPDOWN: Line protocol on Interface ${name}, changed state to up`);
      S.topo.emit('config', d);
      return;
    }
    const p = d.ports[name];
    if (p.shutdown === down) return;
    const wasUp = Net.linkUp(S.topo, d, name);
    p.shutdown = down;
    const isUp = Net.linkUp(S.topo, d, name);
    if (down) {
      S.syslog(`%LINK-5-CHANGED: Interface ${name}, changed state to administratively down` + (wasUp ? `\n\n%LINEPROTO-5-UPDOWN: Line protocol on Interface ${name}, changed state to down` : ''));
      if (wasUp) notifyPeer(S, name, '%LINK-3-UPDOWN: Interface {IF}, changed state to down\n\n%LINEPROTO-5-UPDOWN: Line protocol on Interface {IF}, changed state to down');
    } else {
      if (isUp) {
        S.syslog(`%LINK-5-CHANGED: Interface ${name}, changed state to up\n\n%LINEPROTO-5-UPDOWN: Line protocol on Interface ${name}, changed state to up`);
        notifyPeer(S, name, '%LINK-5-CHANGED: Interface {IF}, changed state to up\n\n%LINEPROTO-5-UPDOWN: Line protocol on Interface {IF}, changed state to up');
        if (d.type === 'router') Object.values(d.subifs).filter(s => s.parent === name && !s.shutdown).forEach(s =>
          S.syslog(`%LINK-5-CHANGED: Interface ${s.name}, changed state to up\n\n%LINEPROTO-5-UPDOWN: Line protocol on Interface ${s.name}, changed state to up`));
      } else {
        S.syslog(`%LINK-5-CHANGED: Interface ${name}, changed state to down`);
      }
      const link = S.topo.linkOf(d, name);
      if (link) link.upSince = Date.now();
    }
    S.topo.emit('config', d);
  }

  function forIfaces(S, fn) { S.ifaces.forEach(n => fn(S.dev.ports[n], n)); S.topo.emit('config', S.dev); }

  function setMode(S, n, mode) {
    const p = S.dev.ports[n];
    const before = Net.swOperMode(S.topo, S.dev, n);
    p.mode = mode;
    const after = Net.swOperMode(S.topo, S.dev, n);
    if (before !== after && Net.linkUp(S.topo, S.dev, n)) {
      S.syslog(`%LINEPROTO-5-UPDOWN: Line protocol on Interface ${n}, changed state to down\n\n%LINEPROTO-5-UPDOWN: Line protocol on Interface ${n}, changed state to up`);
      notifyPeer(S, n, '%LINEPROTO-5-UPDOWN: Line protocol on Interface {IF}, changed state to down\n\n%LINEPROTO-5-UPDOWN: Line protocol on Interface {IF}, changed state to up');
    }
  }

  function ensureVlan(S, v, announce) {
    if (!S.dev.vlans[v]) {
      if (announce) S.out(`% Access VLAN does not exist. Creating vlan ${v}\n`);
      S.dev.vlans[v] = { name: 'VLAN' + String(v).padStart(4, '0') };
    }
  }

  /* ------------------------------------------------------------------ */
  /* Trees                                                               */
  /* ------------------------------------------------------------------ */
  const isPriv = S => S.mode !== 'user';
  const isSw = S => S.dev.type === 'switch';

  function pingCmd(S, ip) {
    const topo = S.topo;
    const src = Net.sourceEndpoint(topo, S.dev, ip);
    S.out('Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to ' + ip + ', timeout is 2 seconds:\n');
    const res = src ? Net.ping(topo, src, ip) : { ok: false };
    let marks, okc;
    if (res.ok) {
      const first = !S.dev.arp.has(ip) && !res.self;
      S.dev.arp.add(ip);
      marks = first ? '.!!!!' : '!!!!!'; okc = first ? 4 : 5;
    } else { marks = '.....'; okc = 0; }
    S.outAsync(marks, () => {
      S.out('\nSuccess rate is ' + (okc * 20) + ' percent (' + okc + '/5)' + (okc ? ', round-trip min/avg/max = 0/0/1 ms' : '') + '\n');
    });
    if (IOS.onPing) IOS.onPing(S.dev, ip, res);
  }

  const SHOW = () => K('show', 'Show running system information', [
    K('running-config', 'Current operating configuration', [], S => S.page(runningConfig(S.dev)), isPriv),
    K('startup-config', 'Contents of startup configuration', [], S => S.dev.startup ? S.page(S.dev.startup.replace('Building configuration...\n\nCurrent configuration', 'Using ' + S.dev.startup.length + ' bytes').replace(/^Using (\d+) bytes : \d+ bytes\n/, 'Using $1 bytes\n')) : S.out('startup-config is not present\n'), isPriv),
    K('vlan', 'VTP VLAN status', [K('brief', 'VTP all VLAN status in brief', [], showVlanBrief)], showVlanBrief, isSw),
    K('interfaces', 'Interface status and configuration', [K('trunk', 'Show interface trunk information', [], showInterfacesTrunk, isSw)], showInterfaces),
    K('ip', 'IP information', [K('interface', 'IP interface status and configuration', [K('brief', 'Brief summary of IP status and configuration', [], showIpIntBrief)])]),
    K('version', 'System hardware and software status', [], showVersion),
    K('history', 'Display the session command history', [], S => S.out(S.history.slice(-10).map(h => '  ' + h).join('\n') + '\n'))
  ]);

  const PING = () => K('ping', 'Send echo messages', [P('WORD', 'Ping destination address or hostname', M.ip(), [], (S, v) => pingCmd(S, v[0]))]);

  const EXEC_TREE = () => [
    K('configure', 'Enter configuration mode', [K('terminal', 'Configure from the terminal', [], S => S.enterConfig())], null, isPriv),
    K('copy', 'Copy from one file to another', [K('running-config', 'Copy from current system configuration', [K('startup-config', 'Copy to startup configuration', [], S => S.copyRunStart())])], null, isPriv),
    K('disable', 'Turn off privileged commands', [], S => { S.mode = 'user'; }, isPriv),
    K('enable', 'Turn on privileged commands', [], S => S.doEnable()),
    K('exit', 'Exit from the EXEC', [], S => S.logout()),
    K('logout', 'Exit from the EXEC', [], S => S.logout()),
    PING(),
    SHOW(),
    K('terminal', 'Set terminal line parameters', [K('length', 'Set number of lines on a screen', [P('<0-512>', 'Number of lines on screen (0 for no pausing)', M.num(0, 512), [], (S, v) => { S.termLen = v[0]; })])], null, isPriv),
    K('write', 'Write running configuration to memory, network, or terminal', [K('memory', 'Write to NV memory', [], S => S.writeMem())], S => S.writeMem(), isPriv)
  ];

  const COMMON_CFG = () => [
    K('do', 'To run exec commands in config mode', [P('LINE', 'Exec Command', M.line(), [], (S, v) => S.runDo(v[0]))]),
    K('end', 'Exit from configure mode', [], S => S.endConfig()),
    K('exit', 'Exit from configure mode', [], S => S.exitMode())
  ];

  function lineTree() {
    return [
      K('line', 'Configure a terminal line', [
        K('console', 'Primary terminal line', [P('<0-0>', 'First Line number', M.num(0, 0), [], S => { S.mode = 'line'; S.lineCtx = 'con'; })]),
        K('vty', 'Virtual terminal', [P('<0-15>', 'First Line number', M.num(0, 15), [P('<1-15>', 'Last Line number', M.num(1, 15), [], S => { S.mode = 'line'; S.lineCtx = 'vty'; })], S => { S.mode = 'line'; S.lineCtx = 'vty'; })])
      ])
    ];
  }

  function interfaceCmd(S, name) {
    const d = S.dev;
    if (name.startsWith('Vlan')) {
      if (d.type !== 'switch') return S.out('% Invalid interface\n');
      const v = +name.slice(4);
      if (!d.svis[v]) {
        d.svis[v] = { ip: null, mask: null, shutdown: false, description: '' };
        S.syslog(`%LINK-5-CHANGED: Interface ${name}, changed state to up`);
        if (Net.sviActive(S.topo, d, v)) S.syslog(`%LINEPROTO-5-UPDOWN: Line protocol on Interface ${name}, changed state to up`);
      }
      S.mode = 'svi'; S.ifaces = [name]; return;
    }
    if (name.includes('.')) {
      if (!d.subifs[name]) {
        d.subifs[name] = { name, parent: name.split('.')[0], vlan: null, native: false, ip: null, mask: null, shutdown: false, description: '' };
        if (Net.linkUp(S.topo, d, name.split('.')[0]))
          S.syslog(`%LINK-5-CHANGED: Interface ${name}, changed state to up\n\n%LINEPROTO-5-UPDOWN: Line protocol on Interface ${name}, changed state to up`);
      }
      S.mode = 'subif'; S.ifaces = [name]; return;
    }
    S.mode = 'if'; S.ifaces = [name];
  }

  const GLOBAL_TREE = (type) => {
    const t = [
      K('hostname', 'Set system\'s network name', [P('WORD', 'This system\'s network name', M.word(), [], (S, v) => {
        if (!/^[A-Za-z]/.test(v[0])) return S.out('% Hostname contains one or more illegal characters.\n');
        S.dev.hostname = v[0].slice(0, 63); S.topo.emit('config', S.dev);
      })]),
      K('interface', 'Select an interface to configure', [
        IFACE_PARAM([], (S, v) => interfaceCmd(S, v[0])),
        ...(type === 'switch' ? [K('range', 'interface range command', [P('IFLIST', 'Interface range e.g. FastEthernet0/1 - 24', M.range(), [], (S, v) => { S.mode = 'ifrange'; S.ifaces = v[0]; })])] : [])
      ]),
      K('enable', 'Modify enable password parameters', [
        K('secret', 'Assign the privileged level secret', [P('LINE', 'The UNENCRYPTED (cleartext) \'enable\' secret', M.word(), [], (S, v) => { S.dev.enableSecret = v[0]; })]),
        K('password', 'Assign the privileged level password', [P('LINE', 'The UNENCRYPTED (cleartext) \'enable\' password', M.word(), [], (S, v) => { S.dev.enablePassword = v[0]; })])
      ]),
      ...lineTree(),
      K('service', 'Modify use of network based services', [K('password-encryption', 'Encrypt system passwords', [], S => { S.dev.servicePE = true; })]),
      K('banner', 'Define a login banner', [K('motd', 'Set Message of the Day banner', [P('LINE', 'c banner-text c, where \'c\' is a delimiting character', M.line(), [], (S, v) => {
        const s = v[0]; const c = s[0]; const end = s.indexOf(c, 1);
        S.dev.banner = end > 0 ? s.slice(1, end) : s.slice(1);
      })])]),
      K('no', 'Negate a command or set its defaults', [
        K('hostname', 'Set system\'s network name', [], S => { S.dev.hostname = S.dev.type === 'switch' ? 'Switch' : 'Router'; S.topo.emit('config', S.dev); }),
        K('enable', 'Modify enable password parameters', [K('secret', 'Assign the privileged level secret', [], S => { S.dev.enableSecret = null; }), K('password', 'Assign the privileged level password', [], S => { S.dev.enablePassword = null; })]),
        K('service', 'Modify use of network based services', [K('password-encryption', 'Encrypt system passwords', [], S => { S.dev.servicePE = false; })]),
        K('banner', 'Define a login banner', [K('motd', 'Set Message of the Day banner', [], S => { S.dev.banner = null; })]),
        ...(type === 'switch' ? [
          K('vlan', 'Vlan commands', [P('WORD', 'ISL VLAN IDs 1-1005', M.vlist(), [], (S, v) => {
            v[0].forEach(id => {
              if (id === 1) return S.out('Default VLAN 1 may not be deleted.\n');
              if (id >= 1002 && id <= 1005) return S.out(`Default VLAN ${id} may not be deleted.\n`);
              delete S.dev.vlans[id];
            });
            S.topo.emit('config', S.dev);
          })]),
          K('ip', 'Global IP configuration subcommands', [K('default-gateway', 'Specify default gateway (if not routing IP)', [], S => { S.dev.defaultGateway = null; })])
        ] : []),
        K('interface', 'Select an interface to configure', [IFACE_PARAM([], (S, v) => {
          const n = v[0];
          if (S.dev.type === 'router' && n.includes('.')) { delete S.dev.subifs[n]; S.topo.emit('config', S.dev); }
          else if (S.dev.type === 'switch' && n.startsWith('Vlan')) { delete S.dev.svis[+n.slice(4)]; S.topo.emit('config', S.dev); }
          else S.out('% Removal of physical interfaces is not permitted\n');
        })])
      ]),
      ...COMMON_CFG()
    ];
    if (type === 'switch') {
      t.push(K('vlan', 'Vlan commands', [P('<1-4094>', 'ISL VLAN IDs 1-1005', M.vlist(), [], (S, v) => {
        for (const id of v[0]) if (id >= 1002 && id <= 1005) { S.out(`Default VLAN ${id} may not be modified.\n`); return; }
        v[0].forEach(id => ensureVlan(S, id, false));
        S.mode = 'vlan'; S.vlanCtx = v[0]; S.topo.emit('config', S.dev);
      })]));
      t.push(K('ip', 'Global IP configuration subcommands', [K('default-gateway', 'Specify default gateway (if not routing IP)', [P('A.B.C.D', 'IP address of default gateway', M.ip(), [], (S, v) => { S.dev.defaultGateway = v[0]; S.topo.emit('config', S.dev); })])]));
    }
    return t;
  };

  const VLAN_TREE = () => [
    K('name', 'Ascii name of the VLAN', [P('WORD', 'The ascii name for the VLAN', M.word(), [], (S, v) => {
      if (S.vlanCtx.includes(1)) return S.out('Default VLAN 1 may not have its name changed.\n');
      if (v[0].length > 32) return S.out('% VLAN name must be 32 characters or fewer.\n');
      S.vlanCtx.forEach(id => { S.dev.vlans[id].name = v[0]; });
      S.topo.emit('config', S.dev);
    })]),
    K('no', 'Negate a command or set its defaults', [K('name', 'Ascii name of the VLAN', [], S => { S.vlanCtx.forEach(id => { if (id !== 1) S.dev.vlans[id].name = 'VLAN' + String(id).padStart(4, '0'); }); })]),
    ...COMMON_CFG()
  ];

  const allowedTree = () => [
    P('WORD', 'VLAN IDs of the allowed VLANs when this port is in trunking mode', M.vlist(), [], (S, v) => forIfaces(S, p => { p.allowed = v[0]; })),
    K('add', 'add VLANs to the current list', [P('WORD', 'VLAN IDs of the allowed VLANs when this port is in trunking mode', M.vlist(), [], (S, v) => forIfaces(S, p => {
      if (p.allowed === 'all') return; p.allowed = [...new Set(p.allowed.concat(v[0]))].sort((a, b) => a - b);
    }))]),
    K('all', 'all VLANs', [], S => forIfaces(S, p => { p.allowed = 'all'; })),
    K('except', 'all VLANs except the following', [P('WORD', 'VLAN IDs of the VLANs that are not allowed', M.vlist(), [], (S, v) => forIfaces(S, p => {
      const a = []; for (let i = 1; i <= 1005; i++) if (!v[0].includes(i)) a.push(i); p.allowed = a;
    }))]),
    K('none', 'no VLANs', [], S => forIfaces(S, p => { p.allowed = []; })),
    K('remove', 'remove VLANs from the current list', [P('WORD', 'VLAN IDs of disallowed VLANS when this port is in trunking mode', M.vlist(), [], (S, v) => forIfaces(S, p => {
      let base = p.allowed === 'all' ? Array.from({ length: 1005 }, (_, i) => i + 1) : p.allowed;
      p.allowed = base.filter(x => !v[0].includes(x));
    }))])
  ];

  const SWIF_TREE = () => [
    K('switchport', 'Set switching mode characteristics', [
      K('access', 'Set access mode characteristics of the interface', [K('vlan', 'Set VLAN when interface is in access mode', [P('<1-4094>', 'VLAN ID of the VLAN when this port is in access mode', M.num(1, 4094), [], (S, v) => {
        if (v[0] >= 1002 && v[0] <= 1005) return S.out('% Invalid VLAN for access port\n');
        ensureVlan(S, v[0], true);
        forIfaces(S, p => { p.accessVlan = v[0]; });
      })])]),
      K('mode', 'Set trunking mode of the interface', [
        K('access', 'Set trunking mode to ACCESS unconditionally', [], S => { S.ifaces.forEach(n => setMode(S, n, 'access')); S.topo.emit('config', S.dev); }),
        K('dynamic', 'Set trunking mode to dynamically negotiate access or trunk mode', [
          K('auto', 'Set trunking mode dynamic negotiation parameter to AUTO', [], S => { S.ifaces.forEach(n => setMode(S, n, 'dynamic auto')); S.topo.emit('config', S.dev); }),
          K('desirable', 'Set trunking mode dynamic negotiation parameter to DESIRABLE', [], S => { S.ifaces.forEach(n => setMode(S, n, 'dynamic desirable')); S.topo.emit('config', S.dev); })
        ]),
        K('trunk', 'Set trunking mode to TRUNK unconditionally', [], S => { S.ifaces.forEach(n => setMode(S, n, 'trunk')); S.topo.emit('config', S.dev); })
      ]),
      K('nonegotiate', 'Device will not engage in negotiation protocol on this interface', [], S => forIfaces(S, p => {
        if (p.mode.startsWith('dynamic')) { S.out('Command rejected: Conflict between \'nonegotiate\' and \'dynamic\' status.\n'); return; } p.nonegotiate = true;
      })),
      K('trunk', 'Set trunking characteristics of the interface', [
        K('allowed', 'Set allowed VLAN characteristics when interface is in trunking mode', [K('vlan', 'Set allowed VLANs when interface is in trunking mode', allowedTree())]),
        K('native', 'Set trunking native characteristics when interface is in trunking mode', [K('vlan', 'Set native VLAN when interface is in trunking mode', [P('<1-4094>', 'VLAN ID of the native VLAN when this port is in trunking mode', M.num(1, 4094), [], (S, v) => forIfaces(S, p => { p.nativeVlan = v[0]; }))])])
      ])
    ]),
    K('shutdown', 'Shutdown the selected interface', [], S => S.ifaces.forEach(n => setShutdown(S, n, true))),
    K('description', 'Interface specific description', [P('LINE', 'Up to 240 characters describing this interface', M.line(), [], (S, v) => forIfaces(S, p => { p.description = v[0].slice(0, 240); }))]),
    K('no', 'Negate a command or set its defaults', [
      K('shutdown', 'Shutdown the selected interface', [], S => S.ifaces.forEach(n => setShutdown(S, n, false))),
      K('description', 'Interface specific description', [], S => forIfaces(S, p => { p.description = ''; })),
      K('switchport', 'Set switching mode characteristics', [
        K('access', 'Set access mode characteristics of the interface', [K('vlan', 'Set VLAN when interface is in access mode', [], S => forIfaces(S, p => { p.accessVlan = 1; }))]),
        K('mode', 'Set trunking mode of the interface', [], S => { S.ifaces.forEach(n => setMode(S, n, 'dynamic auto')); S.topo.emit('config', S.dev); }),
        K('nonegotiate', 'Device will not engage in negotiation protocol on this interface', [], S => forIfaces(S, p => { p.nonegotiate = false; })),
        K('trunk', 'Set trunking characteristics of the interface', [
          K('allowed', 'Set allowed VLAN characteristics when interface is in trunking mode', [K('vlan', 'Set allowed VLANs when interface is in trunking mode', [], S => forIfaces(S, p => { p.allowed = 'all'; }))]),
          K('native', 'Set trunking native characteristics when interface is in trunking mode', [K('vlan', 'Set native VLAN when interface is in trunking mode', [], S => forIfaces(S, p => { p.nativeVlan = 1; }))])
        ])
      ])
    ]),
    ...COMMON_CFG()
  ];

  function ipAddrCmd(getter) {
    return K('ip', 'Interface Internet Protocol config commands', [K('address', 'Set the IP address of an interface', [P('A.B.C.D', 'IP address', M.ip(), [P('A.B.C.D', 'IP subnet mask', M.ip(), [], (S, v) => {
      const [ip, mask] = v;
      if (!Net.maskValid(mask) || mask === '0.0.0.0') return S.out(`% Inconsistent address and mask\n`);
      if (!Net.isHostAddr(ip, mask)) return S.out(`% Bad mask /${mask.split('.').reduce((a, o) => a + (+o).toString(2).split('1').length - 1, 0)} for address ${ip}\n`);
      const obj = getter(S);
      if (S.mode === 'subif' && !obj.vlan) return S.out('\n% Configuring IP routing on a LAN subinterface is only allowed if that\nsubinterface is already configured as part of an IEEE 802.10, IEEE 802.1Q,\nor ISL vLAN.\n\n');
      // overlap check (router)
      if (S.dev.type === 'router') {
        const others = Object.values(S.dev.ports).concat(Object.values(S.dev.subifs)).filter(x => x !== obj && x.ip);
        const clash = others.find(x => Net.sameSubnet(x.ip, ip, mask) || Net.sameSubnet(x.ip, ip, x.mask));
        if (clash) return S.out(`% ${Net.networkAddr(ip, mask)} overlaps with ${clash.name}\n`);
      }
      obj.ip = ip; obj.mask = mask; S.topo.emit('config', S.dev);
    })])])]);
  }
  function noIpAddr(getter) {
    return K('ip', 'Interface Internet Protocol config commands', [K('address', 'Set the IP address of an interface', [], S => { const o = getter(S); o.ip = null; o.mask = null; S.topo.emit('config', S.dev); })]);
  }
  const ifObj = S => {
    const n = S.ifaces[0];
    if (S.dev.type === 'switch') return S.dev.svis[+n.slice(4)];
    return n.includes('.') ? S.dev.subifs[n] : S.dev.ports[n];
  };
  const descCmd = () => K('description', 'Interface specific description', [P('LINE', 'Up to 240 characters describing this interface', M.line(), [], (S, v) => { ifObj(S).description = v[0].slice(0, 240); })]);

  const L3IF_TREE = (sub) => [
    ...(sub ? [K('encapsulation', 'Set encapsulation type for an interface', [K('dot1Q', 'IEEE 802.1Q Virtual LAN', [P('<1-4094>', 'IEEE 802.1Q VLAN ID', M.num(1, 4094), [K('native', 'Make this as native vlan', [], (S, v) => {
      const o = ifObj(S);
      const dup = Object.values(S.dev.subifs).find(x => x !== o && x.parent === o.parent && x.vlan === v[0]);
      if (dup) return S.out(`\n%Configuration of multiple subinterfaces of the same main\ninterface with the same VID (${v[0]}) is not permitted.\nThis VID is already configured on ${dup.name}.\n\n`);
      o.vlan = v[0]; o.native = true; S.topo.emit('config', S.dev);
    })], (S, v) => {
      const o = ifObj(S);
      const dup = Object.values(S.dev.subifs).find(x => x !== o && x.parent === o.parent && x.vlan === v[0]);
      if (dup) return S.out(`\n%Configuration of multiple subinterfaces of the same main\ninterface with the same VID (${v[0]}) is not permitted.\nThis VID is already configured on ${dup.name}.\n\n`);
      o.vlan = v[0]; o.native = false; S.topo.emit('config', S.dev);
    })])])] : []),
    ipAddrCmd(ifObj),
    K('shutdown', 'Shutdown the selected interface', [], S => setShutdown(S, S.ifaces[0], true)),
    descCmd(),
    K('no', 'Negate a command or set its defaults', [
      noIpAddr(ifObj),
      K('shutdown', 'Shutdown the selected interface', [], S => setShutdown(S, S.ifaces[0], false)),
      K('description', 'Interface specific description', [], S => { ifObj(S).description = ''; })
    ]),
    ...COMMON_CFG()
  ];

  const LINE_TREE = () => [
    K('password', 'Set a password', [P('LINE', 'The UNENCRYPTED (cleartext) line password', M.word(), [], (S, v) => { S.dev.lines[S.lineCtx].password = v[0]; })]),
    K('login', 'Enable password checking', [], S => {
      if (!S.dev.lines[S.lineCtx].password) S.out('% Login disabled on line ' + (S.lineCtx === 'con' ? '0' : '1') + ', until \'password\' is set\n');
      S.dev.lines[S.lineCtx].login = true;
    }),
    K('logging', 'Modify message logging facilities', [K('synchronous', 'Synchronized message output', [], S => { S.dev.lines[S.lineCtx].logsync = true; })]),
    K('no', 'Negate a command or set its defaults', [
      K('password', 'Set a password', [], S => { S.dev.lines[S.lineCtx].password = null; }),
      K('login', 'Enable password checking', [], S => { S.dev.lines[S.lineCtx].login = false; })
    ]),
    ...COMMON_CFG()
  ];

  const TREES = {};
  function treeFor(S) {
    const t = S.dev.type, mode = S.mode;
    const key = t + ':' + mode;
    if (!TREES[key]) {
      switch (mode) {
        case 'user': case 'priv': TREES[key] = EXEC_TREE(); break;
        case 'config': TREES[key] = GLOBAL_TREE(t); break;
        case 'vlan': TREES[key] = VLAN_TREE(); break;
        case 'if': case 'ifrange': TREES[key] = t === 'switch' ? SWIF_TREE() : L3IF_TREE(false); break;
        case 'svi': TREES[key] = L3IF_TREE(false); break;
        case 'subif': TREES[key] = L3IF_TREE(true); break;
        case 'line': TREES[key] = LINE_TREE(); break;
        default: TREES[key] = [];
      }
    }
    return TREES[key];
  }
  function globalTree(S) { const k = S.dev.type + ':config'; if (!TREES[k]) TREES[k] = GLOBAL_TREE(S.dev.type); return TREES[k]; }

  /* ------------------------------------------------------------------ */
  /* Session                                                             */
  /* ------------------------------------------------------------------ */
  const PROMPT_SUFFIX = { user: '>', priv: '#', config: '(config)#', vlan: '(config-vlan)#', if: '(config-if)#', svi: '(config-if)#', ifrange: '(config-if-range)#', subif: '(config-subif)#', line: '(config-line)#' };

  class Session {
    constructor(topo, dev) {
      this.topo = topo; this.dev = dev;
      this.mode = 'boot';
      this.ifaces = []; this.vlanCtx = []; this.lineCtx = null;
      this.history = []; this.pending = null; this.more = null;
      this.termLen = 24; this.listeners = []; this.line = '';
      this.buffer = ''; this.destroyed = false;
      IOS.sessions[dev.id] = this;
    }
    onOutput(fn) {
      this.listeners.push(fn);
      return () => { this.listeners = this.listeners.filter(x => x !== fn); };
    }
    offOutput(fn) { this.listeners = this.listeners.filter(x => x !== fn); }
    destroy() { this.destroyed = true; this.listeners = []; }
    out(text) { if (this.destroyed) return; this.buffer += text; this.listeners.forEach(f => f({ type: 'out', text })); }
    outAsync(text, done) {
      const chars = text.split(''); let i = 0;
      this.busy = true;
      const tick = () => {
        if (this.destroyed) { this.busy = false; return; }
        if (i < chars.length) { this.out(chars[i++]); setTimeout(tick, chars[i - 1] === '.' ? 420 : 160); }
        else { this.busy = false; done && done(); this.listeners.forEach(f => f({ type: 'prompt' })); }
      };
      tick();
    }
    syslog(msg) { this.out('\n' + msg + '\n'); this.listeners.forEach(f => f({ type: 'prompt' })); }
    prompt() {
      if (this.more) return ' --More-- ';
      if (this.pending) return this.pending.prompt;
      if (this.mode === 'boot') return '';
      return this.dev.hostname + PROMPT_SUFFIX[this.mode];
    }
    isSecret() { return !!(this.pending && this.pending.secret); }
    start() {
      if (this.started) return; this.started = true;
      this.mode = 'boot';
      const name = this.dev.type === 'switch' ? 'C2960' : 'C2900';
      this.out(this.dev.type === 'switch'
        ? `${name} Boot Loader (C2960-HBOOT-M) Version 12.2(25r)FX, RELEASE SOFTWARE (fc4)\nCisco WS-C2960-24TT-L (PowerPC405) processor (revision B0) with 65536K bytes of memory.\n\nInitializing flash...\nLoading "flash:/c2960-lanbasek9-mz.150-2.SE4.bin"...\n########################################################## [OK]\n\n`
        : `System Bootstrap, Version 15.1(4)M4, RELEASE SOFTWARE (fc1)\nCisco CISCO2911/K9 (revision 1.0) with 491520K/32768K bytes of memory.\n\nReadonly ROMMON initialized\nLoading "flash0:c2900-universalk9-mz.SPA.151-1.M4.bin"...\n########################################################## [OK]\n\n`);
      this.out('\nPress RETURN to get started!\n\n');
      this.pending = { prompt: '', handler: () => this.toUser() };
    }
    toUser() {
      this.mode = 'user';
      if (this.dev.banner) this.out(this.dev.banner + '\n\n');
      const con = this.dev.lines.con;
      if (con.login && con.password) {
        this.out('\nUser Access Verification\n\n');
        let tries = 0;
        const ask = () => { this.pending = { prompt: 'Password: ', secret: true, handler: l => {
          if (l === con.password) { this.pending = null; this.out('\n'); }
          else if (++tries >= 3) { this.out('% Bad passwords\n\n'); this.logout(); }
          else ask();
        } }; };
        ask();
      }
    }
    logout() {
      this.mode = 'boot'; this.ifaces = [];
      this.out('\n\n\n\n' + this.dev.hostname + ' con0 is now available\n\n\n\n\n\nPress RETURN to get started.\n\n\n');
      this.pending = { prompt: '', handler: () => this.toUser() };
    }
    doEnable() {
      if (this.mode !== 'user') return;
      const pw = this.dev.enableSecret || this.dev.enablePassword;
      if (!pw) { this.mode = 'priv'; return; }
      let tries = 0;
      const ask = () => { this.pending = { prompt: 'Password: ', secret: true, handler: l => {
        if (l === pw) { this.mode = 'priv'; }
        else if (++tries >= 3) { this.out('% Bad secrets\n\n'); }
        else ask();
      } }; };
      ask();
    }
    enterConfig() { this.mode = 'config'; this.out('Enter configuration commands, one per line.  End with CNTL/Z.\n'); }
    endConfig() { this.mode = 'priv'; this.ifaces = []; this.out('\n%SYS-5-CONFIG_I: Configured from console by console\n\n'); this.topo.emit('config', this.dev); }
    exitMode() {
      if (this.mode === 'config') return this.endConfig();
      this.mode = 'config'; this.ifaces = [];
    }
    copyRunStart() {
      this.pending = { prompt: 'Destination filename [startup-config]? ', handler: l => {
        if (l && l !== 'startup-config') { this.out('%Error opening flash:' + l + ' (Permission denied)\n'); return; }
        this.out('Building configuration...\n[OK]\n');
        this.dev.startup = runningConfig(this.dev);
        this.topo.emit('saved', this.dev);
      } };
    }
    writeMem() { this.out('Building configuration...\n[OK]\n'); this.dev.startup = runningConfig(this.dev); this.topo.emit('saved', this.dev); }
    runDo(cmd) {
      const saveMode = this.mode;
      const fakeTree = EXEC_TREE();
      const savedLine = this.line; this.line = cmd;
      const tokens = tokenize(cmd);
      this.mode = 'priv';
      const r = walk(fakeTree, tokens, this);
      const blocked = r.kws && ['configure', 'disable', 'exit', 'logout', 'enable'].includes(r.kws[0]);
      if (r.err || !r.node || !r.node.run || blocked) {
        this.mode = saveMode; this.line = savedLine;
        if (r.err === 'ambiguous') return this.out(`% Ambiguous command: "${cmd}"\n`);
        if (blocked) return this.out(`${' '.repeat(this.prompt().length + 3)}^\n% Invalid input detected at '^' marker.\n\n`);
        if (r.err || !r.node) return this.out(`${' '.repeat(this.prompt().length + 3 + (tokens[r.i] ? tokens[r.i].start : 0))}^\n% Invalid input detected at '^' marker.\n\n`);
        return this.out('% Incomplete command.\n\n');
      }
      r.node.run(this, r.vals, r.kws);
      if (this.mode === 'priv') this.mode = saveMode;
      this.line = savedLine;
    }

    page(text) {
      const lines = text.replace(/\n$/, '').split('\n');
      if (!this.termLen || lines.length <= this.termLen) { this.out(lines.join('\n') + '\n'); return; }
      this.out(lines.slice(0, this.termLen).join('\n') + '\n');
      this.more = lines.slice(this.termLen);
    }
    moreKey(key) {
      if (!this.more) return;
      if (key === ' ') { const chunk = this.more.splice(0, this.termLen); this.out(chunk.join('\n') + '\n'); }
      else if (key === 'Enter') { this.out(this.more.shift() + '\n'); }
      else { this.more = []; }
      if (!this.more.length) this.more = null;
    }

    /** รับคำสั่งหนึ่งบรรทัด */
    submit(rawLine) {
      if (this.pending) {
        const p = this.pending; this.pending = null;
        p.handler(rawLine.trim());
        return;
      }
      if (this.mode === 'boot') return;
      const line = rawLine.replace(/\s+$/, '');
      const promptLen = this.prompt().length;
      this.line = line;
      const tokens = tokenize(line);
      if (!tokens.length) return;
      this.history.push(line.trim());
      if (this.history.length > 50) this.history.shift();
      let r = walk(treeFor(this), tokens, this);
      // fallback ไปยัง global config เหมือน IOS จริง
      if (r.err && ['vlan', 'if', 'ifrange', 'svi', 'subif', 'line'].includes(this.mode)) {
        const g = walk(globalTree(this), tokens, this);
        if (!g.err && g.node && g.node.run) {
          this.mode = 'config'; this.ifaces = [];
          g.node.run(this, g.vals, g.kws);
          if (IOS.onCommand) IOS.onCommand(this, line);
          return;
        }
      }
      if (r.err === 'ambiguous') { this.out(`% Ambiguous command: "${line.trim()}"\n`); return; }
      if (r.err === 'invalid') {
        if ((this.mode === 'user' || this.mode === 'priv') && r.i === 0) {
          this.out(`Translating "${tokens[0].text}"...domain server (255.255.255.255)\n% Unknown command or computer name, or unable to find computer address\n`);
        } else {
          this.out(' '.repeat(promptLen + tokens[r.i].start) + '^\n% Invalid input detected at \'^\' marker.\n\n');
        }
        return;
      }
      if (r.err === 'incomplete' || !r.node || !r.node.run) { this.out('% Incomplete command.\n\n'); return; }
      r.node.run(this, r.vals, r.kws);
      if (IOS.onCommand) IOS.onCommand(this, line);
    }

    ctrlZ() {
      if (['config', 'vlan', 'if', 'ifrange', 'svi', 'subif', 'line'].includes(this.mode)) this.endConfig();
    }

    /** ? help — คืนค่าเป็นข้อความ */
    help(line) {
      if (this.pending || this.more || this.mode === 'boot') return;
      this.line = line;
      const endsSpace = line === '' || /\s$/.test(line);
      const tokens = tokenize(line);
      const tree = treeFor(this);
      const fmt = rows => { const w = Math.max(...rows.map(r => r[0].length)) + 2; return rows.map(r => '  ' + pad(r[0], w) + r[1]).join('\n') + '\n'; };
      if (endsSpace) {
        let r = walk(tree, tokens, this);
        if (r.err && tokens.length && ['vlan', 'if', 'ifrange', 'svi', 'subif', 'line'].includes(this.mode)) { const g = walk(globalTree(this), tokens, this); if (!g.err) r = g; }
        if (r.err) { this.out('% Unrecognized command\n'); return; }
        const list = (tokens.length ? r.list : tree).filter(n => !n.when || n.when(this));
        const rows = [];
        list.slice().sort((a, b) => (a.kw || a.param).localeCompare(b.kw || b.param)).forEach(n => {
          if (n.ifaceList) IFACE_TYPES[this.dev.type].forEach(t => rows.push(t));
          else rows.push([n.kw || n.param, n.help]);
        });
        if (r.node && r.node.run) rows.push(['<cr>', '']);
        if (!rows.length) { this.out('% Unrecognized command\n'); return; }
        this.out(fmt(rows));
      } else {
        const last = tokens[tokens.length - 1];
        const r = walk(tree, tokens.slice(0, -1), this);
        if (r.err) { this.out('% Unrecognized command\n'); return; }
        const list = (tokens.length > 1 ? r.list : tree).filter(n => !n.when || n.when(this));
        const names = [];
        list.forEach(n => {
          if (n.kw && n.kw.toLowerCase().startsWith(last.text.toLowerCase())) names.push(n.kw);
          if (n.ifaceList) IFACE_TYPES[this.dev.type].forEach(t => { if (t[0].toLowerCase().startsWith(last.text.toLowerCase())) names.push(t[0]); });
        });
        if (!names.length) { this.out('% Unrecognized command\n'); return; }
        this.out(names.sort().join('  ') + '  \n');
      }
    }

    /** Tab completion — คืนค่าบรรทัดใหม่ */
    complete(line) {
      if (this.pending || this.more || this.mode === 'boot' || /\s$/.test(line) || !line) return line;
      this.line = line;
      const tokens = tokenize(line);
      const last = tokens[tokens.length - 1];
      const tryTree = tree => {
        const r = walk(tree, tokens.slice(0, -1), this);
        if (r.err) return null;
        const list = (tokens.length > 1 ? r.list : tree).filter(n => !n.when || n.when(this));
        const names = [];
        list.forEach(n => {
          if (n.kw && n.kw.toLowerCase().startsWith(last.text.toLowerCase())) names.push(n.kw);
          if (n.ifaceList) {
            const m = last.text.match(/^([A-Za-z]+)([\d\/.]*)$/);
            if (m) IFACE_TYPES[this.dev.type].forEach(t => { if (t[0].toLowerCase().startsWith(m[1].toLowerCase())) names.push(t[0] + m[2]); });
          }
        });
        return names.length === 1 ? names[0] : null;
      };
      let full = tryTree(treeFor(this));
      if (!full && ['vlan', 'if', 'ifrange', 'svi', 'subif', 'line'].includes(this.mode)) full = tryTree(globalTree(this));
      if (!full) return line;
      return line.slice(0, last.start) + full + (/\d$/.test(full) ? '' : ' ');
    }
  }

  const IOS = { Session, sessions: {}, runningConfig, tokenize, onPing: null, onCommand: null };
  IOS.reset = function () {
    Object.values(IOS.sessions).forEach(s => s && s.destroy && s.destroy());
    IOS.sessions = {};
  };
  global.IOS = IOS;
})(typeof window !== 'undefined' ? window : globalThis);
