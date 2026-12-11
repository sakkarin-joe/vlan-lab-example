/* =====================================================================
 * game.js — เกมจำลองการสร้างระบบเครือข่าย VLAN เบื้องต้น (6 ด่าน + Sandbox)
 * จำลอง Workspace แบบ Cisco Packet Tracer 9.0: ลากอุปกรณ์, ลากสาย Copper,
 * ไฟสถานะลิงก์ (แดง/ส้ม/เขียว), หน้าต่าง CLI/Desktop, ซองจดหมาย PDU (Ping)
 * วิ่งบนสาย, Checklist ตรวจผลแบบ Real-time, ตัวจับเวลา, คำใบ้ และคะแนน/ดาว
 * ===================================================================== */
(function (global) {
  'use strict';
  const Net = global.Net;
  const IOS = global.IOS;
  const UI = global.UI;

  /* ---------------- Helper for mission setup ---------------- */
  function presetSwitch(sw, cfg) {
    if (cfg.hostname) sw.hostname = cfg.hostname;
    if (cfg.vlans) Object.entries(cfg.vlans).forEach(([id, name]) => { sw.vlans[+id] = { name }; });
    if (cfg.ports) Object.entries(cfg.ports).forEach(([pn, pc]) => Object.assign(sw.ports[pn], pc));
  }
  function presetPC(pc, ip, mask, gw) {
    pc.ip = ip || null; pc.mask = mask || null; pc.gateway = gw || null;
  }

  /* ---------------- 6 Missions Definition ---------------- */
  const MISSIONS = [
    {
      id: 'm1', num: '01', color: '#38bdf8', diff: 'ระดับเริ่มต้น',
      title: 'สร้าง VLAN และตั้งชื่อแผนก',
      short: 'ฝึกเข้าโหมด IOS CLI, ตั้งชื่อ Switch, สร้าง VLAN 10 (SALES) และ VLAN 20 (IT) พร้อมบันทึกค่า',
      story: 'บริษัทของเราเพิ่งซื้อ Switch Cisco 2960 มาใหม่ คุณได้รับมอบหมายให้สร้างกลุ่มเครือข่ายแยกสำหรับแผนก <b>SALES (VLAN 10)</b> และแผนก <b>IT (VLAN 20)</b> พร้อมตั้งชื่อเครื่อง Switch เป็น <b>S1</b> และบันทึกค่าคอนฟิกเก็บไว้',
      addr: [
        ['S1', '2960-24TT', 'Hostname: S1'],
        ['VLAN 10', 'ชื่อ: SALES', 'แผนกขาย'],
        ['VLAN 20', 'ชื่อ: IT', 'แผนกไอที']
      ],
      hints: [
        'คลิกที่ตัว <b>S1</b> บนพื้นที่ทำงานเพื่อเปิดหน้าต่าง CLI แล้วกด <span class="kbd">Enter</span> เพื่อเริ่มใช้งาน',
        'พิมพ์ <code>enable</code> → <code>conf t</code> → <code>hostname S1</code> → <code>vlan 10</code> → <code>name SALES</code> → <code>vlan 20</code> → <code>name IT</code>',
        'ออกจากโหมดตั้งค่าด้วย <code>end</code> แล้วบันทึกค่าคอนฟิกด้วยคำสั่ง <code>copy running-config startup-config</code> (กด Enter ยืนยัน) หรือพิมพ์สั้นๆ ว่า <code>wr</code>'
      ],
      allowAdd: false,
      setup(topo) {
        const s1 = topo.add('switch', 390, 170, 'S1');
        const pc0 = topo.add('pc', 230, 320, 'PC0');
        const pc1 = topo.add('pc', 550, 320, 'PC1');
        topo.connect(pc0, 'FastEthernet0', s1, 'FastEthernet0/1');
        topo.connect(pc1, 'FastEthernet0', s1, 'FastEthernet0/2');
      },
      checks(topo) {
        const s1 = topo.byName('S1');
        return [
          { text: 'ตั้งชื่อ Hostname ของ Switch เป็น <code>S1</code>', ok: () => !!(s1 && s1.hostname === 'S1') },
          { text: 'สร้าง <code>VLAN 10</code> และตั้งชื่อเป็น <code>SALES</code>', ok: () => !!(s1 && s1.vlans[10] && s1.vlans[10].name === 'SALES') },
          { text: 'สร้าง <code>VLAN 20</code> และตั้งชื่อเป็น <code>IT</code>', ok: () => !!(s1 && s1.vlans[20] && s1.vlans[20].name === 'IT') },
          { text: 'บันทึกค่าคอนฟิกลง NVRAM (<code>copy run start</code> หรือ <code>wr</code>)', ok: () => !!(s1 && s1.startup) }
        ];
      }
    },
    {
      id: 'm2', num: '02', color: '#22d3ee', diff: 'ระดับเริ่มต้น',
      title: 'กำหนด Access Port แยกแผนก',
      short: 'จัดสรรพอร์ตบน Switch 2960 ให้ PC แต่ละเครื่องเข้าสู่ VLAN 10 และ VLAN 20 อย่างถูกต้อง',
      story: 'บน Switch <b>S1</b> มีการสร้าง VLAN 10 (SALES) และ VLAN 20 (IT) ไว้แล้ว แต่พอร์ตทั้งหมดยังอยู่ใน VLAN 1 (default) จงกำหนดพอร์ตของ <b>PC0, PC2</b> ให้เข้า <b>VLAN 10</b> และพอร์ตของ <b>PC1, PC3</b> ให้เข้า <b>VLAN 20</b> ในโหมด Access',
      addr: [
        ['PC0', 'S1 : Fa0/1', 'VLAN 10 (SALES)'],
        ['PC1', 'S1 : Fa0/2', 'VLAN 20 (IT)'],
        ['PC2', 'S1 : Fa0/3', 'VLAN 10 (SALES)'],
        ['PC3', 'S1 : Fa0/4', 'VLAN 20 (IT)']
      ],
      hints: [
        'คลิกที่ <b>S1</b> เปิด CLI แล้วพิมพ์ <code>en</code> → <code>conf t</code> → <code>int fa0/1</code>',
        'ใช้คำสั่ง 2 บรรทัดสำหรับแต่ละพอร์ต: <code>switchport mode access</code> และ <code>switchport access vlan 10</code> (หรือ <code>20</code>)',
        'ตรวจสอบผลด้วยคำสั่ง <code>do show vlan brief</code> จะต้องเห็น Fa0/1, Fa0/3 อยู่ใต้ VLAN 10 และ Fa0/2, Fa0/4 อยู่ใต้ VLAN 20'
      ],
      allowAdd: false,
      setup(topo) {
        const s1 = topo.add('switch', 400, 140, 'S1');
        presetSwitch(s1, { hostname: 'S1', vlans: { 10: 'SALES', 20: 'IT' } });
        const pc0 = topo.add('pc', 140, 320, 'PC0');
        const pc1 = topo.add('pc', 310, 320, 'PC1');
        const pc2 = topo.add('pc', 490, 320, 'PC2');
        const pc3 = topo.add('pc', 660, 320, 'PC3');
        topo.connect(pc0, 'FastEthernet0', s1, 'FastEthernet0/1');
        topo.connect(pc1, 'FastEthernet0', s1, 'FastEthernet0/2');
        topo.connect(pc2, 'FastEthernet0', s1, 'FastEthernet0/3');
        topo.connect(pc3, 'FastEthernet0', s1, 'FastEthernet0/4');
      },
      checks(topo) {
        const s1 = topo.byName('S1');
        const isAcc = (pn, v) => !!(s1 && s1.ports[pn].mode === 'access' && s1.ports[pn].accessVlan === v);
        return [
          { text: 'กำหนด <code>Fa0/1</code> (PC0) เป็น Access Port ของ <code>VLAN 10</code>', ok: () => isAcc('FastEthernet0/1', 10) },
          { text: 'กำหนด <code>Fa0/3</code> (PC2) เป็น Access Port ของ <code>VLAN 10</code>', ok: () => isAcc('FastEthernet0/3', 10) },
          { text: 'กำหนด <code>Fa0/2</code> (PC1) เป็น Access Port ของ <code>VLAN 20</code>', ok: () => isAcc('FastEthernet0/2', 20) },
          { text: 'กำหนด <code>Fa0/4</code> (PC3) เป็น Access Port ของ <code>VLAN 20</code>', ok: () => isAcc('FastEthernet0/4', 20) }
        ];
      }
    },
    {
      id: 'm3', num: '03', color: '#34d399', diff: 'ระดับปานกลาง',
      title: 'ตั้งค่า IP และทดสอบ Ping ใน VLAN',
      short: 'กำหนด IPv4 Address ให้เครื่อง PC ตามวงเครือข่ายของแต่ละ VLAN และทดสอบส่งแพ็กเก็ต Ping',
      story: 'พอร์ตบน <b>S1</b> ถูกแบ่ง VLAN เรียบร้อยแล้ว แต่เครื่อง PC ทั้ง 4 เครื่องยังไม่มีหมายเลข IP Address จงคลิกที่แต่ละ PC → <b>Desktop → IP Configuration</b> ตั้งค่า IP ตามตาราง จากนั้นใช้ปุ่ม <b>✉️ ส่ง PDU (Ping)</b> หรือ Command Prompt ทดสอบการเชื่อมต่อ',
      addr: [
        ['PC0 (VLAN 10)', '192.168.10.11', '255.255.255.0'],
        ['PC2 (VLAN 10)', '192.168.10.12', '255.255.255.0'],
        ['PC1 (VLAN 20)', '192.168.20.11', '255.255.255.0'],
        ['PC3 (VLAN 20)', '192.168.20.12', '255.255.255.0']
      ],
      hints: [
        'คลิกที่ <b>PC0</b> → ไอคอน <b>IP Configuration</b> → กรอก IP <code>192.168.10.11</code> และ Mask <code>255.255.255.0</code> แล้วกดบันทึก',
        'ทำแบบเดียวกันกับ <b>PC2</b> (<code>192.168.10.12</code>), <b>PC1</b> (<code>192.168.20.11</code>), <b>PC3</b> (<code>192.168.20.12</code>) โดยใช้ Mask <code>255.255.255.0</code> ทั้งหมด',
        'กดปุ่ม <b>✉️ ส่ง PDU</b> ที่แถบเครื่องมือด้านล่าง แล้วคลิก <b>PC0 → PC2</b> และ <b>PC1 → PC3</b> เพื่อทดสอบ Ping จริง!'
      ],
      allowAdd: false,
      setup(topo) {
        const s1 = topo.add('switch', 400, 140, 'S1');
        presetSwitch(s1, {
          hostname: 'S1',
          vlans: { 10: 'SALES', 20: 'IT' },
          ports: {
            'FastEthernet0/1': { mode: 'access', accessVlan: 10 },
            'FastEthernet0/2': { mode: 'access', accessVlan: 20 },
            'FastEthernet0/3': { mode: 'access', accessVlan: 10 },
            'FastEthernet0/4': { mode: 'access', accessVlan: 20 }
          }
        });
        const pc0 = topo.add('pc', 140, 320, 'PC0');
        const pc1 = topo.add('pc', 310, 320, 'PC1');
        const pc2 = topo.add('pc', 490, 320, 'PC2');
        const pc3 = topo.add('pc', 660, 320, 'PC3');
        topo.connect(pc0, 'FastEthernet0', s1, 'FastEthernet0/1');
        topo.connect(pc1, 'FastEthernet0', s1, 'FastEthernet0/2');
        topo.connect(pc2, 'FastEthernet0', s1, 'FastEthernet0/3');
        topo.connect(pc3, 'FastEthernet0', s1, 'FastEthernet0/4');
      },
      checks(topo, ctx) {
        const pc0 = topo.byName('PC0'), pc1 = topo.byName('PC1'), pc2 = topo.byName('PC2'), pc3 = topo.byName('PC3');
        const hasIp = (p, ip) => !!(p && p.ip === ip && p.mask === '255.255.255.0');
        const pinged = (a, b) => ctx.pings.has(a.id + '>' + b.id) || ctx.pings.has(b.id + '>' + a.id);
        return [
          { text: 'ตั้งค่า IP ของ <b>PC0</b> (<code>192.168.10.11/24</code>) และ <b>PC2</b> (<code>192.168.10.12/24</code>)', ok: () => hasIp(pc0, '192.168.10.11') && hasIp(pc2, '192.168.10.12') },
          { text: 'ตั้งค่า IP ของ <b>PC1</b> (<code>192.168.20.11/24</code>) และ <b>PC3</b> (<code>192.168.20.12/24</code>)', ok: () => hasIp(pc1, '192.168.20.11') && hasIp(pc3, '192.168.20.12') },
          { text: 'ทดสอบ Ping ภายใน VLAN 10 (<b>PC0 ↔ PC2</b>) สำเร็จ', ok: () => Net.canReach(topo, pc0, pc2) && pinged(pc0, pc2) },
          { text: 'ทดสอบ Ping ภายใน VLAN 20 (<b>PC1 ↔ PC3</b>) สำเร็จ', ok: () => Net.canReach(topo, pc1, pc3) && pinged(pc1, pc3) }
        ];
      }
    },
    {
      id: 'm4', num: '04', color: '#fbbf24', diff: 'ระดับปานกลาง',
      title: 'เชื่อม 2 Switch ด้วย Trunk (802.1Q)',
      short: 'เดินสายเชื่อมระหว่าง S1 และ S2, เปิดโหมด Trunk 802.1Q และตั้งค่า VLAN บน S2 ให้สื่อสารข้าม Switch ได้',
      story: 'สำนักงานขยายไปชั้น 2 จึงเพิ่ม Switch <b>S2</b> (PC2 และ PC3 อยู่ที่ชั้น 2) แต่ตอนนี้ <b>S1</b> และ <b>S2</b> ยังไม่ได้เชื่อมสายถึงกัน และ <b>S2</b> ยังไม่ได้ตั้งค่า VLAN จงเดินสายเชื่อมต่อพอร์ต <code>Gig0/1</code> ของทั้งคู่, เปิดโหมด <b>Trunk</b> และตั้งค่า VLAN บน <b>S2</b> ให้แผนกเดียวกันคุยกันข้ามชั้นได้',
      addr: [
        ['S1 ↔ S2', 'Gig0/1 ↔ Gig0/1', 'Trunk (802.1Q)'],
        ['PC0 / PC2', '192.168.10.11 / .12', 'VLAN 10 (SALES)'],
        ['PC1 / PC3', '192.168.20.11 / .12', 'VLAN 20 (IT)'],
        ['S2 Ports', 'Fa0/1→V10, Fa0/2→V20', 'Access Mode']
      ],
      hints: [
        'เลือกเครื่องมือ <b>⚡ สาย LAN</b> ด้านล่าง → คลิก <b>S1</b> เลือก <code>GigabitEthernet0/1</code> → คลิก <b>S2</b> เลือก <code>GigabitEthernet0/1</code>',
        'เปิด CLI ของ <b>S1</b> และ <b>S2</b> แล้วพิมพ์: <code>en</code> → <code>conf t</code> → <code>int gig0/1</code> → <code>switchport mode trunk</code>',
        'บน <b>S2</b> สร้าง <code>vlan 10</code> (<code>name SALES</code>), <code>vlan 20</code> (<code>name IT</code>) แล้วตั้ง <code>int fa0/1</code> → <code>sw mode access</code> → <code>sw access vlan 10</code> และ <code>int fa0/2</code> → <code>sw mode access</code> → <code>sw access vlan 20</code>'
      ],
      allowAdd: false,
      setup(topo) {
        const s1 = topo.add('switch', 230, 150, 'S1');
        const s2 = topo.add('switch', 570, 150, 'S2');
        presetSwitch(s1, {
          hostname: 'S1',
          vlans: { 10: 'SALES', 20: 'IT' },
          ports: {
            'FastEthernet0/1': { mode: 'access', accessVlan: 10 },
            'FastEthernet0/2': { mode: 'access', accessVlan: 20 }
          }
        });
        s2.hostname = 'S2';
        const pc0 = topo.add('pc', 140, 320, 'PC0'); presetPC(pc0, '192.168.10.11', '255.255.255.0');
        const pc1 = topo.add('pc', 310, 320, 'PC1'); presetPC(pc1, '192.168.20.11', '255.255.255.0');
        const pc2 = topo.add('pc', 490, 320, 'PC2'); presetPC(pc2, '192.168.10.12', '255.255.255.0');
        const pc3 = topo.add('pc', 660, 320, 'PC3'); presetPC(pc3, '192.168.20.12', '255.255.255.0');
        topo.connect(pc0, 'FastEthernet0', s1, 'FastEthernet0/1');
        topo.connect(pc1, 'FastEthernet0', s1, 'FastEthernet0/2');
        topo.connect(pc2, 'FastEthernet0', s2, 'FastEthernet0/1');
        topo.connect(pc3, 'FastEthernet0', s2, 'FastEthernet0/2');
      },
      checks(topo) {
        const s1 = topo.byName('S1'), s2 = topo.byName('S2');
        const pc0 = topo.byName('PC0'), pc1 = topo.byName('PC1'), pc2 = topo.byName('PC2'), pc3 = topo.byName('PC3');
        const linked = !!(s1 && s2 && s1.ports['GigabitEthernet0/1'].link && s1.ports['GigabitEthernet0/1'].link.dev === s2.id && s1.ports['GigabitEthernet0/1'].link.port === 'GigabitEthernet0/1');
        return [
          { text: 'เชื่อมสายระหว่าง <b>S1 (Gig0/1)</b> กับ <b>S2 (Gig0/1)</b>', ok: () => linked },
          { text: 'ตั้งค่า <code>Gig0/1</code> บน <b>S1</b> และ <b>S2</b> เป็นโหมด <code>trunk</code>', ok: () => !!(s1 && s2 && s1.ports['GigabitEthernet0/1'].mode === 'trunk' && s2.ports['GigabitEthernet0/1'].mode === 'trunk') },
          { text: 'สร้าง VLAN 10, 20 บน <b>S2</b> และกำหนด <code>Fa0/1→V10</code>, <code>Fa0/2→V20</code>', ok: () => !!(s2 && s2.vlans[10] && s2.vlans[20] && s2.ports['FastEthernet0/1'].accessVlan === 10 && s2.ports['FastEthernet0/2'].accessVlan === 20) },
          { text: '<b>PC0 ↔ PC2</b> (VLAN 10) และ <b>PC1 ↔ PC3</b> (VLAN 20) สื่อสารข้าม Switch ได้', ok: () => Net.canReach(topo, pc0, pc2) && Net.canReach(topo, pc1, pc3) && !Net.canReach(topo, pc0, pc1) }
        ];
      }
    },
    {
      id: 'm5', num: '05', color: '#f472b6', diff: 'ระดับท้าทาย',
      title: 'นักสืบเครือข่าย (Troubleshooting)',
      short: 'ค้นหาและแก้ไขจุดบกพร่อง 4 จุดที่ซ่อนอยู่ในระบบ VLAN ทั้งพอร์ต Shutdown, Trunk Allowed, VLAN ผิด และ IP ผิด',
      story: '🚨 <b>แจ้งเหตุฉุกเฉิน!</b> พนักงานแผนก SALES และ IT แจ้งว่าส่งข้อมูลข้ามชั้นไม่ได้เลย ระบบนี้มี <b>จุดบกพร่องซ่อนอยู่ 4 จุด</b> จงใช้คำสั่ง <code>show vlan brief</code>, <code>show interfaces trunk</code>, <code>show ip interface brief</code> และตรวจสอบ IP ของ PC เพื่อซ่อมให้กลับมาใช้งานได้สมบูรณ์',
      addr: [
        ['PC0 (S1 Fa0/1)', '192.168.10.11/24', 'VLAN 10'],
        ['PC1 (S1 Fa0/2)', '192.168.20.11/24', 'VLAN 20'],
        ['PC2 (S2 Fa0/1)', '192.168.10.12/24', 'VLAN 10'],
        ['PC3 (S2 Fa0/2)', '192.168.20.12/24', 'VLAN 20']
      ],
      hints: [
        'สังเกตไฟสีแดงที่สายเชื่อม <b>PC1 — S1 (Fa0/2)</b>! พอร์ต Fa0/2 บน S1 ถูกปิดอยู่ ให้ใช้คำสั่ง <code>no shutdown</code>',
        'ลองพิมพ์ <code>show interfaces trunk</code> บน <b>S1</b> จะเห็นว่า Gig0/1 อนุญาตแค่ VLAN 10! แก้ด้วย <code>switchport trunk allowed vlan all</code> (หรือ <code>add 20</code>)',
        'บน <b>S2</b> พิมพ์ <code>show vlan brief</code> จะพบว่า <code>Fa0/1</code> (PC2) ไปอยู่ผิดที่ใน VLAN 20 ให้ย้ายกลับ VLAN 10 และตรวจ IP ของ <b>PC3</b> ว่าตั้งผิดเป็น .10.12 หรือไม่ (ต้องเป็น <code>192.168.20.12</code>)'
      ],
      allowAdd: false,
      setup(topo) {
        const s1 = topo.add('switch', 230, 150, 'S1');
        const s2 = topo.add('switch', 570, 150, 'S2');
        presetSwitch(s1, {
          hostname: 'S1',
          vlans: { 10: 'SALES', 20: 'IT' },
          ports: {
            'FastEthernet0/1': { mode: 'access', accessVlan: 10 },
            'FastEthernet0/2': { mode: 'access', accessVlan: 20, shutdown: true }, // BUG 1: shutdown
            'GigabitEthernet0/1': { mode: 'trunk', allowed: [10] } // BUG 2: missing VLAN 20
          }
        });
        presetSwitch(s2, {
          hostname: 'S2',
          vlans: { 10: 'SALES', 20: 'IT' },
          ports: {
            'FastEthernet0/1': { mode: 'access', accessVlan: 20 }, // BUG 3: wrong VLAN
            'FastEthernet0/2': { mode: 'access', accessVlan: 20 },
            'GigabitEthernet0/1': { mode: 'trunk', allowed: 'all' }
          }
        });
        const pc0 = topo.add('pc', 140, 320, 'PC0'); presetPC(pc0, '192.168.10.11', '255.255.255.0');
        const pc1 = topo.add('pc', 310, 320, 'PC1'); presetPC(pc1, '192.168.20.11', '255.255.255.0');
        const pc2 = topo.add('pc', 490, 320, 'PC2'); presetPC(pc2, '192.168.10.12', '255.255.255.0');
        const pc3 = topo.add('pc', 660, 320, 'PC3'); presetPC(pc3, '192.168.10.12', '255.255.255.0'); // BUG 4: wrong IP subnet
        topo.connect(pc0, 'FastEthernet0', s1, 'FastEthernet0/1');
        topo.connect(pc1, 'FastEthernet0', s1, 'FastEthernet0/2');
        topo.connect(pc2, 'FastEthernet0', s2, 'FastEthernet0/1');
        topo.connect(pc3, 'FastEthernet0', s2, 'FastEthernet0/2');
        topo.connect(s1, 'GigabitEthernet0/1', s2, 'GigabitEthernet0/1');
      },
      checks(topo) {
        const s1 = topo.byName('S1'), s2 = topo.byName('S2');
        const pc0 = topo.byName('PC0'), pc1 = topo.byName('PC1'), pc2 = topo.byName('PC2'), pc3 = topo.byName('PC3');
        return [
          { text: 'แก้จุดที่ 1: เปิดพอร์ต <code>Fa0/2</code> บน <b>S1</b> (<code>no shutdown</code>)', ok: () => !!(s1 && !s1.ports['FastEthernet0/2'].shutdown) },
          { text: 'แก้จุดที่ 2: อนุญาต <code>VLAN 20</code> บน Trunk <code>Gig0/1</code> ของ <b>S1</b>', ok: () => !!(s1 && Net.allowedHas(s1.ports['GigabitEthernet0/1'], 10) && Net.allowedHas(s1.ports['GigabitEthernet0/1'], 20)) },
          { text: 'แก้จุดที่ 3: ย้ายพอร์ต <code>Fa0/1</code> (PC2) บน <b>S2</b> ไปอยู่ <code>VLAN 10</code>', ok: () => !!(s2 && s2.ports['FastEthernet0/1'].accessVlan === 10) },
          { text: 'แก้จุดที่ 4: แก้ IP ของ <b>PC3</b> เป็น <code>192.168.20.12</code> และทั้ง 2 แผนก Ping ข้าม Switch ได้', ok: () => !!(pc3 && pc3.ip === '192.168.20.12') && Net.canReach(topo, pc0, pc2) && Net.canReach(topo, pc1, pc3) }
        ];
      }
    },
    {
      id: 'm6', num: '06', color: '#a78bfa', diff: 'ระดับขั้นสูง (Boss)',
      title: 'Inter-VLAN Routing (Router-on-a-Stick)',
      short: 'เชื่อม Router 2911 สร้าง Sub-interface 802.1Q และตั้ง Default Gateway ให้แผนก SALES และ IT คุยข้าม VLAN ได้',
      story: '🏆 <b>ภารกิจสุดท้าย!</b> ตอนนี้ PC0 (VLAN 10) และ PC1 (VLAN 20) ถูกแยกวงกันอย่างสมบูรณ์ แต่ผู้บริหารต้องการให้ทั้งสองแผนกส่งไฟล์หากันได้ผ่าน <b>Router R1 (2911)</b> จงเชื่อมสาย R1–S1, เปิด Trunk, สร้าง Sub-interface <code>Gig0/0.10</code> และ <code>Gig0/0.20</code>, ตั้ง Default Gateway และทดสอบ Ping ข้าม VLAN!',
      addr: [
        ['S1 ↔ R1', 'Gig0/2 ↔ Gig0/0', 'Trunk (S1)'],
        ['R1 Gig0/0.10', '192.168.10.1/24', 'dot1Q 10'],
        ['R1 Gig0/0.20', '192.168.20.1/24', 'dot1Q 20'],
        ['PC0 (V10)', '192.168.10.11/24', 'GW: 192.168.10.1'],
        ['PC1 (V20)', '192.168.20.11/24', 'GW: 192.168.20.1']
      ],
      hints: [
        'เชื่อมสาย <b>S1 (Gig0/2)</b> ↔ <b>R1 (Gig0/0)</b> แล้วเปิด CLI ของ <b>S1</b> พิมพ์ <code>int gig0/2</code> → <code>switchport mode trunk</code>',
        'บน <b>R1</b> พิมพ์: <code>en</code> → <code>conf t</code> → <code>int gig0/0</code> → <code>no shut</code> → <code>int gig0/0.10</code> → <code>encapsulation dot1Q 10</code> → <code>ip address 192.168.10.1 255.255.255.0</code> (ทำเหมือนกันกับ <code>gig0/0.20</code>)',
        'ตั้งค่า Default Gateway ให้ <b>PC0</b> = <code>192.168.10.1</code> และ <b>PC1</b> = <code>192.168.20.1</code> จากนั้นกด <b>✉️ ส่ง PDU</b> จาก <b>PC0 → PC1</b>!'
      ],
      allowAdd: false,
      setup(topo) {
        const r1 = topo.add('router', 400, 80, 'R1');
        r1.hostname = 'R1';
        const s1 = topo.add('switch', 400, 210, 'S1');
        presetSwitch(s1, {
          hostname: 'S1',
          vlans: { 10: 'SALES', 20: 'IT' },
          ports: {
            'FastEthernet0/1': { mode: 'access', accessVlan: 10 },
            'FastEthernet0/2': { mode: 'access', accessVlan: 20 }
          }
        });
        const pc0 = topo.add('pc', 220, 340, 'PC0'); presetPC(pc0, '192.168.10.11', '255.255.255.0');
        const pc1 = topo.add('pc', 580, 340, 'PC1'); presetPC(pc1, '192.168.20.11', '255.255.255.0');
        topo.connect(pc0, 'FastEthernet0', s1, 'FastEthernet0/1');
        topo.connect(pc1, 'FastEthernet0', s1, 'FastEthernet0/2');
      },
      checks(topo, ctx) {
        const r1 = topo.byName('R1'), s1 = topo.byName('S1'), pc0 = topo.byName('PC0'), pc1 = topo.byName('PC1');
        const linked = !!(s1 && r1 && s1.ports['GigabitEthernet0/2'].link && s1.ports['GigabitEthernet0/2'].link.dev === r1.id && s1.ports['GigabitEthernet0/2'].link.port === 'GigabitEthernet0/0');
        const subOk = (vid, ip) => {
          if (!r1) return false;
          return Object.values(r1.subifs).some(s => s.parent === 'GigabitEthernet0/0' && s.vlan === vid && s.ip === ip && s.mask === '255.255.255.0' && !s.shutdown);
        };
        const pinged = ctx.pings.has(pc0.id + '>' + pc1.id) || ctx.pings.has(pc1.id + '>' + pc0.id);
        return [
          { text: 'เชื่อม <b>S1 (Gig0/2) ↔ R1 (Gig0/0)</b> และตั้ง <code>Gig0/2</code> เป็น <code>trunk</code>', ok: () => linked && s1.ports['GigabitEthernet0/2'].mode === 'trunk' },
          { text: 'เปิดพอร์ตหลัก <code>Gig0/0</code> บน <b>R1</b> (<code>no shutdown</code>)', ok: () => !!(r1 && !r1.ports['GigabitEthernet0/0'].shutdown) },
          { text: 'สร้าง Sub-interface 802.1Q สำหรับ <b>VLAN 10</b> (<code>.10.1</code>) และ <b>VLAN 20</b> (<code>.20.1</code>)', ok: () => subOk(10, '192.168.10.1') && subOk(20, '192.168.20.1') },
          { text: 'ตั้ง Default Gateway ให้ <b>PC0</b> และ <b>PC1</b> ถูกต้อง', ok: () => !!(pc0 && pc1 && pc0.gateway === '192.168.10.1' && pc1.gateway === '192.168.20.1') },
          { text: 'ทดสอบ Ping ข้าม VLAN (<b>PC0 ↔ PC1</b>) สำเร็จ!', ok: () => Net.canReach(topo, pc0, pc1) && pinged }
        ];
      }
    }
  ];

  /* ---------------- Runtime state ---------------- */
  let currentMission = null; // mission object or 'sandbox'
  let topo = null;
  let tool = 'select'; // select | cable | pdu | delete | add-switch | add-router | add-pc
  let cableSrc = null; // { dev, port }
  let pduSrc = null;   // dev
  let timerId = null;
  let elapsed = 0;
  let hintsUsed = 0;
  let won = false;
  let ctx = { pings: new Set() };
  let activePortMenu = null;
  let mousePos = { x: 0, y: 0 };

  function fmtTime(s) {
    const m = Math.floor(s / 60), r = s % 60;
    return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  }

  function stopRuntime() {
    if (timerId) { clearInterval(timerId); timerId = null; }
    UI.closeAllWindows();
    closePortMenu();
    IOS.onPing = null;
  }

  /* ---------------- Level Select View ---------------- */
  function renderSelect() {
    stopRuntime();
    currentMission = null;
    const root = document.getElementById('game-root');
    if (!root) return;
    const progress = global.App ? global.App.state.game : {};
    const doneCount = MISSIONS.filter(m => progress[m.id] && progress[m.id].done).length;
    const totalStars = MISSIONS.reduce((a, m) => a + ((progress[m.id] && progress[m.id].stars) || 0), 0);

    root.innerHTML = `<div class="container">
      <div style="display:flex;justify-content:space-between;align-items:end;flex-wrap:wrap;gap:16px;margin-bottom:26px">
        <div>
          <span class="eyebrow">VLAN SIMULATION GAME · PACKET TRACER 9.0 EDITION</span>
          <h1 style="margin:6px 0">เกมภารกิจสร้างระบบเครือข่าย VLAN</h1>
          <p class="muted" style="margin:0">ลงมือเชื่อมสาย ตั้งค่า CLI จริง และทดสอบ Ping ทั้ง 6 ด่าน (ผ่านแล้ว <b>${doneCount}/6</b> ด่าน · สะสม <b>${totalStars}/18</b> ดาว)</p>
        </div>
        <button class="btn btn-primary" id="btn-sandbox">🛠️ เปิดโหมดอิสระ (Sandbox Lab)</button>
      </div>
      <div class="level-grid">
        ${MISSIONS.map(m => {
          const rec = progress[m.id] || {};
          const stars = rec.stars || 0;
          return `<div class="glass level-card" style="--c:${m.color}" data-num="${m.num}" data-mid="${m.id}">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span class="lv">MISSION ${m.num}</span>
              <span class="diff">${m.diff}</span>
            </div>
            <h3>${m.title}</h3>
            <p>${m.short}</p>
            <div class="lc-foot">
              <div class="stars">${[1, 2, 3].map(i => `<span class="s ${i <= stars ? 'on' : ''}">★</span>`).join('')}</div>
              <span class="muted" style="font-size:13px">${rec.done ? `คะแนนสูงสุด ${rec.score} · ${fmtTime(rec.time || 0)}` : 'คลิกเพื่อเริ่มภารกิจ →'}</span>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>`;

    root.querySelectorAll('.level-card').forEach(el => el.addEventListener('click', () => startMission(el.dataset.mid)));
    root.querySelector('#btn-sandbox').addEventListener('click', () => startSandbox());
  }

  /* ---------------- Start Mission / Sandbox ---------------- */
  function startSandbox() {
    startMission('sandbox');
  }

  function startMission(mid) {
    stopRuntime();
    currentMission = mid === 'sandbox' ? null : MISSIONS.find(m => m.id === mid);
    // Clean only game device sessions (don't disturb CLI Lab sessions!)
    if (topo) topo.devices.forEach(d => { if (IOS.sessions[d.id]) { IOS.sessions[d.id].destroy(); delete IOS.sessions[d.id]; } });

    topo = new Net.Topology();
    tool = 'select';
    cableSrc = null;
    pduSrc = null;
    elapsed = 0;
    hintsUsed = 0;
    won = false;
    ctx = { pings: new Set() };

    if (currentMission) {
      currentMission.setup(topo);
    } else {
      // Sandbox starter tip: 1 switch + 2 PCs ready to experiment, plus add more freely!
      const s1 = topo.add('switch', 390, 170, 'S1');
      const pc0 = topo.add('pc', 230, 320, 'PC0');
      const pc1 = topo.add('pc', 550, 320, 'PC1');
      topo.connect(pc0, 'FastEthernet0', s1, 'FastEthernet0/1');
      topo.connect(pc1, 'FastEthernet0', s1, 'FastEthernet0/2');
    }

    renderPlayShell();
    topo.on(() => {
      renderCanvas();
      evaluateChecks();
    });

    IOS.onPing = (srcDev, targetIp, res) => {
      if (res && res.ok) {
        const dstDev = topo.devices.find(d => Net.ownIps(topo, d).includes(targetIp));
        if (dstDev && dstDev.id !== srcDev.id) {
          ctx.pings.add(srcDev.id + '>' + dstDev.id);
          evaluateChecks();
        }
      }
    };

    renderCanvas();
    evaluateChecks();

    if (currentMission) {
      timerId = setInterval(() => {
        if (!won) {
          elapsed++;
          const el = document.getElementById('g-timer');
          if (el) el.textContent = fmtTime(elapsed);
        }
      }, 1000);
    }
  }

  /* ---------------- Play Shell ---------------- */
  function renderPlayShell() {
    const root = document.getElementById('game-root');
    const isSb = !currentMission;
    const m = currentMission;

    root.innerHTML = `<div class="play">
      <aside class="play-side">
        <div class="play-head">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span class="lv">${isSb ? 'SANDBOX LAB' : 'MISSION ' + m.num + ' · ' + m.diff}</span>
            <button class="btn btn-sm btn-ghost" id="g-back">← เลือกด่าน</button>
          </div>
          <h2>${isSb ? 'ห้องทดลองเครือข่ายอิสระ' : m.title}</h2>
          ${isSb ? '' : `<div class="play-meta">
            <div class="meta-chip"><div class="k">ความคืบหน้า</div><div class="v" id="g-pct">0%</div></div>
            <div class="meta-chip"><div class="k">เวลา</div><div class="v" id="g-timer">00:00</div></div>
            <div class="meta-chip"><div class="k">คำใบ้</div><div class="v" id="g-hints">0/3</div></div>
          </div>`}
        </div>
        <div class="play-scroll">
          ${isSb
            ? `<div class="story"><b>โหมดอิสระ (Packet Tracer 9.0 Style):</b> วาง Switch 2960, Router 2911 และ PC เพิ่มได้ตามต้องการ เชื่อมสาย LAN, คลิกอุปกรณ์เพื่อพิมพ์ CLI หรือตั้งค่า IP และส่ง PDU ทดสอบ Ping ได้เต็มที่!</div>
               <div class="callout tip" style="font-size:13.5px;padding:12px"><b>💡 วิธีใช้เครื่องมือด้านล่าง:</b><br>• <b>เลือก/เปิด</b>: คลิกอุปกรณ์เพื่อเปิด CLI/Desktop หรือลากเพื่อย้ายตำแหน่ง<br>• <b>สาย LAN</b>: คลิกอุปกรณ์ต้นทาง→เลือกพอร์ต→คลิกปลายทาง<br>• <b>ส่ง PDU</b>: คลิก PC ต้นทาง→ปลายทาง เพื่อดูแพ็กเก็ตวิ่งบนสาย</div>`
            : `<div class="story">${m.story}</div>
               <div class="side-h">📋 รายการภารกิจ (Real-time Assessment)</div>
               <ul class="obj-list" id="g-objs"></ul>
               <div class="side-h">📊 ตารางกำหนดค่าอ้างอิง</div>
               <table class="addr-table"><thead><tr><th>อุปกรณ์</th><th>พอร์ต / IP</th><th>VLAN / หมายเหตุ</th></tr></thead><tbody>
                 ${m.addr.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}
               </tbody></table>
               <div id="g-hint-area" style="margin-top:14px"></div>`
          }
        </div>
        <div class="play-actions">
          ${isSb ? '' : `<button class="btn btn-sm btn-warn" id="g-hint-btn">💡 ขอคำใบ้ (-10 คะแนน)</button>`}
          <button class="btn btn-sm" id="g-reset">↺ เริ่มด่านใหม่</button>
          <button class="btn btn-sm" id="g-close-wins">✕ ปิดหน้าต่างทั้งหมด</button>
        </div>
      </aside>
      <div class="ws-wrap">
        <div class="ws-top">
          <span class="mode-tag">Realtime / Simulation</span>
          <span class="muted">คลิกอุปกรณ์เพื่อตั้งค่า (CLI / Desktop) · ลากอุปกรณ์เพื่อจัดผังใหม่</span>
          <span style="flex:1"></span>
          <span class="muted" style="font-size:12.5px">🟢 Up · 🟡 Trunk · 🔴 Down</span>
        </div>
        <div class="workspace" id="g-ws">
          <svg class="ws-svg" id="g-svg"></svg>
          <div id="g-nodes"></div>
          <div class="ws-help" id="g-banner" style="opacity:0"></div>
          <div class="toolbar" id="g-toolbar">
            <button class="tool active" data-tool="select">${UI.Icons.select}<span>เลือก / เปิด</span></button>
            <button class="tool" data-tool="cable">${UI.Icons.cable}<span>สาย LAN</span></button>
            <button class="tool" data-tool="pdu">${UI.Icons.pdu}<span>ส่ง PDU</span></button>
            <button class="tool" data-tool="delete">${UI.Icons.trash}<span>ลบสาย/เครื่อง</span></button>
            ${isSb ? `<div class="tool-sep"></div>
              <button class="tool" data-tool="add-switch">${UI.Icons.switch}<span>+ 2960</span></button>
              <button class="tool" data-tool="add-router">${UI.Icons.router}<span>+ 2911</span></button>
              <button class="tool" data-tool="add-pc">${UI.Icons.pc}<span>+ PC</span></button>` : ''}
          </div>
        </div>
      </div>
    </div>`;

    root.querySelector('#g-back').addEventListener('click', renderSelect);
    root.querySelector('#g-reset').addEventListener('click', () => startMission(isSb ? 'sandbox' : m.id));
    root.querySelector('#g-close-wins').addEventListener('click', () => UI.closeAllWindows());
    if (!isSb) {
      root.querySelector('#g-hint-btn').addEventListener('click', showNextHint);
    }

    // Toolbar
    root.querySelectorAll('.tool').forEach(btn => btn.addEventListener('click', () => setTool(btn.dataset.tool)));

    // Workspace interactions
    const ws = document.getElementById('g-ws');
    ws.addEventListener('mousemove', e => {
      const r = ws.getBoundingClientRect();
      mousePos = { x: e.clientX - r.left, y: e.clientY - r.top };
      if (cableSrc) updateRubberLine();
    });
    ws.addEventListener('click', e => {
      if (e.target.closest('.node') || e.target.closest('.toolbar') || e.target.closest('.port-menu') || e.target.closest('.cable-hit')) return;
      closePortMenu();
      if (tool.startsWith('add-')) {
        const r = ws.getBoundingClientRect();
        const type = tool.slice(4);
        const x = Math.max(60, Math.min(r.width - 60, e.clientX - r.left));
        const y = Math.max(60, Math.min(r.height - 90, e.clientY - r.top));
        const d = topo.add(type, x, y);
        UI.toast(`วาง ${d.name} (${d.model}) บนพื้นที่ทำงานแล้ว`, 'ok');
        setTool('select');
        return;
      }
      if (cableSrc || pduSrc) {
        cableSrc = null; pduSrc = null;
        renderCanvas();
        updateBanner();
      }
    });
  }

  function setTool(t) {
    tool = t;
    cableSrc = null;
    pduSrc = null;
    closePortMenu();
    const ws = document.getElementById('g-ws');
    if (ws) {
      ws.className = 'workspace ' + (t === 'cable' ? 'tool-cable' : t === 'delete' ? 'tool-delete' : t.startsWith('add-') ? 'tool-place' : '');
    }
    document.querySelectorAll('#g-toolbar .tool').forEach(b => b.classList.toggle('active', b.dataset.tool === t));
    updateBanner();
    renderCanvas();
  }

  function updateBanner(custom) {
    const el = document.getElementById('g-banner');
    if (!el) return;
    let msg = custom || '';
    if (!msg) {
      if (tool === 'cable') msg = cableSrc ? `⚡ เลือกอุปกรณ์ปลายทางเพื่อต่อจาก ${cableSrc.dev.name} (${cableSrc.port.replace('FastEthernet', 'Fa').replace('GigabitEthernet', 'Gi')})` : '⚡ โหมดสาย Copper Straight-Through: คลิกอุปกรณ์ต้นทางเพื่อเลือกพอร์ต';
      else if (tool === 'pdu') msg = pduSrc ? `✉️ เลือกเครื่องปลายทางเพื่อส่ง Ping จาก ${pduSrc.name}` : '✉️ โหมด Simple PDU (Ping): คลิกเครื่อง PC ต้นทาง';
      else if (tool === 'delete') msg = '🗑️ โหมดลบ: คลิกที่สาย LAN (หรืออุปกรณ์ใน Sandbox) เพื่อลบ';
      else if (tool.startsWith('add-')) msg = '➕ คลิกบนพื้นที่ว่างเพื่อวางอุปกรณ์ใหม่';
    }
    el.textContent = msg;
    el.style.opacity = msg ? '1' : '0';
  }

  /* ---------------- Hints ---------------- */
  function showNextHint() {
    if (!currentMission) return;
    if (hintsUsed >= currentMission.hints.length) {
      UI.toast('ใช้คำใบ้ครบทั้ง 3 ข้อแล้วครับ');
      return;
    }
    const text = currentMission.hints[hintsUsed];
    hintsUsed++;
    const area = document.getElementById('g-hint-area');
    const div = document.createElement('div');
    div.className = 'hint-box';
    div.innerHTML = `<b>💡 คำใบ้ที่ ${hintsUsed}:</b> ${text}`;
    area.appendChild(div);
    const cnt = document.getElementById('g-hints');
    if (cnt) cnt.textContent = `${hintsUsed}/${currentMission.hints.length}`;
  }

  /* ---------------- Canvas Rendering ---------------- */
  function shortPort(pn) {
    return pn.replace('FastEthernet', 'Fa').replace('GigabitEthernet', 'Gi');
  }

  function renderCanvas() {
    const ws = document.getElementById('g-ws');
    const svg = document.getElementById('g-svg');
    const nodesBox = document.getElementById('g-nodes');
    if (!ws || !svg || !nodesBox || !topo) return;

    // 1) Cables + status triangles + port labels
    let svgHtml = '';
    topo.links.forEach(l => {
      const A = topo.get(l.a.dev), B = topo.get(l.b.dev);
      if (!A || !B) return;
      const isTrunk = (A.type === 'switch' && Net.swOperMode(topo, A, l.a.port) === 'trunk') ||
                      (B.type === 'switch' && Net.swOperMode(topo, B, l.b.port) === 'trunk');
      const upA = Net.linkUp(topo, A, l.a.port);
      const upB = Net.linkUp(topo, B, l.b.port);
      const colA = !upA ? '#ef4444' : '#22c55e';
      const colB = !upB ? '#ef4444' : '#22c55e';

      const ay = A.y - 16, by = B.y - 16;
      const dx = B.x - A.x, dy = by - ay;
      const lx1 = A.x + dx * 0.22, ly1 = ay + dy * 0.22;
      const lx2 = A.x + dx * 0.78, ly2 = ay + dy * 0.78;
      const tx1 = A.x + dx * 0.32, ty1 = ay + dy * 0.32 - 9;
      const tx2 = A.x + dx * 0.68, ty2 = ay + dy * 0.68 - 9;

      svgHtml += `<g data-lid="${l.id}">
        <line class="cable-hit" x1="${A.x}" y1="${ay}" x2="${B.x}" y2="${by}"/>
        <line class="cable ${isTrunk ? 'trunk' : ''}" x1="${A.x}" y1="${ay}" x2="${B.x}" y2="${by}"/>
        <circle cx="${lx1}" cy="${ly1}" r="5" fill="${colA}" stroke="#060a14" stroke-width="1.5"/>
        <circle cx="${lx2}" cy="${ly2}" r="5" fill="${colB}" stroke="#060a14" stroke-width="1.5"/>
        ${A.type !== 'pc' ? `<text class="plabel" x="${tx1}" y="${ty1}" text-anchor="middle">${shortPort(l.a.port)}</text>` : ''}
        ${B.type !== 'pc' ? `<text class="plabel" x="${tx2}" y="${ty2}" text-anchor="middle">${shortPort(l.b.port)}</text>` : ''}
      </g>`;
    });

    if (cableSrc) {
      svgHtml += `<line id="g-rubber" class="rubber" x1="${cableSrc.dev.x}" y1="${cableSrc.dev.y}" x2="${mousePos.x}" y2="${mousePos.y}"/>`;
    }
    svg.innerHTML = svgHtml;

    // Cable click for delete
    svg.querySelectorAll('g[data-lid]').forEach(g => {
      g.querySelector('.cable-hit').addEventListener('click', e => {
        e.stopPropagation();
        if (tool === 'delete') {
          topo.disconnect(g.dataset.lid);
          UI.toast('ถอดสาย LAN ออกแล้ว');
        }
      });
    });

    // 2) Device Nodes
    nodesBox.innerHTML = '';
    topo.devices.forEach(d => {
      const node = document.createElement('div');
      const selected = (cableSrc && cableSrc.dev.id === d.id) || (pduSrc && pduSrc.id === d.id);
      node.className = 'node' + (selected ? ' sel' : '');
      node.style.left = d.x + 'px';
      node.style.top = d.y + 'px';

      let subTag = '';
      if (d.type === 'pc') {
        const peer = topo.peer(d, 'FastEthernet0');
        let vlanBadge = '';
        if (peer && peer.dev.type === 'switch') {
          const v = peer.port.accessVlan;
          vlanBadge = `<span style="color:${UI.vlanColor(v)};font-size:10.5px;font-family:var(--mono)">VLAN ${v}</span>`;
        }
        subTag = `<div class="n-ip">${d.ip || 'No IP'}</div>${vlanBadge}`;
      } else if (d.type === 'switch') {
        const vs = Object.keys(d.vlans).map(Number).filter(v => v > 1 && v < 1002);
        subTag = vs.length ? `<div class="vtag">${vs.map(v => `<i style="background:${UI.vlanColor(v)}" title="VLAN ${v}"></i>`).join('')}</div>` : '';
      } else {
        const subCnt = Object.keys(d.subifs).length;
        subTag = subCnt ? `<div class="n-ip">${subCnt} sub-if</div>` : '';
      }

      node.innerHTML = `
        <div class="n-ico">${UI.Icons[d.type]}</div>
        <div class="n-model">${d.model}</div>
        <div class="n-name">${UI.esc(d.name)}</div>
        ${subTag}`;

      // Dragging + Click detection
      let down = null;
      let moved = false;
      node.addEventListener('mousedown', e => {
        if (e.button !== 0) return;
        e.stopPropagation();
        down = { sx: e.clientX, sy: e.clientY, ox: d.x, oy: d.y };
        moved = false;
        const onMove = ev => {
          if (!down || tool !== 'select') return;
          const dx = ev.clientX - down.sx, dy = ev.clientY - down.sy;
          if (Math.hypot(dx, dy) > 5) moved = true;
          if (moved) {
            const r = ws.getBoundingClientRect();
            d.x = Math.max(48, Math.min(r.width - 48, down.ox + dx));
            d.y = Math.max(48, Math.min(r.height - 90, down.oy + dy));
            renderCanvas();
          }
        };
        const onUp = () => {
          window.removeEventListener('mousemove', onMove);
          window.removeEventListener('mouseup', onUp);
          if (!moved) handleNodeClick(d, node);
          down = null;
        };
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
      });

      nodesBox.appendChild(node);
    });
  }

  function updateRubberLine() {
    const line = document.getElementById('g-rubber');
    if (line && cableSrc) {
      line.setAttribute('x2', mousePos.x);
      line.setAttribute('y2', mousePos.y);
    }
  }

  /* ---------------- Node Click Handler ---------------- */
  function handleNodeClick(dev, nodeEl) {
    closePortMenu();
    if (tool === 'select') {
      UI.openDeviceWindow(topo, dev, {
        onPingVisual: (srcDev, targetIp, res) => animatePingResult(srcDev, targetIp, res)
      });
      return;
    }
    if (tool === 'delete') {
      if (currentMission) {
        UI.toast('ในโหมดภารกิจลบได้เฉพาะสาย LAN ครับ (ป้องกันเผลอลบอุปกรณ์โจทย์)', 'err');
      } else {
        if (IOS.sessions[dev.id]) { IOS.sessions[dev.id].destroy(); delete IOS.sessions[dev.id]; }
        topo.remove(dev.id);
        UI.toast(`ลบ ${dev.name} ออกจากพื้นที่ทำงานแล้ว`);
      }
      return;
    }
    if (tool === 'cable') {
      if (cableSrc && cableSrc.dev.id === dev.id) {
        cableSrc = null; updateBanner(); renderCanvas(); return;
      }
      openPortMenu(dev, nodeEl, portName => {
        if (!cableSrc) {
          cableSrc = { dev, port: portName };
          updateBanner();
          renderCanvas();
        } else {
          const lnk = topo.connect(cableSrc.dev, cableSrc.port, dev, portName);
          if (lnk) {
            UI.toast(`เชื่อมสาย ${cableSrc.dev.name} (${shortPort(cableSrc.port)}) ↔ ${dev.name} (${shortPort(portName)}) สำเร็จ`, 'ok');
          } else {
            UI.toast('ไม่สามารถเชื่อมสายที่พอร์ตนี้ได้', 'err');
          }
          cableSrc = null;
          updateBanner();
          renderCanvas();
        }
      });
      return;
    }
    if (tool === 'pdu') {
      if (dev.type !== 'pc') {
        UI.toast('เลือกเครื่อง PC เป็นต้นทางและปลายทางสำหรับส่งซอง PDU ครับ', 'err');
        return;
      }
      if (!pduSrc) {
        if (!dev.ip) { UI.toast(`${dev.name} ยังไม่ได้ตั้งค่า IP Address`, 'err'); return; }
        pduSrc = dev;
        updateBanner();
        renderCanvas();
      } else {
        if (pduSrc.id === dev.id) { pduSrc = null; updateBanner(); renderCanvas(); return; }
        const src = pduSrc;
        pduSrc = null;
        updateBanner();
        renderCanvas();
        if (!dev.ip) { UI.toast(`${dev.name} ยังไม่ได้ตั้งค่า IP Address`, 'err'); return; }
        const ep = Net.sourceEndpoint(topo, src, dev.ip);
        const res = ep ? Net.ping(topo, ep, dev.ip) : { ok: false, reason: 'ต้นทางยังไม่มี IP Address', path: [] };
        animatePingResult(src, dev.ip, res, dev);
        if (res.ok) {
          ctx.pings.add(src.id + '>' + dev.id);
          evaluateChecks();
        }
      }
    }
  }

  /* ---------------- Port Picker Menu ---------------- */
  function closePortMenu() {
    if (activePortMenu) { activePortMenu.remove(); activePortMenu = null; }
  }

  function openPortMenu(dev, nodeEl, onPick) {
    closePortMenu();
    const ws = document.getElementById('g-ws');
    const menu = document.createElement('div');
    menu.className = 'port-menu';
    const ports = Object.values(dev.ports);
    // Show Gig ports + first 8 Fa ports (or all connected + free) so menu stays tidy
    const shown = dev.type === 'switch'
      ? ports.filter(p => p.name.startsWith('Gig') || +p.name.split('/')[1] <= 8 || p.link)
      : ports;

    menu.innerHTML = `<div class="pm-h">เลือกพอร์ตของ ${UI.esc(dev.name)}</div>` +
      shown.map(p => `<button data-p="${p.name}" ${p.link ? 'disabled' : ''}><span>${p.name}</span><span>${p.link ? 'ใช้งานอยู่' : 'ว่าง'}</span></button>`).join('');

    const left = Math.min(ws.clientWidth - 220, Math.max(10, dev.x + 30));
    const top = Math.min(ws.clientHeight - 280, Math.max(10, dev.y - 20));
    menu.style.left = left + 'px';
    menu.style.top = top + 'px';
    ws.appendChild(menu);
    activePortMenu = menu;

    menu.querySelectorAll('button:not(:disabled)').forEach(b => b.addEventListener('click', e => {
      e.stopPropagation();
      closePortMenu();
      onPick(b.dataset.p);
    }));
  }

  /* ---------------- PDU Envelope Animation ---------------- */
  function animatePingResult(srcDev, targetIp, res, dstDev) {
    const ws = document.getElementById('g-ws');
    if (!ws || !topo) return;
    let pts = [];
    if (res && res.path && res.path.length >= 2) {
      pts = res.path.map(id => topo.get(id)).filter(Boolean);
      // Add return trip if ok!
      if (res.ok) pts = pts.concat(pts.slice(0, -1).reverse());
    } else if (srcDev) {
      const peer = topo.peer(srcDev, 'FastEthernet0');
      pts = peer ? [srcDev, peer.dev] : [srcDev];
    }
    if (!pts.length) return;

    const env = document.createElement('div');
    env.className = 'pdu';
    env.innerHTML = UI.Icons.pdu;
    env.style.left = pts[0].x + 'px';
    env.style.top = pts[0].y + 'px';
    ws.appendChild(env);

    let seg = 0;
    function nextSeg() {
      if (seg >= pts.length - 1) {
        const last = pts[pts.length - 1];
        env.remove();
        const badge = document.createElement('div');
        badge.className = 'pdu-result';
        badge.style.left = last.x + 'px';
        badge.style.top = last.y + 'px';
        badge.textContent = res.ok ? '✅' : '❌';
        ws.appendChild(badge);
        setTimeout(() => badge.remove(), 950);
        const targetLabel = dstDev ? `${dstDev.name} (${targetIp})` : targetIp;
        if (res.ok) {
          UI.toast(`Ping สำเร็จ! ${srcDev.name} → ${targetLabel}${res.viaRouter ? ' (ผ่าน Router-on-a-Stick)' : ''}`, 'ok');
        } else {
          UI.toast(`Ping ล้มเหลว (${srcDev.name} → ${targetLabel}): ${res.reason || 'ไม่สามารถติดต่อได้'}`, 'err');
        }
        return;
      }
      const a = pts[seg], b = pts[seg + 1];
      const dur = 420;
      const t0 = performance.now();
      function frame(now) {
        const k = Math.min(1, (now - t0) / dur);
        env.style.left = (a.x + (b.x - a.x) * k) + 'px';
        env.style.top = (a.y + (b.y - a.y) * k) + 'px';
        if (k < 1) requestAnimationFrame(frame);
        else { seg++; nextSeg(); }
      }
      requestAnimationFrame(frame);
    }
    nextSeg();
  }

  /* ---------------- Assessment & Victory ---------------- */
  function evaluateChecks() {
    if (!currentMission || !topo) return;
    const list = currentMission.checks(topo, ctx);
    let done = 0;
    const ul = document.getElementById('g-objs');
    if (ul) {
      ul.innerHTML = list.map(c => {
        const ok = !!c.ok();
        if (ok) done++;
        return `<li class="obj ${ok ? 'done' : ''}"><span class="ck">${ok ? '✓' : ''}</span><span>${c.text}</span></li>`;
      }).join('');
    }
    const pct = Math.round((done / list.length) * 100);
    const pctEl = document.getElementById('g-pct');
    if (pctEl) pctEl.textContent = pct + '%';

    if (done === list.length && !won) {
      won = true;
      onVictory();
    }
  }

  function onVictory() {
    if (timerId) { clearInterval(timerId); timerId = null; }
    const timePenalty = Math.min(20, Math.floor(Math.max(0, elapsed - 180) / 30) * 2);
    const hintPenalty = hintsUsed * 10;
    const score = Math.max(50, 100 - hintPenalty - timePenalty);
    const stars = score >= 90 ? 3 : score >= 75 ? 2 : 1;

    if (global.App) global.App.saveMission(currentMission.id, { done: true, score, stars, time: elapsed, hints: hintsUsed });

    UI.confetti(80);
    const idx = MISSIONS.findIndex(x => x.id === currentMission.id);
    const next = MISSIONS[idx + 1];

    const m = UI.modal(`
      <div class="win-modal">
        <div class="trophy">🏆</div>
        <h2>ผ่านภารกิจที่ ${currentMission.num} สำเร็จ!</h2>
        <p class="muted">${UI.esc(currentMission.title)}</p>
        <div class="stars">${[1, 2, 3].map(i => `<span class="s ${i <= stars ? 'on' : ''}">★</span>`).join('')}</div>
        <div class="score-grid">
          <div class="meta-chip"><div class="k">คะแนนที่ได้</div><div class="v" style="color:#34d399">${score}/100</div></div>
          <div class="meta-chip"><div class="k">เวลาที่ใช้</div><div class="v">${fmtTime(elapsed)}</div></div>
          <div class="meta-chip"><div class="k">คำใบ้ที่ใช้</div><div class="v">${hintsUsed}</div></div>
        </div>
        <div class="modal-actions" style="justify-content:center">
          <button class="btn" data-act="select">กลับหน้าเลือกด่าน</button>
          ${next ? `<button class="btn btn-primary" data-act="next">ไปด่านถัดไป (ด่าน ${next.num}) →</button>` : `<button class="btn btn-success" data-act="report">📄 ดูใบสรุปคะแนน</button>`}
        </div>
      </div>`, { cls: 'win-modal' });

    m.el.querySelector('[data-act="select"]').addEventListener('click', () => { m.close(); renderSelect(); });
    const nextBtn = m.el.querySelector('[data-act="next"]');
    if (nextBtn) nextBtn.addEventListener('click', () => { m.close(); startMission(next.id); });
    const repBtn = m.el.querySelector('[data-act="report"]');
    if (repBtn) repBtn.addEventListener('click', () => { m.close(); global.App && global.App.go('report'); });
  }

  global.Game = { MISSIONS, renderSelect, startMission, stopRuntime };
})(window);
