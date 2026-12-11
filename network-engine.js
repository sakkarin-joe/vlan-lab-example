/* =====================================================================
 * network-engine.js
 * แบบจำลองอุปกรณ์ (Cisco 2960 / 2911 / PC) + เครื่องคำนวณการเชื่อมต่อ
 * - Layer 2 : Access / Trunk (802.1Q), Native VLAN, Allowed VLAN, DTP
 * - Layer 3 : Subnet, Default Gateway, Router-on-a-Stick (sub-interface)
 * ===================================================================== */
(function (global) {
  'use strict';

  /* ---------------- IP helpers ---------------- */
  function ipValid(s) {
    if (typeof s !== 'string') return false;
    const m = s.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
    return !!m && m.slice(1).every(x => +x <= 255);
  }
  function ipToInt(s) { return s.split('.').reduce((a, b) => ((a << 8) + (+b)) >>> 0, 0) >>> 0; }
  function maskValid(s) {
    if (!ipValid(s)) return false;
    const inv = (~ipToInt(s)) >>> 0;
    return ((inv + 1) & inv) === 0;
  }
  function sameSubnet(a, b, mask) {
    if (!ipValid(a) || !ipValid(b) || !ipValid(mask)) return false;
    const m = ipToInt(mask);
    return ((ipToInt(a) & m) >>> 0) === ((ipToInt(b) & m) >>> 0);
  }
  function networkAddr(ip, mask) {
    const n = (ipToInt(ip) & ipToInt(mask)) >>> 0;
    return [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
  }
  function isHostAddr(ip, mask) {
    const m = ipToInt(mask), n = ipToInt(ip);
    const host = (n & ~m) >>> 0, bc = (~m) >>> 0;
    return host !== 0 && host !== bc;
  }

  /* ---------------- VLAN list helpers ---------------- */
  function parseVlanList(str) {
    if (!/^[\d,\-]+$/.test(str)) return null;
    const out = new Set();
    for (const part of str.split(',')) {
      if (!part) return null;
      const m = part.match(/^(\d+)(?:-(\d+))?$/);
      if (!m) return null;
      const a = +m[1], b = m[2] ? +m[2] : a;
      if (a < 1 || b > 4094 || a > b) return null;
      for (let v = a; v <= b; v++) out.add(v);
    }
    return [...out].sort((x, y) => x - y);
  }
  function compressList(arr) {
    const a = [...arr].sort((x, y) => x - y);
    const res = [];
    for (let i = 0; i < a.length; i++) {
      let j = i;
      while (j + 1 < a.length && a[j + 1] === a[j] + 1) j++;
      res.push(j > i ? a[i] + '-' + a[j] : String(a[i]));
      i = j;
    }
    return res.join(',');
  }

  /* ---------------- Device factories ---------------- */
  function defaultVlans() {
    return {
      1: { name: 'default' },
      1002: { name: 'fddi-default' },
      1003: { name: 'token-ring-default' },
      1004: { name: 'fddinet-default' },
      1005: { name: 'trnet-default' }
    };
  }
  function swPort(name) {
    return { name, kind: 'sw', mode: 'dynamic auto', accessVlan: 1, nativeVlan: 1, allowed: 'all',
      nonegotiate: false, shutdown: false, description: '', link: null };
  }
  function rtPort(name) {
    return { name, kind: 'rt', ip: null, mask: null, shutdown: true, description: '', link: null };
  }
  function baseIOS(hostname) {
    return { hostname, enableSecret: null, enablePassword: null, servicePE: false, banner: null,
      lines: { con: { password: null, login: false, logsync: false }, vty: { password: null, login: true, logsync: false } },
      startup: null, arp: new Set() };
  }
  function createSwitch() {
    const ports = {};
    for (let i = 1; i <= 24; i++) ports['FastEthernet0/' + i] = swPort('FastEthernet0/' + i);
    for (let i = 1; i <= 2; i++) ports['GigabitEthernet0/' + i] = swPort('GigabitEthernet0/' + i);
    return Object.assign(baseIOS('Switch'), {
      type: 'switch', model: '2960-24TT', ports, vlans: defaultVlans(),
      svis: { 1: { ip: null, mask: null, shutdown: true, description: '' } },
      defaultGateway: null
    });
  }
  function createRouter() {
    const ports = {};
    for (let i = 0; i <= 2; i++) ports['GigabitEthernet0/' + i] = rtPort('GigabitEthernet0/' + i);
    return Object.assign(baseIOS('Router'), { type: 'router', model: '2911', ports, subifs: {} });
  }
  function createPC() {
    return { type: 'pc', model: 'PC-PT', ports: { FastEthernet0: { name: 'FastEthernet0', kind: 'pc', link: null } },
      ip: null, mask: null, gateway: null, dns: null, dhcp: false, arp: new Set() };
  }

  /* ---------------- Topology ---------------- */
  let globalDevSeq = 1;
  let globalLinkSeq = 1;

  class Topology {
    constructor() {
      this.devices = [];
      this.links = [];
      this.seq = { switch: 0, router: 0, pc: 0 };
      this.listeners = [];
    }
    on(fn) { this.listeners.push(fn); }
    emit(ev, data) { this.listeners.forEach(fn => { try { fn(ev, data); } catch (e) { console.error(e); } }); }

    add(type, x, y, name) {
      const dev = type === 'switch' ? createSwitch() : type === 'router' ? createRouter() : createPC();
      const prefix = type === 'switch' ? 'Switch' : type === 'router' ? 'Router' : 'PC';
      dev.id = 'dev' + (globalDevSeq++);
      dev.name = name || (prefix + (this.seq[type]++));
      dev.x = x || 100; dev.y = y || 100;
      this.devices.push(dev);
      this.emit('device-add', dev);
      return dev;
    }
    get(id) { return this.devices.find(d => d.id === id); }
    byName(name) { return this.devices.find(d => d.name === name); }
    remove(id) {
      const dev = this.get(id);
      if (!dev) return;
      this.links.filter(l => l.a.dev === id || l.b.dev === id).forEach(l => this.disconnect(l.id));
      this.devices = this.devices.filter(d => d.id !== id);
      this.emit('device-remove', dev);
    }
    freePorts(dev) { return Object.values(dev.ports).filter(p => !p.link).map(p => p.name); }
    connect(d1, p1, d2, p2) {
      const A = typeof d1 === 'string' ? this.get(d1) : d1;
      const B = typeof d2 === 'string' ? this.get(d2) : d2;
      if (!A || !B || A === B) return null;
      const pa = A.ports[p1], pb = B.ports[p2];
      if (!pa || !pb || pa.link || pb.link) return null;
      const link = { id: 'lnk' + (globalLinkSeq++), a: { dev: A.id, port: p1 }, b: { dev: B.id, port: p2 }, upSince: Date.now() };
      pa.link = { dev: B.id, port: p2, id: link.id };
      pb.link = { dev: A.id, port: p1, id: link.id };
      this.links.push(link);
      this.emit('link-add', link);
      return link;
    }
    disconnect(linkId) {
      const l = this.links.find(x => x.id === linkId);
      if (!l) return;
      const A = this.get(l.a.dev), B = this.get(l.b.dev);
      if (A && A.ports[l.a.port]) A.ports[l.a.port].link = null;
      if (B && B.ports[l.b.port]) B.ports[l.b.port].link = null;
      this.links = this.links.filter(x => x.id !== linkId);
      this.emit('link-remove', l);
    }
    peer(dev, portName) {
      const p = dev.ports[portName];
      if (!p || !p.link) return null;
      const d = this.get(p.link.dev);
      return d ? { dev: d, port: d.ports[p.link.port] } : null;
    }
    linkOf(dev, portName) {
      const p = dev.ports[portName];
      return p && p.link ? this.links.find(l => l.id === p.link.id) : null;
    }
  }

  /* ---------------- Port / interface state ---------------- */
  function adminUp(dev, port) { return dev.type === 'pc' ? true : !port.shutdown; }
  function linkUp(topo, dev, portName) {
    const p = dev.ports[portName];
    if (!p || !p.link || !adminUp(dev, p)) return false;
    const peer = topo.peer(dev, portName);
    return !!peer && adminUp(peer.dev, peer.port);
  }
  /** Operational switchport mode with DTP negotiation (2960 default = dynamic auto) */
  function swOperMode(topo, dev, portName) {
    const p = dev.ports[portName];
    if (p.mode === 'access') return 'access';
    if (p.mode === 'trunk') return 'trunk';
    const peer = topo.peer(dev, portName);
    if (!peer || peer.dev.type !== 'switch' || p.nonegotiate) return 'access';
    const pm = peer.port.mode;
    if (pm === 'access' || peer.port.nonegotiate) return 'access';
    if (p.mode === 'dynamic desirable' && (pm === 'trunk' || pm.startsWith('dynamic'))) return 'trunk';
    if (p.mode === 'dynamic auto' && (pm === 'trunk' || pm === 'dynamic desirable')) return 'trunk';
    return 'access';
  }
  function allowedHas(port, v) { return port.allowed === 'all' ? true : port.allowed.includes(v); }

  function sviActive(topo, sw, v) {
    if (!sw.vlans[v]) return false;
    return Object.keys(sw.ports).some(pn => {
      if (!linkUp(topo, sw, pn)) return false;
      const p = sw.ports[pn];
      const m = swOperMode(topo, sw, pn);
      return m === 'access' ? p.accessVlan === v : allowedHas(p, v);
    });
  }

  /** status for show ip interface brief */
  function ifStatus(topo, dev, name) {
    if (dev.type === 'switch' && /^Vlan\d+$/.test(name)) {
      const v = +name.slice(4), s = dev.svis[v];
      if (!s || s.shutdown) return { status: 'administratively down', protocol: 'down' };
      return sviActive(topo, dev, v) ? { status: 'up', protocol: 'up' } : { status: 'up', protocol: 'down' };
    }
    if (dev.type === 'router' && /^Vlan\d+$/.test(name)) return { status: 'administratively down', protocol: 'down' };
    if (dev.type === 'router' && name.includes('.')) {
      const s = dev.subifs[name];
      if (!s) return { status: 'down', protocol: 'down' };
      if (s.shutdown) return { status: 'administratively down', protocol: 'down' };
      const parent = name.split('.')[0];
      if (dev.ports[parent].shutdown) return { status: 'administratively down', protocol: 'down' };
      return linkUp(topo, dev, parent) ? { status: 'up', protocol: 'up' } : { status: 'down', protocol: 'down' };
    }
    const p = dev.ports[name];
    if (!p) return { status: 'down', protocol: 'down' };
    if (dev.type !== 'pc' && p.shutdown) return { status: 'administratively down', protocol: 'down' };
    return linkUp(topo, dev, name) ? { status: 'up', protocol: 'up' } : { status: 'down', protocol: 'down' };
  }

  /* ---------------- Endpoints ---------------- */
  // endpoint = { key, kind:'pc'|'rif'|'svi', dev, iface, ip, mask, gateway }
  function epKey(dev, iface) { return dev.id + '|' + iface; }
  function pcEndpoint(dev) {
    return { key: epKey(dev, 'FastEthernet0'), kind: 'pc', dev, iface: 'FastEthernet0', ip: dev.ip, mask: dev.mask, gateway: dev.gateway };
  }
  function routerEndpoints(topo, r) {
    const res = [];
    Object.values(r.ports).forEach(p => {
      if (p.ip && ifStatus(topo, r, p.name).protocol === 'up')
        res.push({ key: epKey(r, p.name), kind: 'rif', dev: r, iface: p.name, ip: p.ip, mask: p.mask });
    });
    Object.values(r.subifs).forEach(s => {
      if (s.ip && s.vlan && ifStatus(topo, r, s.name).protocol === 'up')
        res.push({ key: epKey(r, s.name), kind: 'rif', dev: r, iface: s.name, ip: s.ip, mask: s.mask, vlan: s.vlan, native: s.native });
    });
    return res;
  }
  function sviEndpoints(topo, sw) {
    const res = [];
    Object.keys(sw.svis).forEach(v => {
      const s = sw.svis[v];
      if (s.ip && !s.shutdown && sviActive(topo, sw, +v))
        res.push({ key: epKey(sw, 'Vlan' + v), kind: 'svi', dev: sw, iface: 'Vlan' + v, ip: s.ip, mask: s.mask, gateway: sw.defaultGateway, vlan: +v });
    });
    return res;
  }
  function allEndpoints(topo) {
    let res = [];
    topo.devices.forEach(d => {
      if (d.type === 'pc') { if (d.ip) res.push(pcEndpoint(d)); }
      else if (d.type === 'router') res = res.concat(routerEndpoints(topo, d));
      else res = res.concat(sviEndpoints(topo, d));
    });
    return res;
  }

  /* ---------------- Layer-2 broadcast-domain flood ---------------- */
  function l2Domain(topo, src) {
    const found = new Map();      // key -> {ep, path}
    const visited = new Set();
    const queue = [];

    const pushDeliver = (devId, portName, tag, path) => queue.push({ t: 'deliver', devId, portName, tag, path });

    function floodSwitch(sw, vlan, ingress, path) {
      const vkey = sw.id + ':' + vlan;
      if (visited.has(vkey)) return;
      visited.add(vkey);
      if (!sw.vlans[vlan]) return;
      const s = sw.svis[vlan];
      if (s && s.ip && !s.shutdown) {
        const ep = { key: epKey(sw, 'Vlan' + vlan), kind: 'svi', dev: sw, iface: 'Vlan' + vlan, ip: s.ip, mask: s.mask, gateway: sw.defaultGateway, vlan };
        if (!found.has(ep.key)) found.set(ep.key, { ep, path });
      }
      Object.keys(sw.ports).forEach(pn => {
        if (pn === ingress || !linkUp(topo, sw, pn)) return;
        const p = sw.ports[pn];
        const m = swOperMode(topo, sw, pn);
        const peer = topo.peer(sw, pn);
        if (m === 'access' && p.accessVlan === vlan) pushDeliver(peer.dev.id, peer.port.name, null, path);
        else if (m === 'trunk' && allowedHas(p, vlan)) pushDeliver(peer.dev.id, peer.port.name, vlan === p.nativeVlan ? null : vlan, path);
      });
    }

    function deliver(dev, portName, tag, path) {
      const p = dev.ports[portName];
      const np = path.concat(dev.id);
      if (dev.type === 'pc') {
        if (tag === null && dev.ip) {
          const ep = pcEndpoint(dev);
          if (!found.has(ep.key)) found.set(ep.key, { ep, path: np });
        }
        return;
      }
      if (dev.type === 'router') {
        if (p.shutdown) return;
        routerEndpoints(topo, dev).forEach(ep => {
          const base = ep.iface.split('.')[0];
          if (base !== portName) return;
          let ok;
          if (!ep.iface.includes('.')) ok = tag === null;
          else ok = ep.native ? (tag === null || tag === ep.vlan) : tag === ep.vlan;
          if (ok && !found.has(ep.key)) found.set(ep.key, { ep, path: np });
        });
        return;
      }
      // switch ingress
      const m = swOperMode(topo, dev, portName);
      let vlan;
      if (m === 'access') { if (tag !== null) return; vlan = p.accessVlan; }
      else { vlan = tag === null ? p.nativeVlan : tag; if (!allowedHas(p, vlan)) return; }
      floodSwitch(dev, vlan, portName, np);
    }

    // ---- start
    const d = src.dev;
    if (src.kind === 'pc') {
      if (!linkUp(topo, d, 'FastEthernet0')) return [];
      const peer = topo.peer(d, 'FastEthernet0');
      pushDeliver(peer.dev.id, peer.port.name, null, [d.id]);
    } else if (src.kind === 'rif') {
      const base = src.iface.split('.')[0];
      if (!linkUp(topo, d, base)) return [];
      const peer = topo.peer(d, base);
      const tag = src.iface.includes('.') ? (src.native ? null : src.vlan) : null;
      pushDeliver(peer.dev.id, peer.port.name, tag, [d.id]);
    } else if (src.kind === 'svi') {
      floodSwitch(d, src.vlan, null, [d.id]);
    }
    let guard = 0;
    while (queue.length && guard++ < 5000) {
      const q = queue.shift();
      const dev = topo.get(q.devId);
      if (dev) deliver(dev, q.portName, q.tag, q.path);
    }
    found.delete(src.key);
    return [...found.values()];
  }

  /* ---------------- Ping (L3 logic) ---------------- */
  function findInDomain(topo, src, ip) {
    const dom = l2Domain(topo, src);
    return dom.find(x => x.ep.ip === ip) || null;
  }

  /**
   * ping จาก endpoint ต้นทางไปยัง IP ปลายทาง
   * @returns {ok, reason, path:[devId...], viaRouter, dstKind, router}
   */
  function ping(topo, src, dstIp) {
    if (!src || !src.ip) return { ok: false, reason: 'ต้นทางยังไม่มี IP Address', path: [] };
    if (!ipValid(dstIp)) return { ok: false, reason: 'IP ปลายทางไม่ถูกต้อง', path: [] };
    // ping ตัวเอง
    const own = ownIps(topo, src.dev);
    if (own.includes(dstIp)) return { ok: true, path: [src.dev.id], viaRouter: false, dstKind: src.dev.type === 'pc' ? 'pc' : 'ios', self: true };

    if (sameSubnet(src.ip, dstIp, src.mask)) {
      const hit = findInDomain(topo, src, dstIp);
      if (!hit) return { ok: false, reason: 'ไม่พบอุปกรณ์ปลายทางใน VLAN/Broadcast Domain เดียวกัน', path: [] };
      const back = hit.ep;
      if (!sameSubnet(back.ip, src.ip, back.mask)) return { ok: false, reason: 'ปลายทางตั้งค่า Subnet Mask ไม่ตรงกัน ทำให้ตอบกลับไม่ได้', path: hit.path };
      return { ok: true, path: hit.path, viaRouter: false, dstKind: back.kind === 'pc' ? 'pc' : 'ios' };
    }
    // ต่าง Subnet -> ต้องใช้ Default Gateway
    if (src.kind === 'rif') return { ok: false, reason: 'Router ไม่มีเส้นทางไปยังเครือข่ายปลายทาง', path: [] };
    const gw = src.gateway;
    if (!gw) return { ok: false, reason: 'ยังไม่ได้ตั้งค่า Default Gateway', path: [] };
    if (!sameSubnet(src.ip, gw, src.mask)) return { ok: false, reason: 'Default Gateway ไม่อยู่ใน Subnet เดียวกับต้นทาง', path: [] };
    const g = findInDomain(topo, src, gw);
    if (!g || g.ep.kind !== 'rif') return { ok: false, reason: 'ติดต่อ Default Gateway (Router) ไม่ได้', path: g ? g.path : [] };
    const router = g.ep.dev;
    const rEps = routerEndpoints(topo, router);
    if (rEps.some(e => e.ip === dstIp)) return { ok: true, path: g.path, viaRouter: true, dstKind: 'ios', router };
    const egress = rEps.find(e => sameSubnet(e.ip, dstIp, e.mask));
    if (!egress) return { ok: false, reason: 'Router ไม่มีเส้นทาง (ไม่มี Interface ในเครือข่ายปลายทาง)', path: g.path };
    const hit = findInDomain(topo, egress, dstIp);
    if (!hit) return { ok: false, reason: 'Router ส่งต่อแล้วแต่ไม่พบอุปกรณ์ปลายทางใน VLAN นั้น', path: g.path };
    const dst = hit.ep;
    // เส้นทางขากลับ
    if (dst.kind === 'rif') return { ok: false, reason: 'ปลายทางไม่มีเส้นทางกลับ', path: g.path };
    if (sameSubnet(dst.ip, src.ip, dst.mask))
      return { ok: false, reason: 'ปลายทางตั้งค่า Subnet Mask กว้างเกินไป ทำให้เข้าใจผิดว่าอยู่เครือข่ายเดียวกัน', path: g.path.concat(hit.path.slice(1)) };
    if (!dst.gateway || dst.gateway !== egress.ip || !sameSubnet(egress.ip, dst.ip, dst.mask))
      return { ok: false, reason: 'ปลายทางไม่ได้ตั้ง Default Gateway ที่ถูกต้อง จึงตอบกลับไม่ได้', path: g.path.concat(hit.path.slice(1)) };
    return { ok: true, path: g.path.concat(hit.path.slice(1)), viaRouter: true, dstKind: dst.kind === 'pc' ? 'pc' : 'ios', router };
  }

  function ownIps(topo, dev) {
    if (dev.type === 'pc') return dev.ip ? [dev.ip] : [];
    if (dev.type === 'router') {
      const r = Object.values(dev.ports).filter(p => p.ip).map(p => p.ip);
      return r.concat(Object.values(dev.subifs).filter(s => s.ip).map(s => s.ip));
    }
    return Object.values(dev.svis).filter(s => s.ip).map(s => s.ip);
  }

  /** endpoint ต้นทางสำหรับอุปกรณ์ (ใช้ตอน ping จาก CLI / PC) */
  function sourceEndpoint(topo, dev, dstIp) {
    if (dev.type === 'pc') return dev.ip ? pcEndpoint(dev) : null;
    if (dev.type === 'router') {
      const eps = routerEndpoints(topo, dev);
      return eps.find(e => ipValid(dstIp) && sameSubnet(e.ip, dstIp, e.mask)) || null;
    }
    const eps = sviEndpoints(topo, dev);
    return eps.find(e => ipValid(dstIp) && sameSubnet(e.ip, dstIp, e.mask)) || eps[0] || null;
  }

  /** ping ระหว่างอุปกรณ์ 2 ตัว (ใช้ตรวจภารกิจ) */
  function canReach(topo, devA, devB) {
    const tIps = ownIps(topo, devB);
    if (!tIps.length) return false;
    return tIps.some(ip => {
      const src = sourceEndpoint(topo, devA, ip);
      return src && ping(topo, src, ip).ok;
    });
  }

  global.Net = {
    Topology, ipValid, ipToInt, maskValid, sameSubnet, networkAddr, isHostAddr,
    parseVlanList, compressList, swOperMode, allowedHas, linkUp, adminUp, ifStatus,
    allEndpoints, l2Domain, ping, ownIps, sourceEndpoint, canReach, sviActive
  };
})(typeof window !== 'undefined' ? window : globalThis);
