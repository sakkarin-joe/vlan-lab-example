/*
 * lessons.js — เนื้อหาบทเรียน VLAN พื้นฐาน (ม.4)
 * อ้างอิง Cisco Packet Tracer 9.0, Catalyst 2960-24TT, Router 2911
 * Plain script: กำหนด window.LESSONS (ไม่ใช่ ES module)
 */
window.LESSONS = [
  /* ===================================================================
   * บทที่ 1 : LAN, Switch และ Broadcast Domain
   * =================================================================== */
  {
    id: 'l1',
    title: 'LAN, Switch และ Broadcast Domain',
    subtitle: 'ปัญหาที่เกิดขึ้นเมื่อเครือข่ายยังไม่มี VLAN',
    icon: '🌐',
    minutes: 10,
    html: `
<p class="lesson-lead">ลองนึกภาพโรงเรียนที่มีห้องประชุมใหญ่ห้องเดียว แล้วให้นักเรียนทุกห้องเรียนรวมกันในนั้น ถ้าใครสักคนตะโกนประกาศ ทุกคนในห้องก็ต้องได้ยิน ทั้งที่เรื่องนั้นอาจไม่เกี่ยวกับตัวเองเลย&nbsp;— เครือข่าย LAN ที่ไม่มี VLAN ก็เป็นแบบนี้เลย บทนี้เราจะมาดูว่าทำไมมันถึงเป็นปัญหา</p>

<h2>1. LAN คืออะไร?</h2>
<p><strong>LAN (Local Area Network)</strong> คือเครือข่ายที่เชื่อมคอมพิวเตอร์ในพื้นที่จำกัด เช่น ในห้องคอม ในอาคาร หรือทั้งโรงเรียน อุปกรณ์หลักที่ใช้เชื่อมเครื่องต่าง ๆ เข้าด้วยกันคือ <strong>Switch</strong></p>
<div class="grid-3">
  <div class="card-mini"><h4>🖥️ End Device</h4><p>อุปกรณ์ปลายทาง เช่น PC, Laptop, Printer, Server ที่ผู้ใช้ใช้งานจริง</p></div>
  <div class="card-mini"><h4>🔀 Switch</h4><p>ศูนย์กลางของ LAN ส่งข้อมูลไปยังพอร์ตที่ถูกต้องโดยดูจาก <strong>MAC Address</strong> (ทำงานที่ Layer 2)</p></div>
  <div class="card-mini"><h4>🌍 Router</h4><p>เชื่อมระหว่างเครือข่ายที่ต่างกัน (ต่าง Subnet) โดยดูจาก <strong>IP Address</strong> (ทำงานที่ Layer 3)</p></div>
</div>

<h2>2. Switch ทำงานอย่างไร?</h2>
<p>Switch จะจำว่า MAC Address ของเครื่องไหนอยู่ที่พอร์ตไหน โดยเก็บไว้ในตารางชื่อ <strong>MAC Address Table</strong> เมื่อมีข้อมูล (เรียกว่า <strong>Frame</strong>) เข้ามา Switch จะ:</p>
<ol class="steps">
  <li><strong>เรียนรู้ (Learn)</strong> จด MAC ต้นทางพร้อมหมายเลขพอร์ตลงในตาราง</li>
  <li><strong>ค้นหา (Lookup)</strong> ดูว่า MAC ปลายทางอยู่ที่พอร์ตไหน</li>
  <li><strong>ส่งต่อ (Forward)</strong> ถ้ารู้พอร์ต ก็ส่งไปเฉพาะพอร์ตนั้น (เหมือนส่งจดหมายถึงห้องที่ถูกต้อง)</li>
  <li><strong>กระจาย (Flood)</strong> ถ้าไม่รู้ หรือเป็น Broadcast ก็ส่งออกไป <em>ทุกพอร์ต</em> ยกเว้นพอร์ตที่รับเข้ามา</li>
</ol>

<h2>3. Broadcast และ Broadcast Domain</h2>
<p><strong>Broadcast</strong> คือข้อความที่ส่งถึง "ทุกคน" ในเครือข่าย (MAC ปลายทาง <code>FF:FF:FF:FF:FF:FF</code>) เช่น ข้อความ <strong>ARP</strong> ที่ถามว่า "ใครเป็นเจ้าของ IP 192.168.1.20 บ้าง?" หรือ <strong>DHCP Discover</strong> ที่ตะโกนหา Server แจก IP</p>
<p><strong>Broadcast Domain</strong> คือ "อาณาเขต" ที่ Broadcast เดินทางไปถึงได้ ถ้าไม่มี VLAN — <strong>ทุกพอร์ตของ Switch อยู่ใน Broadcast Domain เดียวกัน</strong> (ทุกพอร์ตอยู่ใน <span class="badge v1">VLAN 1</span> โดยอัตโนมัติ)</p>

<figure class="figure">
  <svg viewBox="0 0 640 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Broadcast จาก PC1 กระจายไปทุกเครื่องผ่าน Switch">
    <g stroke="#94a3b8" stroke-width="2">
      <line x1="100" y1="88" x2="320" y2="150"/>
      <line x1="320" y1="88" x2="320" y2="150"/>
      <line x1="540" y1="88" x2="320" y2="150"/>
      <line x1="100" y1="212" x2="320" y2="150"/>
      <line x1="320" y1="212" x2="320" y2="150"/>
      <line x1="540" y1="212" x2="320" y2="150"/>
    </g>
    <rect x="245" y="128" width="150" height="44" rx="10" fill="#1e293b" stroke="#94a3b8" stroke-width="2"/>
    <text x="320" y="155" text-anchor="middle" font-size="14" fill="#e2e8f0" font-family="inherit">Switch (2960)</text>
    <g transform="translate(100,40)"><rect x="-22" y="-16" width="44" height="30" rx="4" fill="#0f172a" stroke="#fb923c" stroke-width="2.5"/><rect x="-4" y="14" width="8" height="6" fill="#fb923c"/><rect x="-14" y="20" width="28" height="4" rx="2" fill="#fb923c"/><text y="-24" text-anchor="middle" font-size="12" fill="#fb923c" font-family="inherit">PC1 (ผู้ส่ง)</text></g>
    <g transform="translate(320,40)"><rect x="-22" y="-16" width="44" height="30" rx="4" fill="#0f172a" stroke="#94a3b8" stroke-width="2"/><rect x="-4" y="14" width="8" height="6" fill="#94a3b8"/><rect x="-14" y="20" width="28" height="4" rx="2" fill="#94a3b8"/><text y="-24" text-anchor="middle" font-size="12" fill="#e2e8f0" font-family="inherit">PC2 (บัญชี)</text></g>
    <g transform="translate(540,40)"><rect x="-22" y="-16" width="44" height="30" rx="4" fill="#0f172a" stroke="#94a3b8" stroke-width="2"/><rect x="-4" y="14" width="8" height="6" fill="#94a3b8"/><rect x="-14" y="20" width="28" height="4" rx="2" fill="#94a3b8"/><text y="-24" text-anchor="middle" font-size="12" fill="#e2e8f0" font-family="inherit">PC3 (ครู)</text></g>
    <g transform="translate(100,230)"><rect x="-22" y="-16" width="44" height="30" rx="4" fill="#0f172a" stroke="#94a3b8" stroke-width="2"/><rect x="-4" y="14" width="8" height="6" fill="#94a3b8"/><rect x="-14" y="20" width="28" height="4" rx="2" fill="#94a3b8"/><text y="44" text-anchor="middle" font-size="12" fill="#e2e8f0" font-family="inherit">PC4 (นักเรียน)</text></g>
    <g transform="translate(320,230)"><rect x="-22" y="-16" width="44" height="30" rx="4" fill="#0f172a" stroke="#94a3b8" stroke-width="2"/><rect x="-4" y="14" width="8" height="6" fill="#94a3b8"/><rect x="-14" y="20" width="28" height="4" rx="2" fill="#94a3b8"/><text y="44" text-anchor="middle" font-size="12" fill="#e2e8f0" font-family="inherit">PC5 (ธุรการ)</text></g>
    <g transform="translate(540,230)"><rect x="-22" y="-16" width="44" height="30" rx="4" fill="#0f172a" stroke="#94a3b8" stroke-width="2"/><rect x="-4" y="14" width="8" height="6" fill="#94a3b8"/><rect x="-14" y="20" width="28" height="4" rx="2" fill="#94a3b8"/><text y="44" text-anchor="middle" font-size="12" fill="#e2e8f0" font-family="inherit">PC6 (Printer)</text></g>
    <circle r="6" fill="#fb923c"><animateMotion dur="2.4s" repeatCount="indefinite" path="M100,88 L320,150" keyPoints="0;1;1" keyTimes="0;0.5;1" calcMode="linear"/></circle>
    <circle r="6" fill="#fb923c" opacity="0"><animateMotion dur="2.4s" repeatCount="indefinite" path="M320,150 L320,88" keyPoints="0;0;1" keyTimes="0;0.5;1" calcMode="linear"/><animate attributeName="opacity" values="0;0;1;1" keyTimes="0;0.49;0.5;1" dur="2.4s" repeatCount="indefinite"/></circle>
    <circle r="6" fill="#fb923c" opacity="0"><animateMotion dur="2.4s" repeatCount="indefinite" path="M320,150 L540,88" keyPoints="0;0;1" keyTimes="0;0.5;1" calcMode="linear"/><animate attributeName="opacity" values="0;0;1;1" keyTimes="0;0.49;0.5;1" dur="2.4s" repeatCount="indefinite"/></circle>
    <circle r="6" fill="#fb923c" opacity="0"><animateMotion dur="2.4s" repeatCount="indefinite" path="M320,150 L100,212" keyPoints="0;0;1" keyTimes="0;0.5;1" calcMode="linear"/><animate attributeName="opacity" values="0;0;1;1" keyTimes="0;0.49;0.5;1" dur="2.4s" repeatCount="indefinite"/></circle>
    <circle r="6" fill="#fb923c" opacity="0"><animateMotion dur="2.4s" repeatCount="indefinite" path="M320,150 L320,212" keyPoints="0;0;1" keyTimes="0;0.5;1" calcMode="linear"/><animate attributeName="opacity" values="0;0;1;1" keyTimes="0;0.49;0.5;1" dur="2.4s" repeatCount="indefinite"/></circle>
    <circle r="6" fill="#fb923c" opacity="0"><animateMotion dur="2.4s" repeatCount="indefinite" path="M320,150 L540,212" keyPoints="0;0;1" keyTimes="0;0.5;1" calcMode="linear"/><animate attributeName="opacity" values="0;0;1;1" keyTimes="0;0.49;0.5;1" dur="2.4s" repeatCount="indefinite"/></circle>
  </svg>
  <figcaption>ไม่มี VLAN: Broadcast จาก PC1 ถูกส่งไปถึง <strong>ทุกเครื่อง</strong> ใน Switch เพราะทุกพอร์ตอยู่ใน Broadcast Domain เดียวกัน (VLAN 1)</figcaption>
</figure>

<div class="callout info">
  <div class="callout-title">💡 เปรียบเทียบให้เห็นภาพ</div>
  <p>Broadcast Domain เหมือน <strong>ระยะเสียงตามสายของโรงเรียน</strong> ถ้าลำโพงต่อไว้ทุกห้อง ประกาศเรื่องของ ม.6 ก็ดังไปถึงห้อง ม.1 ด้วย ทั้งที่ ม.1 ไม่จำเป็นต้องฟังเลย ยิ่งโรงเรียนใหญ่ เสียงประกาศยิ่งเยอะ จนเรียนกันไม่รู้เรื่อง!</p>
</div>

<h2>4. ปัญหาเมื่อไม่มี VLAN</h2>
<div class="grid-3">
  <div class="card-mini"><h4>📢 Broadcast เยอะเกินไป</h4><p>ยิ่งมีเครื่องมาก Broadcast ก็ยิ่งมาก ทุกเครื่องต้องหยุดอ่านข้อความที่ไม่เกี่ยวกับตัวเอง ทำให้เครือข่ายช้า ถ้ารุนแรงอาจเกิด <strong>Broadcast Storm</strong> (พายุ Broadcast) จนเครือข่ายล่ม</p></div>
  <div class="card-mini"><h4>🔓 ความปลอดภัยต่ำ</h4><p>เครื่องของนักเรียนอยู่วงเดียวกับเครื่องฝ่ายการเงินหรือเครื่องเก็บคะแนน ใครมีโปรแกรมดักข้อมูล (Sniffer) ก็อาจแอบดูข้อมูลสำคัญได้ง่าย</p></div>
  <div class="card-mini"><h4>🧩 จัดการยาก</h4><p>อยากแยกเครือข่ายตามแผนก ก็ต้องซื้อ Switch แยกทีละตัว เดินสายใหม่ทุกครั้งที่มีคนย้ายโต๊ะ เปลืองเงินและเปลืองแรง</p></div>
</div>

<h3>Broadcast Storm คืออะไร?</h3>
<p><strong>Broadcast Storm</strong> คือสถานการณ์ที่ Broadcast ถูกส่งวนซ้ำไปมาจำนวนมหาศาล (มักเกิดจากการต่อสาย Switch เป็นวงวน หรือ Loop) จนแบนด์วิดท์เต็ม อุปกรณ์ทำงานหนัก และเครือข่ายใช้งานไม่ได้ VLAN ช่วย <strong>จำกัดขอบเขต</strong> ความเสียหายให้อยู่แค่ใน VLAN เดียว ไม่ลามไปทั้งองค์กร</p>

<div class="callout warn">
  <div class="callout-title">⚠️ จำให้ขึ้นใจ</div>
  <p><strong>Switch</strong> แบ่ง <em>Collision Domain</em> (ทุกพอร์ตแยกกัน) แต่ <strong>ไม่แบ่ง Broadcast Domain</strong> โดยค่าเริ่มต้น<br>อุปกรณ์ที่แบ่ง Broadcast Domain ได้คือ <strong>Router</strong> และ <strong>VLAN</strong> บน Switch</p>
</div>

<h2>5. ทางออก: แบ่งห้องใหญ่เป็นห้องเรียนย่อย</h2>
<p>แทนที่จะซื้อ Switch แยกให้ทุกแผนก เราสามารถใช้ <strong>VLAN (Virtual LAN)</strong> แบ่ง Switch ตัวเดียวออกเป็นหลาย ๆ เครือข่ายเสมือน เหมือนเอา <strong>ฉากกั้นห้อง</strong> มากั้นห้องประชุมใหญ่ให้กลายเป็นห้องเรียนหลายห้อง ใครตะโกนในห้องไหน ก็ได้ยินแค่ในห้องนั้น</p>

<table class="data-table">
  <thead>
    <tr><th>หัวข้อ</th><th>ไม่มี VLAN</th><th>มี VLAN</th></tr>
  </thead>
  <tbody>
    <tr><td>จำนวน Broadcast Domain</td><td>1 วงใหญ่ (VLAN 1)</td><td>เท่ากับจำนวน VLAN ที่สร้าง</td></tr>
    <tr><td>Broadcast ไปถึง</td><td>ทุกเครื่องใน Switch</td><td>เฉพาะเครื่องใน VLAN เดียวกัน</td></tr>
    <tr><td>ความปลอดภัย</td><td>ต่ำ ทุกคนอยู่วงเดียวกัน</td><td>สูงขึ้น แยกกลุ่มชัดเจน</td></tr>
    <tr><td>การย้ายเครื่อง/แผนก</td><td>ต้องเดินสายใหม่</td><td>แค่เปลี่ยน VLAN ของพอร์ตด้วยคำสั่ง</td></tr>
    <tr><td>ค่าใช้จ่าย</td><td>ต้องซื้อ Switch แยกแผนก</td><td>ใช้ Switch ตัวเดิมได้</td></tr>
  </tbody>
</table>

<div class="callout tip">
  <div class="callout-title">💡 ทดลองคิด</div>
  <p>ห้องคอมของโรงเรียนมี 40 เครื่อง ครูต้องการให้เครื่องครู 1 เครื่องและเครื่อง Printer อยู่คนละวงกับเครื่องนักเรียน ถ้าไม่มี VLAN ต้องทำอย่างไร? ถ้ามี VLAN ล่ะ? (ลองตอบในใจก่อนไปบทถัดไป 😉)</p>
</div>

<div class="summary-box">
  <div class="callout-title">📌 สรุปท้ายบท</div>
  <ul>
    <li>Switch ส่งข้อมูลโดยดู <strong>MAC Address</strong> และ Flood Broadcast ออกทุกพอร์ต</li>
    <li><strong>Broadcast Domain</strong> คือพื้นที่ที่ Broadcast ไปถึงได้ — ถ้าไม่มี VLAN ทั้ง Switch คือวงเดียว (VLAN 1)</li>
    <li>ปัญหาของ LAN ที่ไม่มี VLAN: Broadcast มาก/Broadcast Storm, ความปลอดภัยต่ำ, จัดการยาก</li>
    <li>Router และ VLAN เป็นสิ่งที่ <strong>แบ่ง Broadcast Domain</strong> ได้</li>
    <li>VLAN = การแบ่งห้องใหญ่เป็นห้องเรียนย่อย โดยใช้ Switch ตัวเดิม</li>
  </ul>
</div>
`
  },

  /* ===================================================================
   * บทที่ 2 : VLAN คืออะไร
   * =================================================================== */
  {
    id: 'l2',
    title: 'VLAN คืออะไร',
    subtitle: 'ประโยชน์ ประเภทของ VLAN และช่วงหมายเลข VLAN ID',
    icon: '🏫',
    minutes: 12,
    html: `
<p class="lesson-lead"><strong>VLAN (Virtual Local Area Network)</strong> คือการแบ่ง Switch ตัวเดียวออกเป็นหลายเครือข่ายเสมือน แต่ละ VLAN เปรียบเหมือน <strong>ห้องเรียนแต่ละห้อง</strong> ในอาคารเดียวกัน เดินผ่านทางเดินเดียวกันได้ แต่เสียงคุยในห้องหนึ่งไม่ดังไปรบกวนอีกห้อง</p>

<h2>1. หลักการของ VLAN</h2>
<ul>
  <li>1 VLAN = <strong>1 Broadcast Domain</strong></li>
  <li>เครื่องที่อยู่ <strong>VLAN เดียวกัน</strong> คุยกันได้โดยตรง (เหมือนอยู่ Switch ตัวเดียวกัน)</li>
  <li>เครื่องที่อยู่ <strong>ต่าง VLAN</strong> คุยกันตรง ๆ ไม่ได้ ต้องผ่าน <strong>Router</strong> หรือ Layer 3 Switch (เรียนในบทที่ 6)</li>
  <li>โดยทั่วไป 1 VLAN จะใช้ <strong>1 Subnet (วง IP)</strong> เช่น VLAN 10 ใช้ 192.168.10.0/24</li>
  <li>การกำหนดว่าเครื่องไหนอยู่ VLAN อะไร ทำที่ <strong>พอร์ตของ Switch</strong> ไม่ใช่ที่ตัว PC</li>
</ul>

<figure class="figure">
  <svg viewBox="0 0 640 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Switch ตัวเดียวแบ่งเป็น VLAN 10 และ VLAN 20">
    <rect x="20" y="20" width="285" height="280" rx="16" fill="#38bdf8" fill-opacity="0.08" stroke="#38bdf8" stroke-width="2" stroke-dasharray="8 6"/>
    <rect x="335" y="20" width="285" height="280" rx="16" fill="#f472b6" fill-opacity="0.08" stroke="#f472b6" stroke-width="2" stroke-dasharray="8 6"/>
    <text x="40" y="45" font-size="14" font-weight="bold" fill="#38bdf8" font-family="inherit">VLAN 10 — SALES</text>
    <text x="600" y="45" text-anchor="end" font-size="14" font-weight="bold" fill="#f472b6" font-family="inherit">VLAN 20 — IT</text>
    <g stroke-width="2.5">
      <line x1="110" y1="100" x2="320" y2="160" stroke="#38bdf8"/>
      <line x1="110" y1="232" x2="320" y2="160" stroke="#38bdf8"/>
      <line x1="530" y1="100" x2="320" y2="160" stroke="#f472b6"/>
      <line x1="530" y1="232" x2="320" y2="160" stroke="#f472b6"/>
    </g>
    <rect x="245" y="138" width="150" height="44" rx="10" fill="#1e293b" stroke="#94a3b8" stroke-width="2"/>
    <text x="320" y="165" text-anchor="middle" font-size="14" fill="#e2e8f0" font-family="inherit">S1 (2960)</text>
    <g transform="translate(110,78)"><rect x="-22" y="-16" width="44" height="30" rx="4" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/><rect x="-4" y="14" width="8" height="6" fill="#38bdf8"/><rect x="-14" y="20" width="28" height="4" rx="2" fill="#38bdf8"/><text x="32" y="4" font-size="12" fill="#e2e8f0" font-family="inherit">PC1 (Fa0/1)</text></g>
    <g transform="translate(110,250)"><rect x="-22" y="-16" width="44" height="30" rx="4" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/><rect x="-4" y="14" width="8" height="6" fill="#38bdf8"/><rect x="-14" y="20" width="28" height="4" rx="2" fill="#38bdf8"/><text x="32" y="4" font-size="12" fill="#e2e8f0" font-family="inherit">PC2 (Fa0/2)</text></g>
    <g transform="translate(530,78)"><rect x="-22" y="-16" width="44" height="30" rx="4" fill="#0f172a" stroke="#f472b6" stroke-width="2"/><rect x="-4" y="14" width="8" height="6" fill="#f472b6"/><rect x="-14" y="20" width="28" height="4" rx="2" fill="#f472b6"/><text x="-32" y="4" text-anchor="end" font-size="12" fill="#e2e8f0" font-family="inherit">PC3 (Fa0/13)</text></g>
    <g transform="translate(530,250)"><rect x="-22" y="-16" width="44" height="30" rx="4" fill="#0f172a" stroke="#f472b6" stroke-width="2"/><rect x="-4" y="14" width="8" height="6" fill="#f472b6"/><rect x="-14" y="20" width="28" height="4" rx="2" fill="#f472b6"/><text x="-32" y="4" text-anchor="end" font-size="12" fill="#e2e8f0" font-family="inherit">PC4 (Fa0/14)</text></g>
    <circle r="6" fill="#38bdf8"><animateMotion dur="2.4s" repeatCount="indefinite" path="M110,100 L320,160 L110,232" calcMode="linear"/></circle>
    <text x="320" y="292" text-anchor="middle" font-size="12" fill="#e2e8f0" font-family="inherit">Broadcast ของ VLAN 10 ไม่ข้ามไป VLAN 20</text>
  </svg>
  <figcaption>Switch ตัวเดียว แต่แบ่งเป็น 2 VLAN — Broadcast จาก PC1 ไปถึงแค่ PC2 ที่อยู่ <span class="badge v10">VLAN 10</span> เท่านั้น</figcaption>
</figure>

<h2>2. ประโยชน์ของ VLAN</h2>
<div class="grid-2">
  <div class="card-mini"><h4>⚡ ประสิทธิภาพดีขึ้น</h4><p>Broadcast Domain เล็กลง เครื่องแต่ละเครื่องไม่ต้องรับข้อความที่ไม่เกี่ยวข้อง เครือข่ายจึงเร็วขึ้น</p></div>
  <div class="card-mini"><h4>🔐 ปลอดภัยขึ้น</h4><p>แยกเครื่องสำคัญ (เช่น ฝ่ายการเงิน, เครื่องเก็บคะแนน) ออกจากเครื่องนักเรียน คุยข้าม VLAN ต้องผ่าน Router ซึ่งตั้งกฎกรองได้</p></div>
  <div class="card-mini"><h4>💰 ประหยัด</h4><p>ไม่ต้องซื้อ Switch แยกแผนก ใช้ Switch ตัวเดิมแบ่งได้หลายกลุ่ม</p></div>
  <div class="card-mini"><h4>🧭 จัดการง่าย</h4><p>จัดกลุ่มตามหน้าที่ ไม่ใช่ตามตำแหน่งโต๊ะ คนย้ายแผนกก็แค่เปลี่ยน VLAN ของพอร์ตด้วยคำสั่งเดียว</p></div>
</div>

<h2>3. ประเภทของ VLAN</h2>
<table class="data-table">
  <thead>
    <tr><th>ประเภท</th><th>ความหมาย</th><th>ตัวอย่าง</th></tr>
  </thead>
  <tbody>
    <tr><td><span class="badge v1">Default VLAN</span></td><td>VLAN ที่ทุกพอร์ตอยู่ตั้งแต่แกะกล่อง คือ <strong>VLAN 1</strong> ลบไม่ได้ เปลี่ยนชื่อไม่ได้</td><td>VLAN 1 (default)</td></tr>
    <tr><td><span class="badge v10">Data VLAN</span></td><td>VLAN สำหรับข้อมูลของผู้ใช้ทั่วไป บางครั้งเรียกว่า User VLAN</td><td>VLAN 10 SALES, VLAN 20 IT</td></tr>
    <tr><td><span class="badge v99">Native VLAN</span></td><td>VLAN ที่วิ่งบน Trunk แบบ <strong>ไม่ติด Tag</strong> ค่าเริ่มต้นคือ VLAN 1 แต่แนะนำให้เปลี่ยนเป็น VLAN ที่ไม่ได้ใช้งาน</td><td>VLAN 99</td></tr>
    <tr><td><span class="badge v30">Management VLAN</span></td><td>VLAN สำหรับเข้าไปจัดการ Switch จากระยะไกล (Telnet/SSH) โดยตั้ง IP ให้ <code>interface vlan</code></td><td>VLAN 99 หรือ VLAN 100</td></tr>
    <tr><td><span class="badge v20">Voice VLAN</span></td><td>VLAN แยกสำหรับโทรศัพท์ IP (VoIP) ให้เสียงได้รับความสำคัญก่อน ไม่สะดุด</td><td>VLAN 150 (<code>switchport voice vlan 150</code>)</td></tr>
  </tbody>
</table>

<div class="callout info">
  <div class="callout-title">💡 ทำไมไม่ควรใช้ VLAN 1 ทำงานจริง?</div>
  <p>เพราะทุกพอร์ตอยู่ VLAN 1 ตั้งแต่แรก ถ้าใครเอาสายมาเสียบพอร์ตว่าง ก็จะเข้ามาอยู่วงเดียวกับเราทันที ผู้ดูแลระบบจึงนิยมย้ายผู้ใช้ไปอยู่ VLAN อื่น และเปลี่ยน Native VLAN ไปเป็น VLAN ที่ไม่ได้ใช้ เช่น <span class="badge v99">VLAN 99</span></p>
</div>

<h2>4. ช่วงหมายเลข VLAN ID</h2>
<p>VLAN ID มีได้ตั้งแต่ <strong>1 ถึง 4094</strong> (เพราะใช้ 12 บิต ได้ 0–4095 แต่ 0 และ 4095 สงวนไว้) แบ่งเป็นช่วงดังนี้</p>
<table class="data-table">
  <thead>
    <tr><th>ช่วง VLAN ID</th><th>ชื่อเรียก</th><th>รายละเอียด</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1</strong></td><td>Default VLAN</td><td>มีมาตั้งแต่แรก ลบไม่ได้ เปลี่ยนชื่อไม่ได้</td></tr>
    <tr><td><strong>2 – 1001</strong></td><td>Normal Range</td><td>ใช้งานทั่วไป สร้าง/ลบ/ตั้งชื่อได้ เก็บในไฟล์ <code>vlan.dat</code></td></tr>
    <tr><td><strong>1002 – 1005</strong></td><td>Reserved</td><td>สงวนไว้สำหรับเทคโนโลยีเก่า (FDDI, Token Ring) ลบไม่ได้</td></tr>
    <tr><td><strong>1006 – 4094</strong></td><td>Extended Range</td><td>สำหรับองค์กรใหญ่/ผู้ให้บริการ (ใน Packet Tracer ใช้กับ VTP แบบ transparent)</td></tr>
  </tbody>
</table>

<div class="code-block"><div class="code-title">S1 — CLI (ค่าเริ่มต้นของ Switch ใหม่)</div><pre><code><span class="prompt">Switch#</span><span class="cmd">show vlan brief</span>
<span class="out">
VLAN Name                             Status    Ports
---- -------------------------------- --------- -------------------------------
1    default                          active    Fa0/1, Fa0/2, Fa0/3, Fa0/4
                                                Fa0/5, Fa0/6, Fa0/7, Fa0/8
                                                Fa0/9, Fa0/10, Fa0/11, Fa0/12
                                                Fa0/13, Fa0/14, Fa0/15, Fa0/16
                                                Fa0/17, Fa0/18, Fa0/19, Fa0/20
                                                Fa0/21, Fa0/22, Fa0/23, Fa0/24
                                                Gig0/1, Gig0/2
1002 fddi-default                     active    
1003 token-ring-default               active    
1004 fddinet-default                  active    
1005 trnet-default                    active    </span>
<span class="cmt">! สังเกต: ทุกพอร์ตอยู่ VLAN 1 และมี VLAN 1002-1005 ติดมาด้วยเสมอ</span></code></pre></div>

<h2>5. VLAN ถูกเก็บไว้ที่ไหน?</h2>
<p>จุดนี้นักเรียนมักเข้าใจผิด! ข้อมูลการสร้าง VLAN (หมายเลขและชื่อ) ในช่วง Normal Range <strong>ไม่ได้อยู่ใน running-config</strong> แต่ถูกเก็บในไฟล์ชื่อ <code>vlan.dat</code> ซึ่งอยู่ใน <strong>Flash memory</strong> ของ Switch</p>
<div class="grid-2">
  <div class="card-mini"><h4>📁 vlan.dat (ใน flash:)</h4><p>เก็บรายชื่อ VLAN เช่น VLAN 10 SALES, VLAN 20 IT บันทึกอัตโนมัติทันทีที่สร้าง</p></div>
  <div class="card-mini"><h4>📄 running-config / startup-config</h4><p>เก็บการตั้งค่าอื่น ๆ เช่น hostname และ <strong>การกำหนดพอร์ตเข้า VLAN</strong> (<code>switchport access vlan 10</code>)</p></div>
</div>

<div class="code-block"><div class="code-title">S1 — CLI</div><pre><code><span class="prompt">S1#</span><span class="cmd">show flash:</span>
<span class="out">Directory of flash:/

    1  -rw-     4670455          &lt;no date&gt;  2960-lanbasek9-mz.150-2.SE4.bin
    2  -rw-         736          &lt;no date&gt;  vlan.dat

64016384 bytes total (59344457 bytes free)</span>
<span class="cmt">! ถ้าต้องการล้าง Switch ให้เหมือนใหม่ ต้องลบทั้ง 2 อย่าง</span>
<span class="prompt">S1#</span><span class="cmd">delete flash:vlan.dat</span>
<span class="prompt">S1#</span><span class="cmd">erase startup-config</span>
<span class="prompt">S1#</span><span class="cmd">reload</span></code></pre></div>

<div class="callout warn">
  <div class="callout-title">⚠️ ข้อควรระวัง</div>
  <p>ถ้าสั่งแค่ <code>erase startup-config</code> แล้ว <code>reload</code> VLAN ที่สร้างไว้ <strong>ยังไม่หายไป</strong> เพราะยังอยู่ใน vlan.dat แต่พอร์ตจะกลับไปอยู่ VLAN 1 หมด (เพราะการกำหนดพอร์ตอยู่ใน config)</p>
</div>

<div class="callout tip">
  <div class="callout-title">💡 เทคนิคจำ</div>
  <p>"<strong>VLAN อยู่ในแฟ้ม vlan.dat — พอร์ตอยู่ใน config</strong>" นึกถึงทะเบียนห้องเรียน (vlan.dat) กับใบจัดที่นั่งของนักเรียน (config) เป็นเอกสารคนละชุดกัน</p>
</div>

<div class="summary-box">
  <div class="callout-title">📌 สรุปท้ายบท</div>
  <ul>
    <li>VLAN แบ่ง Switch เป็นหลายเครือข่ายเสมือน — 1 VLAN = 1 Broadcast Domain = (ปกติ) 1 Subnet</li>
    <li>ต่าง VLAN คุยกันตรง ๆ ไม่ได้ ต้องผ่าน Router/Layer 3 Switch</li>
    <li>ประเภท: Default (VLAN 1), Data, Native, Management, Voice</li>
    <li>ช่วง ID: 1 = default, 2–1001 = normal, 1002–1005 = reserved, 1006–4094 = extended</li>
    <li>VLAN (normal range) เก็บใน <code>vlan.dat</code> บน flash ไม่ใช่ใน running-config</li>
  </ul>
</div>
`
  },

  /* ===================================================================
   * บทที่ 3 : Access Port vs Trunk Port / IEEE 802.1Q
   * =================================================================== */
  {
    id: 'l3',
    title: 'Access Port, Trunk Port และ IEEE 802.1Q',
    subtitle: 'พอร์ตสองแบบ และการติดป้าย (Tag) ให้ข้อมูลแต่ละ VLAN',
    icon: '🏷️',
    minutes: 15,
    html: `
<p class="lesson-lead">ถ้า VLAN คือห้องเรียน พอร์ตของ Switch ก็คือ <strong>ประตู</strong> บางประตูเป็นประตูห้องเรียน (เข้าได้ห้องเดียว) บางประตูเป็น <strong>ทางหลวง</strong> เชื่อมระหว่างอาคาร ที่รถจากทุกห้องวิ่งผ่านได้ แต่ต้องติด <strong>สติกเกอร์สี (Tag)</strong> บอกว่ามาจากห้องไหน</p>

<h2>1. พอร์ต 2 แบบบน Switch</h2>
<div class="grid-2">
  <div class="card-mini"><h4>🚪 Access Port</h4><p>เป็นสมาชิก <strong>VLAN เดียว</strong> ใช้ต่อกับอุปกรณ์ปลายทาง เช่น PC, Printer, Server ข้อมูลที่วิ่งผ่าน <strong>ไม่มี Tag</strong> PC ไม่รู้ด้วยซ้ำว่าตัวเองอยู่ VLAN อะไร</p></div>
  <div class="card-mini"><h4>🛣️ Trunk Port</h4><p>ขนข้อมูลได้ <strong>หลาย VLAN</strong> ในสายเดียว ใช้ต่อ Switch ↔ Switch หรือ Switch ↔ Router ข้อมูลแต่ละ Frame จะถูก <strong>ติด Tag 802.1Q</strong> บอกหมายเลข VLAN</p></div>
</div>

<table class="data-table">
  <thead>
    <tr><th>หัวข้อ</th><th>Access Port</th><th>Trunk Port</th></tr>
  </thead>
  <tbody>
    <tr><td>จำนวน VLAN</td><td>1 VLAN</td><td>หลาย VLAN (ค่าเริ่มต้น: ทุก VLAN 1–4094)</td></tr>
    <tr><td>เชื่อมต่อกับ</td><td>PC, Printer, Server, IP Phone</td><td>Switch อื่น, Router (Router-on-a-Stick), Server ที่รองรับ 802.1Q</td></tr>
    <tr><td>Tag</td><td>ไม่มี Tag</td><td>ติด Tag 802.1Q (ยกเว้น Native VLAN)</td></tr>
    <tr><td>คำสั่ง</td><td><code>switchport mode access</code></td><td><code>switchport mode trunk</code></td></tr>
    <tr><td>อุปมา</td><td>ประตูห้องเรียน</td><td>ทางหลวงที่รถทุกคันติดสติกเกอร์สี</td></tr>
  </tbody>
</table>

<h2>2. ทำไมต้องมี Tag?</h2>
<p>สมมติ Switch S1 และ S2 อยู่คนละชั้น ทั้งสองตัวมีเครื่องของ <span class="badge v10">VLAN 10</span> และ <span class="badge v20">VLAN 20</span> ถ้าไม่มี Trunk เราต้องเดินสาย 1 เส้นต่อ 1 VLAN (มี 10 VLAN ก็ 10 เส้น!) แต่ถ้าใช้ Trunk สายเส้นเดียวพอ — ปัญหาคือ Switch ปลายทางจะรู้ได้อย่างไรว่า Frame ไหนเป็นของ VLAN อะไร? คำตอบคือ <strong>ติดป้าย (Tag)</strong> ไว้ที่ Frame นั่นเอง</p>

<figure class="figure">
  <svg viewBox="0 0 760 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="แอนิเมชัน Frame จาก VLAN 10 และ 20 ถูกติด Tag บน Trunk แล้วถอด Tag ที่ Switch ปลายทาง">
    <g stroke-width="3">
      <line x1="95" y1="80" x2="220" y2="150" stroke="#38bdf8"/>
      <line x1="95" y1="220" x2="220" y2="150" stroke="#f472b6"/>
      <line x1="540" y1="150" x2="665" y2="80" stroke="#38bdf8"/>
      <line x1="540" y1="150" x2="665" y2="220" stroke="#f472b6"/>
    </g>
    <line x1="220" y1="150" x2="540" y2="150" stroke="#fbbf24" stroke-width="7" stroke-linecap="round"/>
    <text x="380" y="128" text-anchor="middle" font-size="13" font-weight="bold" fill="#fbbf24" font-family="inherit">Trunk 802.1Q (ติด Tag)</text>
    <text x="380" y="180" text-anchor="middle" font-size="11" fill="#e2e8f0" font-family="inherit">Gi0/1 ↔ Gi0/1</text>
    <text x="120" y="152" text-anchor="middle" font-size="11" fill="#e2e8f0" font-family="inherit">Access</text>
    <text x="640" y="152" text-anchor="middle" font-size="11" fill="#e2e8f0" font-family="inherit">Access</text>
    <rect x="160" y="126" width="120" height="48" rx="10" fill="#1e293b" stroke="#94a3b8" stroke-width="2"/>
    <text x="220" y="155" text-anchor="middle" font-size="14" fill="#e2e8f0" font-family="inherit">S1</text>
    <rect x="480" y="126" width="120" height="48" rx="10" fill="#1e293b" stroke="#94a3b8" stroke-width="2"/>
    <text x="540" y="155" text-anchor="middle" font-size="14" fill="#e2e8f0" font-family="inherit">S2</text>
    <g transform="translate(70,62)"><rect x="-22" y="-16" width="44" height="30" rx="4" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/><rect x="-4" y="14" width="8" height="6" fill="#38bdf8"/><rect x="-14" y="20" width="28" height="4" rx="2" fill="#38bdf8"/><text y="-24" text-anchor="middle" font-size="12" fill="#38bdf8" font-family="inherit">PC-A VLAN 10</text></g>
    <g transform="translate(70,232)"><rect x="-22" y="-16" width="44" height="30" rx="4" fill="#0f172a" stroke="#f472b6" stroke-width="2"/><rect x="-4" y="14" width="8" height="6" fill="#f472b6"/><rect x="-14" y="20" width="28" height="4" rx="2" fill="#f472b6"/><text y="44" text-anchor="middle" font-size="12" fill="#f472b6" font-family="inherit">PC-B VLAN 20</text></g>
    <g transform="translate(690,62)"><rect x="-22" y="-16" width="44" height="30" rx="4" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/><rect x="-4" y="14" width="8" height="6" fill="#38bdf8"/><rect x="-14" y="20" width="28" height="4" rx="2" fill="#38bdf8"/><text y="-24" text-anchor="middle" font-size="12" fill="#38bdf8" font-family="inherit">PC-C VLAN 10</text></g>
    <g transform="translate(690,232)"><rect x="-22" y="-16" width="44" height="30" rx="4" fill="#0f172a" stroke="#f472b6" stroke-width="2"/><rect x="-4" y="14" width="8" height="6" fill="#f472b6"/><rect x="-14" y="20" width="28" height="4" rx="2" fill="#f472b6"/><text y="44" text-anchor="middle" font-size="12" fill="#f472b6" font-family="inherit">PC-D VLAN 20</text></g>
    <g>
      <animateMotion dur="6s" repeatCount="indefinite" path="M95,80 L220,150 L540,150 L665,80" keyPoints="0;0.236;0.764;1;1" keyTimes="0;0.2;0.7;0.9;1" calcMode="linear"/>
      <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.9;0.92;1" dur="6s" repeatCount="indefinite"/>
      <rect x="-20" y="-10" width="40" height="20" rx="4" fill="#38bdf8" stroke="#0f172a" stroke-width="1.5"/>
      <text y="4" text-anchor="middle" font-size="10" font-weight="bold" fill="#0f172a" font-family="inherit">DATA</text>
      <g opacity="0">
        <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.2;0.22;0.68;0.7;1" dur="6s" repeatCount="indefinite"/>
        <rect x="-38" y="-10" width="18" height="20" rx="3" fill="#fbbf24" stroke="#0f172a" stroke-width="1.5"/>
        <text x="-29" y="4" text-anchor="middle" font-size="10" font-weight="bold" fill="#0f172a" font-family="inherit">10</text>
      </g>
    </g>
    <g>
      <animateMotion dur="6s" begin="-3s" repeatCount="indefinite" path="M95,220 L220,150 L540,150 L665,220" keyPoints="0;0.236;0.764;1;1" keyTimes="0;0.2;0.7;0.9;1" calcMode="linear"/>
      <animate attributeName="opacity" begin="-3s" values="1;1;0;0" keyTimes="0;0.9;0.92;1" dur="6s" repeatCount="indefinite"/>
      <rect x="-20" y="-10" width="40" height="20" rx="4" fill="#f472b6" stroke="#0f172a" stroke-width="1.5"/>
      <text y="4" text-anchor="middle" font-size="10" font-weight="bold" fill="#0f172a" font-family="inherit">DATA</text>
      <g opacity="0">
        <animate attributeName="opacity" begin="-3s" values="0;0;1;1;0;0" keyTimes="0;0.2;0.22;0.68;0.7;1" dur="6s" repeatCount="indefinite"/>
        <rect x="-38" y="-10" width="18" height="20" rx="3" fill="#fbbf24" stroke="#0f172a" stroke-width="1.5"/>
        <text x="-29" y="4" text-anchor="middle" font-size="10" font-weight="bold" fill="#0f172a" font-family="inherit">20</text>
      </g>
    </g>
  </svg>
  <figcaption>Frame จาก PC (ไม่มี Tag) เข้า S1 → S1 <strong>ติด Tag</strong> สีเหลืองระบุ VLAN 10/20 ก่อนส่งบน Trunk → S2 อ่าน Tag แล้ว <strong>ถอด Tag ออก</strong> ก่อนส่งให้ PC ใน VLAN เดียวกัน</figcaption>
</figure>

<div class="callout info">
  <div class="callout-title">💡 อุปมา: ทางหลวงกับสติกเกอร์สี</div>
  <p>Trunk เหมือนทางด่วนระหว่างตึก A กับตึก B รถจากห้องฟ้า (VLAN 10) และห้องชมพู (VLAN 20) วิ่งบนถนนเดียวกัน ก่อนขึ้นทางด่วน ยามจะแปะสติกเกอร์ "10" หรือ "20" ไว้หน้ารถ พอถึงตึก B ยามอีกคนดูสติกเกอร์แล้วพาไปห้องที่ถูกต้อง พร้อมลอกสติกเกอร์ออก เพราะในห้องเรียนไม่จำเป็นต้องใช้แล้ว</p>
</div>

<h2>3. มาตรฐาน IEEE 802.1Q</h2>
<p><strong>IEEE 802.1Q</strong> (อ่านว่า "ดอท-วัน-คิว" มักเขียนย่อว่า <code>dot1Q</code>) คือมาตรฐานกลางที่ทุกยี่ห้อใช้ในการติด Tag ให้ Frame บน Trunk โดยจะ <strong>แทรก Tag ขนาด 4 ไบต์</strong> เข้าไประหว่าง Source MAC กับ Type/Length ของ Ethernet Frame</p>

<figure class="figure">
  <svg viewBox="0 0 720 230" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="โครงสร้าง Ethernet Frame ที่มี 802.1Q Tag">
    <g stroke="#94a3b8" stroke-width="1.5" font-family="inherit">
      <rect x="25" y="30" width="110" height="50" fill="#1e293b"/>
      <rect x="135" y="30" width="110" height="50" fill="#1e293b"/>
      <rect x="245" y="30" width="120" height="50" fill="#fbbf24" fill-opacity="0.25" stroke="#fbbf24" stroke-width="2.5"/>
      <rect x="365" y="30" width="80" height="50" fill="#1e293b"/>
      <rect x="445" y="30" width="180" height="50" fill="#1e293b"/>
      <rect x="625" y="30" width="70" height="50" fill="#1e293b"/>
    </g>
    <g font-size="12" fill="#e2e8f0" text-anchor="middle" font-family="inherit">
      <text x="80" y="60">Dest MAC</text>
      <text x="190" y="60">Source MAC</text>
      <text x="305" y="60" font-weight="bold" fill="#fbbf24">802.1Q Tag</text>
      <text x="405" y="60">Type</text>
      <text x="535" y="60">Data</text>
      <text x="660" y="60">FCS</text>
    </g>
    <g font-size="11" fill="#94a3b8" text-anchor="middle" font-family="inherit">
      <text x="80" y="20">6 ไบต์</text>
      <text x="190" y="20">6 ไบต์</text>
      <text x="305" y="20" fill="#fbbf24">4 ไบต์</text>
      <text x="405" y="20">2 ไบต์</text>
      <text x="535" y="20">46–1500 ไบต์</text>
      <text x="660" y="20">4 ไบต์</text>
    </g>
    <line x1="245" y1="80" x2="140" y2="140" stroke="#fbbf24" stroke-width="1.5" stroke-dasharray="5 4"/>
    <line x1="365" y1="80" x2="600" y2="140" stroke="#fbbf24" stroke-width="1.5" stroke-dasharray="5 4"/>
    <g stroke="#fbbf24" stroke-width="1.5">
      <rect x="140" y="140" width="200" height="46" fill="#1e293b"/>
      <rect x="340" y="140" width="70" height="46" fill="#1e293b"/>
      <rect x="410" y="140" width="50" height="46" fill="#1e293b"/>
      <rect x="460" y="140" width="140" height="46" fill="#38bdf8" fill-opacity="0.2" stroke="#38bdf8" stroke-width="2.5"/>
    </g>
    <g font-size="12" fill="#e2e8f0" text-anchor="middle" font-family="inherit">
      <text x="240" y="168">TPID = 0x8100</text>
      <text x="375" y="168">PCP</text>
      <text x="435" y="168">DEI</text>
      <text x="530" y="168" font-weight="bold" fill="#38bdf8">VLAN ID</text>
    </g>
    <g font-size="11" fill="#94a3b8" text-anchor="middle" font-family="inherit">
      <text x="240" y="205">16 บิต (บอกว่ามี Tag)</text>
      <text x="375" y="205">3 บิต</text>
      <text x="435" y="205">1 บิต</text>
      <text x="530" y="205" fill="#38bdf8">12 บิต (0–4095)</text>
    </g>
  </svg>
  <figcaption>802.1Q แทรก Tag 4 ไบต์ไว้หลัง Source MAC — ข้างในมี TPID (0x8100), PCP (ลำดับความสำคัญ), DEI และ <strong>VLAN ID 12 บิต</strong></figcaption>
</figure>

<table class="data-table">
  <thead>
    <tr><th>ฟิลด์</th><th>ขนาด</th><th>หน้าที่</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>TPID</strong> (Tag Protocol Identifier)</td><td>16 บิต</td><td>มีค่า <code>0x8100</code> เสมอ บอก Switch ว่า "Frame นี้มี Tag 802.1Q นะ"</td></tr>
    <tr><td><strong>PCP</strong> (Priority Code Point)</td><td>3 บิต</td><td>ระดับความสำคัญ 0–7 (ใช้ทำ QoS เช่น ให้เสียง VoIP ไปก่อน)</td></tr>
    <tr><td><strong>DEI</strong> (Drop Eligible Indicator)</td><td>1 บิต</td><td>บอกว่า Frame นี้ทิ้งได้ถ้าเครือข่ายแออัด</td></tr>
    <tr><td><strong>VID</strong> (VLAN Identifier)</td><td>12 บิต</td><td>หมายเลข VLAN 0–4095 (ใช้งานจริง 1–4094) — นี่คือ "สติกเกอร์สี" ของเรา</td></tr>
  </tbody>
</table>

<div class="callout tip">
  <div class="callout-title">💡 คิดเลขเล่น ๆ</div>
  <p>VLAN ID มี 12 บิต → 2<sup>12</sup> = <strong>4096</strong> ค่า (0–4095) ตัด 0 กับ 4095 ที่สงวนไว้ เหลือใช้ได้ <strong>1–4094</strong> ตรงกับช่วง VLAN ที่เรียนในบทที่ 2 พอดี!</p>
</div>

<h2>4. Native VLAN — VLAN ที่ไม่ติด Tag</h2>
<p>บน Trunk จะมี VLAN พิเศษอยู่ 1 VLAN ที่ส่ง <strong>แบบไม่ติด Tag (untagged)</strong> เรียกว่า <span class="badge v99">Native VLAN</span> ค่าเริ่มต้นของ Cisco คือ <strong>VLAN 1</strong></p>
<ul>
  <li>ถ้า Switch รับ Frame ที่ <strong>ไม่มี Tag</strong> เข้ามาทางพอร์ต Trunk จะถือว่าเป็นของ Native VLAN</li>
  <li>มีไว้เพื่อรองรับอุปกรณ์เก่าที่ไม่เข้าใจ 802.1Q</li>
  <li>Native VLAN <strong>ต้องตรงกันทั้งสองฝั่ง</strong> ของ Trunk ไม่อย่างนั้นจะเกิด <strong>Native VLAN Mismatch</strong> ข้อมูลรั่วข้าม VLAN ได้</li>
  <li>แนวปฏิบัติที่ดี: เปลี่ยน Native VLAN เป็น VLAN ที่ไม่มีเครื่องใช้งาน เช่น <code>switchport trunk native vlan 99</code></li>
</ul>

<div class="callout warn">
  <div class="callout-title">⚠️ อย่าสับสน!</div>
  <p>PC ปกติ <strong>ไม่รู้จัก Tag</strong> ดังนั้นพอร์ตที่ต่อกับ PC ต้องเป็น <strong>Access</strong> เสมอ ถ้าเผลอตั้งเป็น Trunk PC จะคุยได้แค่ใน Native VLAN เท่านั้น</p>
</div>

<h2>5. DTP — การเจรจาสร้าง Trunk อัตโนมัติ</h2>
<p>Switch Cisco มีโปรโตคอล <strong>DTP (Dynamic Trunking Protocol)</strong> ที่คุยกันเองว่าจะเป็น Trunk หรือไม่ บน 2960 ค่าเริ่มต้นของพอร์ตคือ <code>dynamic auto</code> (รอให้อีกฝั่งชวนก่อน)</p>
<table class="data-table">
  <thead>
    <tr><th>ฝั่ง A \\ ฝั่ง B</th><th>dynamic auto</th><th>dynamic desirable</th><th>trunk</th><th>access</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>dynamic auto</strong></td><td>Access</td><td>Trunk</td><td>Trunk</td><td>Access</td></tr>
    <tr><td><strong>dynamic desirable</strong></td><td>Trunk</td><td>Trunk</td><td>Trunk</td><td>Access</td></tr>
    <tr><td><strong>trunk</strong></td><td>Trunk</td><td>Trunk</td><td>Trunk</td><td>ใช้งานไม่ได้</td></tr>
    <tr><td><strong>access</strong></td><td>Access</td><td>Access</td><td>ใช้งานไม่ได้</td><td>Access</td></tr>
  </tbody>
</table>
<p>สังเกตว่า <strong>auto + auto = Access</strong> (ต่างคนต่างรอ ไม่มีใครชวน) ดังนั้นในการทำแลบเราจะ <strong>ตั้งค่าเองให้ชัดเจน</strong> ด้วย <code>switchport mode access</code> หรือ <code>switchport mode trunk</code> ดีที่สุด</p>

<div class="summary-box">
  <div class="callout-title">📌 สรุปท้ายบท</div>
  <ul>
    <li><strong>Access Port</strong> = 1 VLAN, ต่อ PC, ไม่มี Tag</li>
    <li><strong>Trunk Port</strong> = หลาย VLAN, ต่อ Switch/Router, ติด Tag 802.1Q</li>
    <li>802.1Q แทรก Tag <strong>4 ไบต์</strong> มี TPID <code>0x8100</code> และ <strong>VLAN ID 12 บิต</strong></li>
    <li><strong>Native VLAN</strong> วิ่งบน Trunk แบบไม่ติด Tag (ค่าเริ่มต้น VLAN 1) ต้องตรงกันทั้งสองฝั่ง</li>
    <li>ตั้งโหมดพอร์ตเองให้ชัดเจน อย่าพึ่ง DTP (auto + auto = Access)</li>
  </ul>
</div>
`
  },

  /* ===================================================================
   * บทที่ 4 : ตั้งค่า VLAN บน Switch 2960
   * =================================================================== */
  {
    id: 'l4',
    title: 'ตั้งค่า VLAN บน Switch 2960 ทีละขั้น',
    subtitle: 'โหมดของ IOS, การสร้าง VLAN และการกำหนดพอร์ต',
    icon: '⌨️',
    minutes: 20,
    html: `
<p class="lesson-lead">ได้เวลาลงมือพิมพ์คำสั่งจริงแล้ว! Switch ของ Cisco ใช้ระบบปฏิบัติการชื่อ <strong>IOS (Internetwork Operating System)</strong> ที่สั่งงานผ่าน <strong>CLI (Command Line Interface)</strong> บทนี้เราจะตั้งค่า Switch <strong>2960</strong> ให้มี <span class="badge v10">VLAN 10 SALES</span> และ <span class="badge v20">VLAN 20 IT</span></p>

<h2>1. รู้จักโหมดต่าง ๆ ของ IOS</h2>
<p>IOS แบ่งเป็น "ชั้น" เหมือนตึกที่ต้องขึ้นทีละชั้น แต่ละชั้นทำงานได้ไม่เหมือนกัน ดูได้จาก <strong>Prompt</strong> (ข้อความหน้าเคอร์เซอร์)</p>
<table class="data-table">
  <thead>
    <tr><th>โหมด</th><th>Prompt</th><th>เข้าด้วยคำสั่ง</th><th>ทำอะไรได้</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>User EXEC</strong></td><td><code>S1&gt;</code></td><td>(เริ่มต้น)</td><td>ดูข้อมูลพื้นฐานได้นิดหน่อย เช่น <code>ping</code></td></tr>
    <tr><td><strong>Privileged EXEC</strong></td><td><code>S1#</code></td><td><code>enable</code></td><td>ใช้คำสั่ง <code>show</code> ทั้งหมด, บันทึก config, <code>reload</code></td></tr>
    <tr><td><strong>Global Configuration</strong></td><td><code>S1(config)#</code></td><td><code>configure terminal</code></td><td>ตั้งค่าทั้งเครื่อง เช่น hostname, สร้าง VLAN</td></tr>
    <tr><td><strong>VLAN Configuration</strong></td><td><code>S1(config-vlan)#</code></td><td><code>vlan 10</code></td><td>ตั้งชื่อ VLAN (<code>name</code>)</td></tr>
    <tr><td><strong>Interface Configuration</strong></td><td><code>S1(config-if)#</code></td><td><code>interface fa0/1</code></td><td>ตั้งค่าพอร์ตทีละพอร์ต</td></tr>
    <tr><td><strong>Interface Range</strong></td><td><code>S1(config-if-range)#</code></td><td><code>interface range fa0/1 - 12</code></td><td>ตั้งค่าหลายพอร์ตพร้อมกัน</td></tr>
  </tbody>
</table>
<div class="grid-3">
  <div class="card-mini"><h4>⬇️ exit</h4><p>ถอยกลับ 1 ชั้น เช่นจาก <code>(config-if)#</code> กลับไป <code>(config)#</code></p></div>
  <div class="card-mini"><h4>⏏️ end หรือ <span class="kbd">Ctrl</span>+<span class="kbd">Z</span></h4><p>กลับไป Privileged EXEC (<code>#</code>) ทันทีจากโหมด config ใดก็ได้</p></div>
  <div class="card-mini"><h4>🔁 disable</h4><p>จาก <code>#</code> กลับไป User EXEC (<code>&gt;</code>)</p></div>
</div>

<h2>2. ขั้นตอนการตั้งค่า</h2>
<ol class="steps">
  <li><strong>เข้าโหมดผู้ดูแล</strong> พิมพ์ <code>enable</code> แล้ว <code>configure terminal</code></li>
  <li><strong>ตั้งชื่อ Switch</strong> ด้วย <code>hostname S1</code> (จะได้รู้ว่ากำลังสั่งตัวไหน)</li>
  <li><strong>สร้าง VLAN และตั้งชื่อ</strong> ด้วย <code>vlan 10</code> → <code>name SALES</code></li>
  <li><strong>กำหนดพอร์ตเข้า VLAN</strong> ด้วย <code>switchport mode access</code> และ <code>switchport access vlan 10</code></li>
  <li><strong>ตรวจสอบ</strong> ด้วย <code>show vlan brief</code></li>
  <li><strong>บันทึก</strong> ด้วย <code>copy running-config startup-config</code></li>
</ol>

<h3>ขั้นที่ 1–2: เข้าโหมดและตั้งชื่อ</h3>
<div class="code-block"><div class="code-title">S1 — CLI</div><pre><code><span class="prompt">Switch&gt;</span><span class="cmd">enable</span>
<span class="prompt">Switch#</span><span class="cmd">configure terminal</span>
<span class="out">Enter configuration commands, one per line.  End with CNTL/Z.</span>
<span class="prompt">Switch(config)#</span><span class="cmd">hostname S1</span>
<span class="prompt">S1(config)#</span>
<span class="cmt">! สังเกต: Prompt เปลี่ยนจาก Switch เป็น S1 ทันที</span></code></pre></div>

<h3>ขั้นที่ 3: สร้าง VLAN และตั้งชื่อ</h3>
<div class="code-block"><div class="code-title">S1 — CLI</div><pre><code><span class="prompt">S1(config)#</span><span class="cmd">vlan 10</span>
<span class="prompt">S1(config-vlan)#</span><span class="cmd">name SALES</span>
<span class="prompt">S1(config-vlan)#</span><span class="cmd">vlan 20</span>
<span class="prompt">S1(config-vlan)#</span><span class="cmd">name IT</span>
<span class="prompt">S1(config-vlan)#</span><span class="cmd">exit</span>
<span class="prompt">S1(config)#</span>
<span class="cmt">! พิมพ์ vlan 20 ต่อได้เลยโดยไม่ต้อง exit ก่อน</span>
<span class="cmt">! ถ้าไม่ตั้งชื่อ IOS จะตั้งให้อัตโนมัติ เช่น VLAN0010</span></code></pre></div>

<div class="callout info">
  <div class="callout-title">💡 ชื่อ VLAN</div>
  <p>ชื่อ VLAN ห้ามมีช่องว่าง (ถ้าต้องการให้ใช้ขีดล่าง เช่น <code>name SALES_TEAM</code>) และนิยมพิมพ์เป็นตัวพิมพ์ใหญ่ให้อ่านง่าย ชื่อเป็นแค่ป้ายบอกมนุษย์ Switch ใช้ <strong>หมายเลข</strong> VLAN ในการทำงานจริง</p>
</div>

<h3>ขั้นที่ 4: กำหนดพอร์ตเข้า VLAN (ทีละพอร์ต)</h3>
<div class="code-block"><div class="code-title">S1 — CLI</div><pre><code><span class="prompt">S1(config)#</span><span class="cmd">interface fa0/1</span>
<span class="prompt">S1(config-if)#</span><span class="cmd">switchport mode access</span>
<span class="prompt">S1(config-if)#</span><span class="cmd">switchport access vlan 10</span>
<span class="prompt">S1(config-if)#</span><span class="cmd">exit</span>
<span class="prompt">S1(config)#</span></code></pre></div>
<ul>
  <li><code>switchport mode access</code> — บังคับให้พอร์ตนี้เป็น Access ถาวร (ไม่ต้องเจรจา DTP)</li>
  <li><code>switchport access vlan 10</code> — ย้ายพอร์ตนี้ไปอยู่ VLAN 10</li>
</ul>

<div class="callout warn">
  <div class="callout-title">⚠️ ถ้ายังไม่ได้สร้าง VLAN ก่อน</div>
  <p>ถ้าสั่ง <code>switchport access vlan 30</code> โดยที่ยังไม่มี VLAN 30 Switch จะ <strong>สร้างให้อัตโนมัติ</strong> พร้อมแจ้งข้อความ <code>% Access VLAN does not exist. Creating vlan 30</code> แต่ VLAN จะไม่มีชื่อ (ได้ชื่อ VLAN0030) จึงควรสร้างและตั้งชื่อก่อนเสมอ</p>
</div>

<h3>กำหนดหลายพอร์ตพร้อมกันด้วย interface range</h3>
<p>ถ้ามี 12 พอร์ตต้องเข้า VLAN 10 พิมพ์ทีละพอร์ตคงเมื่อยมือแย่ ใช้ <code>interface range</code> ดีกว่า</p>
<div class="code-block"><div class="code-title">S1 — CLI</div><pre><code><span class="prompt">S1(config)#</span><span class="cmd">interface range fa0/1 - 12</span>
<span class="prompt">S1(config-if-range)#</span><span class="cmd">switchport mode access</span>
<span class="prompt">S1(config-if-range)#</span><span class="cmd">switchport access vlan 10</span>
<span class="prompt">S1(config-if-range)#</span><span class="cmd">exit</span>
<span class="prompt">S1(config)#</span><span class="cmd">interface range fa0/13 - 24</span>
<span class="prompt">S1(config-if-range)#</span><span class="cmd">switchport mode access</span>
<span class="prompt">S1(config-if-range)#</span><span class="cmd">switchport access vlan 20</span>
<span class="prompt">S1(config-if-range)#</span><span class="cmd">end</span>
<span class="prompt">S1#</span>
<span class="out">%SYS-5-CONFIG_I: Configured from console by console</span>
<span class="cmt">! ช่วงพอร์ตเขียนแบบ fa0/1 - 12 (มีช่องว่างรอบขีด)</span>
<span class="cmt">! หรือหลายช่วงคั่นด้วยจุลภาค เช่น fa0/1 - 5 , fa0/7</span></code></pre></div>

<h3>ขั้นที่ 5: ตรวจสอบด้วย show vlan brief</h3>
<div class="code-block"><div class="code-title">S1 — CLI</div><pre><code><span class="prompt">S1#</span><span class="cmd">show vlan brief</span>
<span class="out">
VLAN Name                             Status    Ports
---- -------------------------------- --------- -------------------------------
1    default                          active    Gig0/1, Gig0/2
10   SALES                            active    Fa0/1, Fa0/2, Fa0/3, Fa0/4
                                                Fa0/5, Fa0/6, Fa0/7, Fa0/8
                                                Fa0/9, Fa0/10, Fa0/11, Fa0/12
20   IT                               active    Fa0/13, Fa0/14, Fa0/15, Fa0/16
                                                Fa0/17, Fa0/18, Fa0/19, Fa0/20
                                                Fa0/21, Fa0/22, Fa0/23, Fa0/24
1002 fddi-default                     active    
1003 token-ring-default               active    
1004 fddinet-default                  active    
1005 trnet-default                    active    </span></code></pre></div>
<table class="data-table">
  <thead>
    <tr><th>คอลัมน์</th><th>ความหมาย</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>VLAN</strong></td><td>หมายเลข VLAN</td></tr>
    <tr><td><strong>Name</strong></td><td>ชื่อที่ตั้งด้วยคำสั่ง <code>name</code></td></tr>
    <tr><td><strong>Status</strong></td><td><code>active</code> = ใช้งานได้ (ถ้า <code>act/lshut</code> แปลว่าถูกปิด)</td></tr>
    <tr><td><strong>Ports</strong></td><td>พอร์ต <strong>Access</strong> ที่อยู่ใน VLAN นั้น (พอร์ต Trunk จะไม่แสดงในตารางนี้)</td></tr>
  </tbody>
</table>

<div class="callout tip">
  <div class="callout-title">💡 ใช้คำสั่ง show ในโหมด config</div>
  <p>คำสั่ง <code>show</code> ใช้ได้ในโหมด <code>#</code> เท่านั้น ถ้าอยู่ในโหมด <code>(config)#</code> ให้เติม <code>do</code> ข้างหน้า เช่น <code>do show vlan brief</code> ไม่ต้องออกจากโหมด config</p>
</div>

<h3>ขั้นที่ 6: บันทึกการตั้งค่า</h3>
<div class="code-block"><div class="code-title">S1 — CLI</div><pre><code><span class="prompt">S1#</span><span class="cmd">copy running-config startup-config</span>
<span class="out">Destination filename [startup-config]? </span>
<span class="out">Building configuration...
[OK]</span>
<span class="prompt">S1#</span>
<span class="cmt">! กด Enter เพื่อยืนยันชื่อไฟล์ หรือใช้คำสั่งย่อ copy run start / write</span></code></pre></div>
<div class="grid-2">
  <div class="card-mini"><h4>🧠 running-config</h4><p>การตั้งค่าที่กำลังใช้งานอยู่ใน RAM <strong>ปิดเครื่องแล้วหาย</strong></p></div>
  <div class="card-mini"><h4>💾 startup-config</h4><p>การตั้งค่าที่บันทึกใน NVRAM โหลดขึ้นมาใช้ทุกครั้งที่เปิดเครื่อง</p></div>
</div>

<h2>3. ทริคพิมพ์คำสั่งให้เร็วแบบมือโปร</h2>
<h3>คำสั่งย่อ (Abbreviation)</h3>
<p>IOS ยอมให้พิมพ์คำสั่งสั้น ๆ ได้ <strong>ถ้าตัวอักษรที่พิมพ์ไม่ซ้ำกับคำสั่งอื่น</strong></p>
<table class="data-table">
  <thead>
    <tr><th>คำสั่งเต็ม</th><th>คำสั่งย่อที่นิยม</th></tr>
  </thead>
  <tbody>
    <tr><td><code>enable</code></td><td><code>en</code></td></tr>
    <tr><td><code>configure terminal</code></td><td><code>conf t</code></td></tr>
    <tr><td><code>interface fastEthernet 0/1</code></td><td><code>int f0/1</code> หรือ <code>int fa0/1</code></td></tr>
    <tr><td><code>interface gigabitEthernet 0/1</code></td><td><code>int g0/1</code> หรือ <code>int gi0/1</code></td></tr>
    <tr><td><code>switchport mode access</code></td><td><code>sw mo acc</code></td></tr>
    <tr><td><code>show vlan brief</code></td><td><code>sh vl br</code></td></tr>
    <tr><td><code>show running-config</code></td><td><code>sh run</code></td></tr>
    <tr><td><code>copy running-config startup-config</code></td><td><code>copy run start</code> หรือ <code>wr</code></td></tr>
  </tbody>
</table>

<h3>เครื่องหมาย ? (ขอความช่วยเหลือ)</h3>
<p>ลืมคำสั่ง? พิมพ์ <code>?</code> IOS จะบอกว่าพิมพ์อะไรต่อได้บ้าง</p>
<div class="code-block"><div class="code-title">S1 — CLI</div><pre><code><span class="prompt">S1(config-if)#</span><span class="cmd">switchport mode ?</span>
<span class="out">  access   Set trunking mode to ACCESS unconditionally
  dynamic  Set trunking mode to dynamically negotiate access or trunk mode
  trunk    Set trunking mode to TRUNK unconditionally</span>
<span class="prompt">S1(config-if)#</span><span class="cmd">sh?</span>
<span class="out">show  shutdown</span>
<span class="cmt">! ? ติดกับคำ = คำสั่งที่ขึ้นต้นด้วย sh / เว้นวรรคแล้ว ? = คำถัดไปมีอะไรบ้าง</span></code></pre></div>

<h3>ปุ่ม Tab และปุ่มลัดอื่น ๆ</h3>
<ul>
  <li><span class="kbd">Tab</span> เติมคำสั่งให้ครบ เช่น พิมพ์ <code>conf</code> แล้วกด <span class="kbd">Tab</span> จะกลายเป็น <code>configure</code></li>
  <li><span class="kbd">↑</span> / <span class="kbd">↓</span> เรียกคำสั่งที่เคยพิมพ์กลับมา</li>
  <li><span class="kbd">Ctrl</span>+<span class="kbd">Z</span> กลับไป <code>#</code> ทันที</li>
  <li><span class="kbd">Ctrl</span>+<span class="kbd">Shift</span>+<span class="kbd">6</span> หยุดคำสั่งที่ค้าง (เช่น ping หรือการค้นหาชื่อโดเมน)</li>
</ul>

<h3>อ่านข้อความแจ้งเตือนให้เป็น</h3>
<div class="code-block"><div class="code-title">S1 — CLI (ตัวอย่างข้อผิดพลาด)</div><pre><code><span class="prompt">S1&gt;</span><span class="cmd">configure terminal</span>
<span class="out">   ^
% Invalid input detected at '^' marker.</span>
<span class="cmt">! ลืม enable ก่อน — คำสั่งนี้ใช้ใน User EXEC ไม่ได้</span>

<span class="prompt">S1(config-if)#</span><span class="cmd">swtchport mode access</span>
<span class="out">              ^
% Invalid input detected at '^' marker.</span>
<span class="cmt">! พิมพ์ผิด เครื่องหมาย ^ ชี้ตำแหน่งที่ผิด</span>

<span class="prompt">S1#</span><span class="cmd">s</span>
<span class="out">% Ambiguous command: "s"</span>
<span class="cmt">! ย่อสั้นเกินไป มีหลายคำสั่งขึ้นต้นด้วย s</span>

<span class="prompt">S1(config)#</span><span class="cmd">interface</span>
<span class="out">% Incomplete command.</span>
<span class="cmt">! คำสั่งยังไม่ครบ ต้องระบุชื่อพอร์ตด้วย</span></code></pre></div>

<div class="summary-box">
  <div class="callout-title">📌 สรุปท้ายบท</div>
  <ul>
    <li>โหมด IOS: <code>&gt;</code> User EXEC → <code>#</code> Privileged → <code>(config)#</code> → <code>(config-vlan)#</code> / <code>(config-if)#</code></li>
    <li>สร้าง VLAN: <code>vlan 10</code> → <code>name SALES</code></li>
    <li>กำหนดพอร์ต: <code>interface fa0/1</code> → <code>switchport mode access</code> → <code>switchport access vlan 10</code></li>
    <li>หลายพอร์ตใช้ <code>interface range fa0/1 - 12</code></li>
    <li>ตรวจสอบด้วย <code>show vlan brief</code> และบันทึกด้วย <code>copy running-config startup-config</code></li>
    <li>ใช้คำสั่งย่อ, <code>?</code> และ <span class="kbd">Tab</span> ช่วยให้พิมพ์เร็วและแม่นขึ้น</li>
  </ul>
</div>
`
  },

  /* ===================================================================
   * บทที่ 5 : Trunk ระหว่าง Switch
   * =================================================================== */
  {
    id: 'l5',
    title: 'Trunk ระหว่าง Switch',
    subtitle: 'เชื่อม VLAN ข้าม Switch ด้วยสายเส้นเดียว',
    icon: '🛣️',
    minutes: 15,
    html: `
<p class="lesson-lead">เมื่อโรงเรียนมีหลายอาคาร แต่ละอาคารมี Switch ของตัวเอง แต่นักเรียนห้อง SALES อยู่ทั้งสองอาคาร เราต้องการให้ <span class="badge v10">VLAN 10</span> ในอาคาร A คุยกับ <span class="badge v10">VLAN 10</span> ในอาคาร B ได้ — วิธีคือสร้าง <span class="badge trunk">Trunk</span> ระหว่าง Switch นั่นเอง</p>

<h2>1. Topology ที่จะทำในบทนี้</h2>
<figure class="figure">
  <svg viewBox="0 0 720 310" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="S1 และ S2 เชื่อมกันด้วย Trunk แต่ละตัวมี PC ใน VLAN 10 และ 20">
    <g stroke-width="3">
      <line x1="200" y1="140" x2="90" y2="236" stroke="#38bdf8"/>
      <line x1="200" y1="140" x2="290" y2="236" stroke="#f472b6"/>
      <line x1="520" y1="140" x2="430" y2="236" stroke="#38bdf8"/>
      <line x1="520" y1="140" x2="630" y2="236" stroke="#f472b6"/>
    </g>
    <line x1="200" y1="140" x2="520" y2="140" stroke="#fbbf24" stroke-width="8" stroke-linecap="round"/>
    <text x="360" y="100" text-anchor="middle" font-size="14" font-weight="bold" fill="#fbbf24" font-family="inherit">Trunk 802.1Q</text>
    <text x="360" y="120" text-anchor="middle" font-size="11" fill="#e2e8f0" font-family="inherit">Native VLAN 99 • Allowed 10,20,99</text>
    <text x="290" y="132" text-anchor="middle" font-size="11" fill="#94a3b8" font-family="inherit">Gi0/1</text>
    <text x="430" y="132" text-anchor="middle" font-size="11" fill="#94a3b8" font-family="inherit">Gi0/1</text>
    <rect x="130" y="116" width="140" height="48" rx="10" fill="#1e293b" stroke="#94a3b8" stroke-width="2"/>
    <text x="200" y="145" text-anchor="middle" font-size="14" fill="#e2e8f0" font-family="inherit">S1 (2960)</text>
    <rect x="450" y="116" width="140" height="48" rx="10" fill="#1e293b" stroke="#94a3b8" stroke-width="2"/>
    <text x="520" y="145" text-anchor="middle" font-size="14" fill="#e2e8f0" font-family="inherit">S2 (2960)</text>
    <text x="125" y="200" text-anchor="middle" font-size="10" fill="#94a3b8" font-family="inherit">Fa0/1</text>
    <text x="268" y="200" text-anchor="middle" font-size="10" fill="#94a3b8" font-family="inherit">Fa0/13</text>
    <text x="452" y="200" text-anchor="middle" font-size="10" fill="#94a3b8" font-family="inherit">Fa0/1</text>
    <text x="598" y="200" text-anchor="middle" font-size="10" fill="#94a3b8" font-family="inherit">Fa0/13</text>
    <g transform="translate(90,252)"><rect x="-22" y="-16" width="44" height="30" rx="4" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/><rect x="-4" y="14" width="8" height="6" fill="#38bdf8"/><rect x="-14" y="20" width="28" height="4" rx="2" fill="#38bdf8"/><text y="44" text-anchor="middle" font-size="11" fill="#e2e8f0" font-family="inherit">PC1 • 192.168.10.11</text></g>
    <g transform="translate(290,252)"><rect x="-22" y="-16" width="44" height="30" rx="4" fill="#0f172a" stroke="#f472b6" stroke-width="2"/><rect x="-4" y="14" width="8" height="6" fill="#f472b6"/><rect x="-14" y="20" width="28" height="4" rx="2" fill="#f472b6"/><text y="44" text-anchor="middle" font-size="11" fill="#e2e8f0" font-family="inherit">PC2 • 192.168.20.11</text></g>
    <g transform="translate(430,252)"><rect x="-22" y="-16" width="44" height="30" rx="4" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/><rect x="-4" y="14" width="8" height="6" fill="#38bdf8"/><rect x="-14" y="20" width="28" height="4" rx="2" fill="#38bdf8"/><text y="44" text-anchor="middle" font-size="11" fill="#e2e8f0" font-family="inherit">PC3 • 192.168.10.12</text></g>
    <g transform="translate(630,252)"><rect x="-22" y="-16" width="44" height="30" rx="4" fill="#0f172a" stroke="#f472b6" stroke-width="2"/><rect x="-4" y="14" width="8" height="6" fill="#f472b6"/><rect x="-14" y="20" width="28" height="4" rx="2" fill="#f472b6"/><text y="44" text-anchor="middle" font-size="11" fill="#e2e8f0" font-family="inherit">PC4 • 192.168.20.12</text></g>
    <circle r="6" fill="#38bdf8"><animateMotion dur="3s" repeatCount="indefinite" path="M90,236 L200,140 L520,140 L430,236" calcMode="paced"/></circle>
    <text x="360" y="30" text-anchor="middle" font-size="13" fill="#e2e8f0" font-family="inherit">PC1 (VLAN 10, S1) ↔ PC3 (VLAN 10, S2) คุยกันผ่าน Trunk</text>
  </svg>
  <figcaption>S1 และ S2 เชื่อมกันที่พอร์ต <strong>GigabitEthernet0/1</strong> ทั้งสองฝั่ง ตั้งเป็น Trunk ส่ง <span class="badge v10">VLAN 10</span> <span class="badge v20">VLAN 20</span> และ <span class="badge v99">Native 99</span></figcaption>
</figure>

<h2>2. เตรียมความพร้อม: VLAN ต้องมีครบทั้งสอง Switch</h2>
<div class="callout warn">
  <div class="callout-title">⚠️ กฎเหล็ก</div>
  <p>VLAN ต้อง <strong>ถูกสร้างบน Switch ทุกตัว</strong> ที่ข้อมูลของ VLAN นั้นวิ่งผ่าน ถ้า S2 ไม่มี VLAN 10 ต่อให้ Trunk ทำงานถูกต้อง Frame ของ VLAN 10 ก็จะถูก S2 ทิ้ง เพราะไม่รู้จัก "ห้อง" นี้</p>
</div>
<div class="code-block"><div class="code-title">S1 และ S2 — CLI (ทำเหมือนกันทั้งสองตัว)</div><pre><code><span class="prompt">S1(config)#</span><span class="cmd">vlan 10</span>
<span class="prompt">S1(config-vlan)#</span><span class="cmd">name SALES</span>
<span class="prompt">S1(config-vlan)#</span><span class="cmd">vlan 20</span>
<span class="prompt">S1(config-vlan)#</span><span class="cmd">name IT</span>
<span class="prompt">S1(config-vlan)#</span><span class="cmd">vlan 99</span>
<span class="prompt">S1(config-vlan)#</span><span class="cmd">name NATIVE</span>
<span class="prompt">S1(config-vlan)#</span><span class="cmd">exit</span>
<span class="cmt">! อย่าลืมไปทำซ้ำบน S2 ด้วย!</span></code></pre></div>

<h2>3. ตั้งค่า Trunk</h2>
<ol class="steps">
  <li><strong>เข้าพอร์ตที่เชื่อม Switch</strong> <code>interface gi0/1</code></li>
  <li><strong>บังคับเป็น Trunk</strong> <code>switchport mode trunk</code></li>
  <li><strong>เปลี่ยน Native VLAN</strong> <code>switchport trunk native vlan 99</code> (ต้องตรงกันทั้งสองฝั่ง)</li>
  <li><strong>จำกัด VLAN ที่ผ่าน</strong> <code>switchport trunk allowed vlan 10,20,99</code> (ไม่บังคับ แต่ช่วยความปลอดภัย)</li>
  <li><strong>ทำแบบเดียวกันที่ S2</strong> แล้วตรวจสอบด้วย <code>show interfaces trunk</code></li>
</ol>
<div class="code-block"><div class="code-title">S1 — CLI</div><pre><code><span class="prompt">S1(config)#</span><span class="cmd">interface gi0/1</span>
<span class="prompt">S1(config-if)#</span><span class="cmd">switchport mode trunk</span>
<span class="prompt">S1(config-if)#</span>
<span class="out">%LINEPROTO-5-UPDOWN: Line protocol on Interface GigabitEthernet0/1, changed state to down

%LINEPROTO-5-UPDOWN: Line protocol on Interface GigabitEthernet0/1, changed state to up</span>
<span class="prompt">S1(config-if)#</span><span class="cmd">switchport trunk native vlan 99</span>
<span class="prompt">S1(config-if)#</span><span class="cmd">switchport trunk allowed vlan 10,20,99</span>
<span class="prompt">S1(config-if)#</span><span class="cmd">end</span>
<span class="prompt">S1#</span>
<span class="cmt">! ลิงก์ down แล้ว up สั้น ๆ เป็นเรื่องปกติ เพราะพอร์ตเปลี่ยนโหมด</span></code></pre></div>
<div class="code-block"><div class="code-title">S2 — CLI</div><pre><code><span class="prompt">S2(config)#</span><span class="cmd">interface gi0/1</span>
<span class="prompt">S2(config-if)#</span><span class="cmd">switchport mode trunk</span>
<span class="prompt">S2(config-if)#</span><span class="cmd">switchport trunk native vlan 99</span>
<span class="prompt">S2(config-if)#</span><span class="cmd">switchport trunk allowed vlan 10,20,99</span>
<span class="prompt">S2(config-if)#</span><span class="cmd">end</span></code></pre></div>

<div class="callout info">
  <div class="callout-title">💡 Switch 2960 ไม่มีคำสั่ง encapsulation</div>
  <p>ในหนังสือหรือคลิปบางแห่งจะเห็นคำสั่ง <code>switchport trunk encapsulation dot1q</code> ก่อน <code>switchport mode trunk</code> คำสั่งนี้ใช้กับ Switch รุ่นที่รองรับทั้ง ISL และ 802.1Q เช่น <strong>3560 / 3650</strong> เท่านั้น ส่วน <strong>2960 รองรับแค่ 802.1Q อย่างเดียว จึงไม่มีคำสั่งนี้</strong> ถ้าพิมพ์จะเจอ <code>% Invalid input detected at '^' marker.</code></p>
</div>

<h3>จัดการรายการ VLAN ที่อนุญาต (allowed vlan)</h3>
<table class="data-table">
  <thead>
    <tr><th>คำสั่ง</th><th>ผลลัพธ์</th></tr>
  </thead>
  <tbody>
    <tr><td><code>switchport trunk allowed vlan 10,20,99</code></td><td>แทนที่รายการทั้งหมดด้วย 10, 20, 99</td></tr>
    <tr><td><code>switchport trunk allowed vlan add 30</code></td><td>เพิ่ม VLAN 30 เข้าไปในรายการเดิม</td></tr>
    <tr><td><code>switchport trunk allowed vlan remove 20</code></td><td>เอา VLAN 20 ออกจากรายการ</td></tr>
    <tr><td><code>switchport trunk allowed vlan all</code></td><td>กลับไปอนุญาตทุก VLAN (ค่าเริ่มต้น)</td></tr>
  </tbody>
</table>
<div class="callout warn">
  <div class="callout-title">⚠️ ระวังลืม add</div>
  <p>ถ้าต้องการเพิ่ม VLAN 30 แต่พิมพ์ <code>switchport trunk allowed vlan 30</code> (ลืม <code>add</code>) รายการจะเหลือแค่ VLAN 30 VLAN อื่นหยุดทำงานทันที!</p>
</div>

<h2>4. ตรวจสอบด้วย show interfaces trunk</h2>
<div class="code-block"><div class="code-title">S1 — CLI</div><pre><code><span class="prompt">S1#</span><span class="cmd">show interfaces trunk</span>
<span class="out">Port        Mode         Encapsulation  Status        Native vlan
Gig0/1      on           802.1q         trunking      99

Port        Vlans allowed on trunk
Gig0/1      10,20,99

Port        Vlans allowed and active in management domain
Gig0/1      10,20,99

Port        Vlans in spanning tree forwarding state and not pruned
Gig0/1      10,20,99</span></code></pre></div>
<table class="data-table">
  <thead>
    <tr><th>ส่วนของผลลัพธ์</th><th>ความหมาย</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Mode: on</strong></td><td>ตั้งเป็น Trunk ด้วยมือ (<code>switchport mode trunk</code>) ถ้าได้มาจาก DTP จะเห็นเป็น <code>auto</code> หรือ <code>desirable</code></td></tr>
    <tr><td><strong>Encapsulation: 802.1q</strong></td><td>ใช้มาตรฐาน 802.1Q ในการติด Tag</td></tr>
    <tr><td><strong>Status: trunking</strong></td><td>Trunk ทำงานแล้ว 🎉</td></tr>
    <tr><td><strong>Native vlan: 99</strong></td><td>Native VLAN ที่ตั้งไว้ ต้องตรงกับอีกฝั่ง</td></tr>
    <tr><td><strong>Vlans allowed on trunk</strong></td><td>VLAN ที่อนุญาตให้วิ่งผ่าน</td></tr>
    <tr><td><strong>allowed and active</strong></td><td>VLAN ที่อนุญาต <strong>และมีอยู่จริง</strong> บน Switch นี้ (ถ้า VLAN ไหนหายไปจากบรรทัดนี้ แปลว่ายังไม่ได้สร้าง!)</td></tr>
  </tbody>
</table>
<div class="callout tip">
  <div class="callout-title">💡 พอร์ต Trunk หายไปจาก show vlan brief</div>
  <p>หลังตั้ง Trunk แล้ว <code>Gig0/1</code> จะ <strong>ไม่แสดง</strong> ในผลลัพธ์ <code>show vlan brief</code> อีก เพราะตารางนั้นแสดงเฉพาะพอร์ต Access ไม่ต้องตกใจ ให้ใช้ <code>show interfaces trunk</code> ดูแทน</p>
</div>

<h2>5. ปัญหา Native VLAN Mismatch</h2>
<p>ถ้าตั้ง Native VLAN ไม่ตรงกัน เช่น S1 ใช้ 99 แต่ S2 ยังเป็นค่าเริ่มต้น 1 Switch จะใช้โปรโตคอล <strong>CDP</strong> ตรวจพบและแจ้งเตือนเรื่อย ๆ ทาง Console</p>
<div class="code-block"><div class="code-title">S1 — Console</div><pre><code><span class="out">%CDP-4-NATIVE_VLAN_MISMATCH: Native VLAN mismatch discovered on GigabitEthernet0/1 (99), with S2 GigabitEthernet0/1 (1).</span>
<span class="cmt">! วิธีแก้: ไปตั้ง switchport trunk native vlan 99 ที่ S2 ให้ตรงกัน</span></code></pre></div>
<ul>
  <li>Frame ที่ไม่มี Tag จาก VLAN 99 ของ S1 จะไปโผล่ใน VLAN 1 ของ S2 → <strong>ข้อมูลรั่วข้าม VLAN</strong></li>
  <li>เป็นช่องโหว่ด้านความปลอดภัย (VLAN Hopping) และทำให้เครือข่ายทำงานผิดพลาด</li>
</ul>

<div class="summary-box">
  <div class="callout-title">📌 สรุปท้ายบท</div>
  <ul>
    <li>Trunk ใช้เชื่อม Switch ↔ Switch เพื่อส่งหลาย VLAN ในสายเส้นเดียว</li>
    <li>คำสั่งหลัก: <code>interface gi0/1</code> → <code>switchport mode trunk</code></li>
    <li>เปลี่ยน Native: <code>switchport trunk native vlan 99</code> / จำกัด VLAN: <code>switchport trunk allowed vlan 10,20,99</code></li>
    <li>2960 <strong>ไม่มี</strong> <code>switchport trunk encapsulation dot1q</code> (มีบน 3560/3650)</li>
    <li>VLAN ต้องสร้าง <strong>ทั้งสอง Switch</strong> และ Native VLAN ต้อง <strong>ตรงกัน</strong></li>
    <li>ตรวจสอบด้วย <code>show interfaces trunk</code></li>
  </ul>
</div>
`
  },

  /* ===================================================================
   * บทที่ 6 : Inter-VLAN Routing (Router-on-a-Stick)
   * =================================================================== */
  {
    id: 'l6',
    title: 'Inter-VLAN Routing แบบ Router-on-a-Stick',
    subtitle: 'ทำให้ต่าง VLAN คุยกันได้ด้วย Router และ Subinterface',
    icon: '🔀',
    minutes: 18,
    html: `
<p class="lesson-lead">ตอนนี้เราแยกห้องเรียนเรียบร้อยแล้ว แต่บางครั้งห้อง SALES ก็ต้องส่งงานให้ห้อง IT จะทำยังไงดี? คำตอบคือต้องมี <strong>"ห้องธุรการกลาง"</strong> คอยรับส่งเอกสารระหว่างห้อง ในเครือข่าย ห้องธุรการนั้นก็คือ <strong>Router</strong> นั่นเอง</p>

<h2>1. ทำไมต่าง VLAN จึงคุยกันเองไม่ได้?</h2>
<ul>
  <li>แต่ละ VLAN เป็น <strong>Broadcast Domain แยกกัน</strong> และใช้ <strong>Subnet (วง IP) ต่างกัน</strong> เช่น 192.168.10.0/24 กับ 192.168.20.0/24</li>
  <li>Switch Layer 2 ส่งข้อมูลได้เฉพาะภายใน VLAN เดียวกัน</li>
  <li>เมื่อ PC จะส่งไปยัง IP ที่อยู่ <strong>ต่าง Subnet</strong> PC จะส่งไปให้ <strong>Default Gateway</strong> (Router) ช่วยส่งต่อ</li>
  <li>การส่งข้อมูลข้าม VLAN ผ่าน Router เรียกว่า <strong>Inter-VLAN Routing</strong></li>
</ul>

<h2>2. Router-on-a-Stick คืออะไร?</h2>
<p>วิธีดั้งเดิมคือต่อสายจาก Switch ไป Router <strong>1 เส้นต่อ 1 VLAN</strong> (มี 10 VLAN ก็ใช้ 10 พอร์ต!) ซึ่งเปลืองมาก <strong>Router-on-a-Stick</strong> แก้ปัญหานี้ด้วยการใช้ <strong>สายเส้นเดียว</strong> แบบ Trunk แล้วแบ่งพอร์ตจริงของ Router ออกเป็น <strong>Subinterface</strong> (พอร์ตย่อยเสมือน) หลาย ๆ ตัว ตัวละ 1 VLAN</p>

<figure class="figure">
  <svg viewBox="0 0 720 350" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Router-on-a-Stick: R1 เชื่อม S1 ด้วย Trunk และมี PC ใน VLAN 10 และ 20">
    <line x1="360" y1="70" x2="360" y2="170" stroke="#fbbf24" stroke-width="8" stroke-linecap="round"/>
    <text x="372" y="125" font-size="12" font-weight="bold" fill="#fbbf24" font-family="inherit">Trunk 802.1Q</text>
    <text x="372" y="102" font-size="10" fill="#94a3b8" font-family="inherit">G0/0</text>
    <text x="372" y="160" font-size="10" fill="#94a3b8" font-family="inherit">Gi0/1</text>
    <line x1="360" y1="170" x2="200" y2="256" stroke="#38bdf8" stroke-width="3"/>
    <line x1="360" y1="170" x2="520" y2="256" stroke="#f472b6" stroke-width="3"/>
    <circle cx="360" cy="60" r="30" fill="#064e3b" stroke="#34d399" stroke-width="2.5"/>
    <g stroke="#34d399" stroke-width="2.5" stroke-linecap="round">
      <line x1="346" y1="52" x2="374" y2="52"/><line x1="368" y1="46" x2="374" y2="52"/><line x1="368" y1="58" x2="374" y2="52"/>
      <line x1="346" y1="68" x2="374" y2="68"/><line x1="352" y1="62" x2="346" y2="68"/><line x1="352" y1="74" x2="346" y2="68"/>
    </g>
    <text x="300" y="58" text-anchor="end" font-size="14" font-weight="bold" fill="#34d399" font-family="inherit">R1 (2911)</text>
    <text x="410" y="40" font-size="12" fill="#38bdf8" font-family="inherit">G0/0.10 → 192.168.10.1</text>
    <text x="410" y="60" font-size="12" fill="#f472b6" font-family="inherit">G0/0.20 → 192.168.20.1</text>
    <text x="410" y="80" font-size="11" fill="#a78bfa" font-family="inherit">G0/0.99 → Native VLAN 99</text>
    <rect x="290" y="148" width="140" height="44" rx="10" fill="#1e293b" stroke="#94a3b8" stroke-width="2"/>
    <text x="360" y="175" text-anchor="middle" font-size="14" fill="#e2e8f0" font-family="inherit">S1 (2960)</text>
    <g transform="translate(200,272)"><rect x="-22" y="-16" width="44" height="30" rx="4" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/><rect x="-4" y="14" width="8" height="6" fill="#38bdf8"/><rect x="-14" y="20" width="28" height="4" rx="2" fill="#38bdf8"/><text y="42" text-anchor="middle" font-size="11" fill="#e2e8f0" font-family="inherit">PC1 VLAN 10 • 192.168.10.11</text><text y="58" text-anchor="middle" font-size="11" fill="#38bdf8" font-family="inherit">Gateway 192.168.10.1</text></g>
    <g transform="translate(520,272)"><rect x="-22" y="-16" width="44" height="30" rx="4" fill="#0f172a" stroke="#f472b6" stroke-width="2"/><rect x="-4" y="14" width="8" height="6" fill="#f472b6"/><rect x="-14" y="20" width="28" height="4" rx="2" fill="#f472b6"/><text y="42" text-anchor="middle" font-size="11" fill="#e2e8f0" font-family="inherit">PC2 VLAN 20 • 192.168.20.11</text><text y="58" text-anchor="middle" font-size="11" fill="#f472b6" font-family="inherit">Gateway 192.168.20.1</text></g>
    <circle r="7" fill="#38bdf8"><animateMotion dur="4s" repeatCount="indefinite" path="M200,256 L360,170 L360,60" keyPoints="0;1;1" keyTimes="0;0.5;1" calcMode="linear"/><animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.5;0.51;1" dur="4s" repeatCount="indefinite"/></circle>
    <circle r="7" fill="#f472b6" opacity="0"><animateMotion dur="4s" repeatCount="indefinite" path="M360,60 L360,170 L520,256" keyPoints="0;0;1" keyTimes="0;0.5;1" calcMode="linear"/><animate attributeName="opacity" values="0;0;1;1" keyTimes="0;0.5;0.51;1" dur="4s" repeatCount="indefinite"/></circle>
  </svg>
  <figcaption>Packet จาก PC1 (<span class="badge v10">VLAN 10</span>) ขึ้นไปหา R1 ทาง Trunk ด้วย Tag 10 → R1 ส่งต่อ (Route) ไปยัง Subinterface .20 → กลับลงมาด้วย Tag 20 ถึง PC2 (<span class="badge v20">VLAN 20</span>)</figcaption>
</figure>

<div class="callout info">
  <div class="callout-title">💡 ทำไมชื่อ "Router-on-a-Stick"?</div>
  <p>เพราะในภาพ Router ดูเหมือนเกาะอยู่บนปลาย "ไม้" (สายเส้นเดียว) ที่ปักลงมาจาก Switch ข้อมูลขึ้นไปบนไม้แล้วก็ไหลกลับลงมาทางเดิม แค่เปลี่ยน Tag จาก 10 เป็น 20</p>
</div>

<h2>3. ตั้งค่าฝั่ง Switch: พอร์ตที่ต่อ Router ต้องเป็น Trunk</h2>
<div class="code-block"><div class="code-title">S1 — CLI</div><pre><code><span class="prompt">S1(config)#</span><span class="cmd">interface gi0/1</span>
<span class="prompt">S1(config-if)#</span><span class="cmd">switchport mode trunk</span>
<span class="prompt">S1(config-if)#</span><span class="cmd">switchport trunk native vlan 99</span>
<span class="prompt">S1(config-if)#</span><span class="cmd">end</span>
<span class="cmt">! Router ไม่พูด DTP จึงต้องตั้ง mode trunk เอง (dynamic auto จะไม่กลายเป็น Trunk)</span></code></pre></div>

<h2>4. ตั้งค่าฝั่ง Router 2911</h2>
<ol class="steps">
  <li><strong>เปิดพอร์ตจริง</strong> <code>interface g0/0</code> → <code>no shutdown</code> (พอร์ต Router <strong>ปิดอยู่</strong> เป็นค่าเริ่มต้น และไม่ต้องใส่ IP ที่พอร์ตจริง)</li>
  <li><strong>สร้าง Subinterface</strong> <code>interface g0/0.10</code> (เลขหลังจุดตั้งให้ตรงกับ VLAN จะได้จำง่าย)</li>
  <li><strong>บอกว่า Subinterface นี้เป็นของ VLAN ไหน</strong> <code>encapsulation dot1Q 10</code></li>
  <li><strong>ใส่ IP</strong> <code>ip address 192.168.10.1 255.255.255.0</code> — IP นี้คือ Default Gateway ของ VLAN 10</li>
  <li><strong>ทำซ้ำ</strong> สำหรับ VLAN 20 (และ Native VLAN 99 ถ้าใช้)</li>
</ol>
<div class="code-block"><div class="code-title">R1 — CLI</div><pre><code><span class="prompt">Router&gt;</span><span class="cmd">enable</span>
<span class="prompt">Router#</span><span class="cmd">configure terminal</span>
<span class="out">Enter configuration commands, one per line.  End with CNTL/Z.</span>
<span class="prompt">Router(config)#</span><span class="cmd">hostname R1</span>
<span class="prompt">R1(config)#</span><span class="cmd">interface g0/0</span>
<span class="prompt">R1(config-if)#</span><span class="cmd">no shutdown</span>
<span class="out">
%LINK-5-CHANGED: Interface GigabitEthernet0/0, changed state to up

%LINEPROTO-5-UPDOWN: Line protocol on Interface GigabitEthernet0/0, changed state to up</span>
<span class="prompt">R1(config-if)#</span><span class="cmd">exit</span>
<span class="prompt">R1(config)#</span><span class="cmd">interface g0/0.10</span>
<span class="prompt">R1(config-subif)#</span><span class="cmd">encapsulation dot1Q 10</span>
<span class="prompt">R1(config-subif)#</span><span class="cmd">ip address 192.168.10.1 255.255.255.0</span>
<span class="prompt">R1(config-subif)#</span><span class="cmd">exit</span>
<span class="prompt">R1(config)#</span><span class="cmd">interface g0/0.20</span>
<span class="prompt">R1(config-subif)#</span><span class="cmd">encapsulation dot1Q 20</span>
<span class="prompt">R1(config-subif)#</span><span class="cmd">ip address 192.168.20.1 255.255.255.0</span>
<span class="prompt">R1(config-subif)#</span><span class="cmd">exit</span>
<span class="prompt">R1(config)#</span><span class="cmd">interface g0/0.99</span>
<span class="prompt">R1(config-subif)#</span><span class="cmd">encapsulation dot1Q 99 native</span>
<span class="prompt">R1(config-subif)#</span><span class="cmd">end</span>
<span class="prompt">R1#</span><span class="cmd">copy running-config startup-config</span>
<span class="out">Destination filename [startup-config]? 
Building configuration...
[OK]</span>
<span class="cmt">! คำว่า native บอก Router ว่า VLAN 99 คือ Native (ไม่ติด Tag) ให้ตรงกับ Switch</span></code></pre></div>

<div class="callout warn">
  <div class="callout-title">⚠️ ลำดับสำคัญ: encapsulation ก่อน ip address</div>
  <p>ถ้าใส่ IP ให้ Subinterface ก่อนสั่ง <code>encapsulation dot1Q</code> Router จะไม่ยอม และแสดงข้อความ:</p>
  <div class="code-block"><div class="code-title">R1 — CLI</div><pre><code><span class="prompt">R1(config-subif)#</span><span class="cmd">ip address 192.168.10.1 255.255.255.0</span>
<span class="out">% Configuring IP routing on a LAN subinterface is only allowed if that
subinterface is already configured as part of an IEEE 802.10, IEEE 802.1Q,
or ISL vLAN.</span></code></pre></div>
</div>

<div class="callout tip">
  <div class="callout-title">💡 dot1Q ตัว Q ใหญ่หรือเล็กก็ได้</div>
  <p>IOS ไม่สนตัวพิมพ์เล็ก/ใหญ่ของคำสั่ง <code>encapsulation dot1q 10</code> ก็ใช้ได้ และย่อเป็น <code>encap dot1q 10</code> ได้ด้วย</p>
</div>

<h3>ตรวจสอบฝั่ง Router</h3>
<div class="code-block"><div class="code-title">R1 — CLI</div><pre><code><span class="prompt">R1#</span><span class="cmd">show ip interface brief</span>
<span class="out">Interface              IP-Address      OK? Method Status                Protocol 
GigabitEthernet0/0     unassigned      YES unset  up                    up 
GigabitEthernet0/0.10  192.168.10.1    YES manual up                    up 
GigabitEthernet0/0.20  192.168.20.1    YES manual up                    up 
GigabitEthernet0/0.99  unassigned      YES unset  up                    up 
GigabitEthernet0/1     unassigned      YES unset  administratively down down 
GigabitEthernet0/2     unassigned      YES unset  administratively down down 
Vlan1                  unassigned      YES unset  administratively down down</span>
<span class="prompt">R1#</span><span class="cmd">show ip route</span>
<span class="out">...
     192.168.10.0/24 is variably subnetted, 2 subnets, 2 masks
C       192.168.10.0/24 is directly connected, GigabitEthernet0/0.10
L       192.168.10.1/32 is directly connected, GigabitEthernet0/0.10
     192.168.20.0/24 is variably subnetted, 2 subnets, 2 masks
C       192.168.20.0/24 is directly connected, GigabitEthernet0/0.20
L       192.168.20.1/32 is directly connected, GigabitEthernet0/0.20</span>
<span class="cmt">! C = Connected (เครือข่ายที่ต่อตรง) — Router รู้จักทั้ง 2 วงแล้ว พร้อม Route ข้าม VLAN</span></code></pre></div>

<h2>5. ตั้งค่าฝั่ง PC: Default Gateway</h2>
<p>PC แต่ละเครื่องต้องตั้ง <strong>Default Gateway</strong> เป็น IP ของ Subinterface ใน VLAN ของตัวเอง ถ้าไม่ตั้ง PC จะคุยได้แค่ใน VLAN เดียวกันเท่านั้น</p>
<table class="data-table">
  <thead>
    <tr><th>อุปกรณ์</th><th>VLAN</th><th>IP Address</th><th>Subnet Mask</th><th>Default Gateway</th></tr>
  </thead>
  <tbody>
    <tr><td>PC1</td><td><span class="badge v10">VLAN 10</span></td><td>192.168.10.11</td><td>255.255.255.0</td><td>192.168.10.1</td></tr>
    <tr><td>PC2</td><td><span class="badge v20">VLAN 20</span></td><td>192.168.20.11</td><td>255.255.255.0</td><td>192.168.20.1</td></tr>
    <tr><td>R1 G0/0.10</td><td><span class="badge v10">VLAN 10</span></td><td>192.168.10.1</td><td>255.255.255.0</td><td>—</td></tr>
    <tr><td>R1 G0/0.20</td><td><span class="badge v20">VLAN 20</span></td><td>192.168.20.1</td><td>255.255.255.0</td><td>—</td></tr>
  </tbody>
</table>

<h3>ลำดับการเดินทางของ Packet (PC1 → PC2)</h3>
<ol class="steps">
  <li><strong>PC1 เช็กปลายทาง</strong> 192.168.20.11 อยู่ต่าง Subnet → ส่งไปที่ Gateway 192.168.10.1</li>
  <li><strong>S1 รับ Frame</strong> ทาง Fa0/1 (VLAN 10) แล้วส่งขึ้น Trunk พร้อม <strong>Tag 10</strong></li>
  <li><strong>R1 รับที่ G0/0.10</strong> ดูตาราง Route พบว่า 192.168.20.0/24 อยู่ที่ G0/0.20</li>
  <li><strong>R1 ส่งกลับลงมา</strong> ทาง G0/0.20 พร้อม <strong>Tag 20</strong></li>
  <li><strong>S1 ถอด Tag</strong> แล้วส่งให้ PC2 ทาง Access Port ของ VLAN 20 🎉</li>
</ol>

<h2>6. ทางเลือกอื่น: Layer 3 Switch (SVI)</h2>
<p>ในองค์กรใหญ่ นิยมใช้ <strong>Layer 3 Switch</strong> (เช่น Catalyst 3560 / 3650) ซึ่งทำหน้าที่ Route ได้ในตัว โดยสร้างพอร์ตเสมือนชื่อ <strong>SVI (Switch Virtual Interface)</strong> ให้แต่ละ VLAN เร็วกว่าและไม่มีคอขวดที่สายเส้นเดียว</p>
<div class="code-block"><div class="code-title">MLS1 (3650) — CLI (เพื่อความรู้)</div><pre><code><span class="prompt">MLS1(config)#</span><span class="cmd">ip routing</span>
<span class="prompt">MLS1(config)#</span><span class="cmd">interface vlan 10</span>
<span class="prompt">MLS1(config-if)#</span><span class="cmd">ip address 192.168.10.1 255.255.255.0</span>
<span class="prompt">MLS1(config-if)#</span><span class="cmd">no shutdown</span>
<span class="cmt">! ทำแบบเดียวกันกับ interface vlan 20</span></code></pre></div>
<div class="grid-2">
  <div class="card-mini"><h4>🔀 Router-on-a-Stick</h4><p>ใช้ Router + Switch L2 ราคาถูก เหมาะกับเครือข่ายเล็ก แต่ทุก VLAN แชร์สายเส้นเดียว อาจเป็นคอขวด</p></div>
  <div class="card-mini"><h4>⚡ Layer 3 Switch (SVI)</h4><p>Route ภายใน Switch ด้วยฮาร์ดแวร์ เร็วมาก เหมาะกับองค์กรใหญ่ แต่ราคาสูงกว่า</p></div>
</div>

<div class="summary-box">
  <div class="callout-title">📌 สรุปท้ายบท</div>
  <ul>
    <li>ต่าง VLAN = ต่าง Subnet ต้องใช้ Router/L3 Switch จึงคุยกันได้ (Inter-VLAN Routing)</li>
    <li>Router-on-a-Stick ใช้สาย <strong>Trunk เส้นเดียว</strong> + <strong>Subinterface</strong> ตัวละ 1 VLAN</li>
    <li>Router: <code>interface g0/0</code> → <code>no shutdown</code> → <code>interface g0/0.10</code> → <code>encapsulation dot1Q 10</code> → <code>ip address ...</code></li>
    <li>พอร์ต Switch ที่ต่อ Router ต้องเป็น <code>switchport mode trunk</code></li>
    <li>PC ต้องตั้ง <strong>Default Gateway</strong> = IP ของ Subinterface ใน VLAN ตัวเอง</li>
  </ul>
</div>
`
  },

  /* ===================================================================
   * บทที่ 7 : คำสั่งตรวจสอบและแก้ปัญหา
   * =================================================================== */
  {
    id: 'l7',
    title: 'คำสั่งตรวจสอบและแก้ปัญหา',
    subtitle: 'เป็นนักสืบเครือข่าย: show, ping, ipconfig และตารางแก้ปัญหา',
    icon: '🔍',
    minutes: 15,
    html: `
<p class="lesson-lead">ตั้งค่าเสร็จแล้วแต่ ping ไม่ผ่าน? ไม่ต้องตกใจ! วิศวกรเครือข่ายตัวจริงใช้เวลาส่วนใหญ่ไปกับ <strong>การตรวจสอบและแก้ปัญหา (Troubleshooting)</strong> บทนี้จะให้เครื่องมือแบบ "นักสืบ" ที่ใช้หาสาเหตุได้อย่างเป็นระบบ</p>

<h2>1. ชุดเครื่องมือนักสืบ</h2>
<table class="data-table">
  <thead>
    <tr><th>คำสั่ง</th><th>ใช้ที่</th><th>ดูอะไร</th></tr>
  </thead>
  <tbody>
    <tr><td><code>show vlan brief</code></td><td>Switch</td><td>มี VLAN อะไรบ้าง, พอร์ต Access อยู่ VLAN ไหน</td></tr>
    <tr><td><code>show interfaces trunk</code></td><td>Switch</td><td>พอร์ตไหนเป็น Trunk, Native VLAN, VLAN ที่อนุญาต</td></tr>
    <tr><td><code>show interfaces fa0/1 switchport</code></td><td>Switch</td><td>โหมดของพอร์ตแบบละเอียด (access/trunk, VLAN)</td></tr>
    <tr><td><code>show running-config</code></td><td>Switch/Router</td><td>การตั้งค่าทั้งหมดที่ใช้งานอยู่</td></tr>
    <tr><td><code>show ip interface brief</code></td><td>Router (และ Switch)</td><td>IP และสถานะ up/down ของทุกพอร์ต</td></tr>
    <tr><td><code>show mac address-table</code></td><td>Switch</td><td>MAC Address ใดเรียนรู้จากพอร์ตไหน VLAN ไหน</td></tr>
    <tr><td><code>ping</code></td><td>PC/Switch/Router</td><td>ทดสอบว่าไปถึงปลายทางได้ไหม</td></tr>
    <tr><td><code>ipconfig</code></td><td>PC</td><td>IP, Subnet Mask, Default Gateway ของ PC</td></tr>
  </tbody>
</table>

<h2>2. อ่านผลลัพธ์ให้เป็น</h2>
<h3>show running-config (ดูเฉพาะส่วนพอร์ต)</h3>
<div class="code-block"><div class="code-title">S1 — CLI</div><pre><code><span class="prompt">S1#</span><span class="cmd">show running-config</span>
<span class="out">Building configuration...

Current configuration : 1342 bytes
!
version 15.0
no service timestamps log datetime msec
no service timestamps debug datetime msec
no service password-encryption
!
hostname S1
!
...
interface FastEthernet0/1
 switchport access vlan 10
 switchport mode access
!
interface FastEthernet0/2
 switchport access vlan 10
 switchport mode access
!
...
interface GigabitEthernet0/1
 switchport trunk native vlan 99
 switchport trunk allowed vlan 10,20,99
 switchport mode trunk
!
interface Vlan1
 no ip address
 shutdown
!
end</span>
<span class="cmt">! สังเกต: ไม่มีคำสั่ง vlan 10 / name SALES ใน running-config เพราะเก็บใน vlan.dat</span>
<span class="cmt">! กด Space เพื่อดูหน้าถัดไป เมื่อเห็นคำว่า --More--</span></code></pre></div>

<h3>show interfaces switchport (ดูพอร์ตเดียวแบบละเอียด)</h3>
<div class="code-block"><div class="code-title">S1 — CLI</div><pre><code><span class="prompt">S1#</span><span class="cmd">show interfaces fa0/1 switchport</span>
<span class="out">Name: Fa0/1
Switchport: Enabled
Administrative Mode: static access
Operational Mode: static access
Administrative Trunking Encapsulation: dot1q
Operational Trunking Encapsulation: native
Negotiation of Trunking: Off
Access Mode VLAN: 10 (SALES)
Trunking Native Mode VLAN: 1 (default)
...</span>
<span class="cmt">! Access Mode VLAN: 10 (SALES) = พอร์ตนี้อยู่ VLAN 10 ถูกต้อง</span></code></pre></div>

<h3>ping และ ipconfig บน PC (Command Prompt)</h3>
<div class="code-block"><div class="code-title">PC1 — Command Prompt</div><pre><code><span class="prompt">C:\\&gt;</span><span class="cmd">ipconfig</span>
<span class="out">
FastEthernet0 Connection:(default port)

   Connection-specific DNS Suffix..: 
   Link-local IPv6 Address.........: FE80::201:42FF:FE6B:1A2B
   IPv6 Address....................: ::
   IPv4 Address....................: 192.168.10.11
   Subnet Mask.....................: 255.255.255.0
   Default Gateway.................: ::
                                     192.168.10.1
</span>
<span class="prompt">C:\\&gt;</span><span class="cmd">ping 192.168.20.11</span>
<span class="out">
Pinging 192.168.20.11 with 32 bytes of data:

Request timed out.
Reply from 192.168.20.11: bytes=32 time&lt;1ms TTL=127
Reply from 192.168.20.11: bytes=32 time&lt;1ms TTL=127
Reply from 192.168.20.11: bytes=32 time&lt;1ms TTL=127

Ping statistics for 192.168.20.11:
    Packets: Sent = 4, Received = 3, Lost = 1 (25% loss),
Approximate round trip times in milli-seconds:
    Minimum = 0ms, Maximum = 0ms, Average = 0ms</span>
<span class="cmt">! TTL=127 (ลดจาก 128 ไป 1) แปลว่าผ่าน Router มา 1 ตัว = Inter-VLAN Routing ทำงาน!</span></code></pre></div>

<div class="callout info">
  <div class="callout-title">💡 ทำไม ping ครั้งแรกข้าม Router ถึง timeout?</div>
  <p>ครั้งแรก PC และ Router ยังไม่รู้ MAC Address ของกันและกัน ต้องใช้ <strong>ARP</strong> ถามก่อน ระหว่างรอคำตอบ ARP Packet แรกจึงหมดเวลา (Request timed out) ครั้งต่อ ๆ ไปจะผ่านหมด <strong>เป็นเรื่องปกติ ไม่ใช่ปัญหา</strong> ลอง ping ซ้ำอีกครั้งจะได้ 4/4</p>
</div>

<h2>3. แก้ปัญหาอย่างเป็นระบบ (ไล่จากล่างขึ้นบน)</h2>
<ol class="steps">
  <li><strong>ชั้นกายภาพ (Layer 1)</strong> สายเสียบถูกพอร์ตไหม? ไฟลิงก์เป็นสีเขียวหรือเปล่า? พอร์ตถูก <code>shutdown</code> อยู่ไหม?</li>
  <li><strong>VLAN และพอร์ต (Layer 2)</strong> <code>show vlan brief</code> พอร์ตอยู่ VLAN ถูกไหม? VLAN ถูกสร้างครบทุก Switch ไหม?</li>
  <li><strong>Trunk (Layer 2)</strong> <code>show interfaces trunk</code> ลิงก์ระหว่าง Switch/Router เป็น trunking ไหม? Native ตรงกันไหม? VLAN อยู่ใน allowed ไหม?</li>
  <li><strong>IP Address (Layer 3)</strong> <code>ipconfig</code> IP อยู่ใน Subnet ของ VLAN ไหม? Mask ถูกไหม? Gateway ถูกไหม?</li>
  <li><strong>Router (Layer 3)</strong> <code>show ip interface brief</code> พอร์ต up/up ไหม? Subinterface ตั้ง <code>encapsulation dot1Q</code> ถูก VLAN ไหม?</li>
</ol>

<h2>4. ตารางอาการและวิธีแก้</h2>
<table class="data-table">
  <thead>
    <tr><th>อาการ</th><th>สาเหตุที่พบบ่อย</th><th>วิธีแก้</th></tr>
  </thead>
  <tbody>
    <tr><td>PC VLAN เดียวกัน อยู่ <strong>Switch เดียวกัน</strong> ping ไม่ผ่าน</td><td>พอร์ตถูกกำหนดผิด VLAN (เช่น ลืมย้าย ยังอยู่ VLAN 1) หรือ IP ต่าง Subnet</td><td>ตรวจ <code>show vlan brief</code> แล้วแก้ด้วย <code>switchport access vlan 10</code> / ตรวจ IP ด้วย <code>ipconfig</code></td></tr>
    <tr><td>PC VLAN เดียวกัน แต่อยู่ <strong>คนละ Switch</strong> ping ไม่ผ่าน</td><td>ลิงก์ระหว่าง Switch ยังไม่เป็น Trunk หรือ <strong>Switch ตัวที่สองยังไม่ได้สร้าง VLAN</strong> นั้น หรือ VLAN ไม่อยู่ใน allowed list</td><td><code>switchport mode trunk</code> ทั้งสองฝั่ง, สร้าง VLAN บน Switch ตัวที่สอง, ตรวจ <code>show interfaces trunk</code></td></tr>
    <tr><td>ข้อความ <code>%CDP-4-NATIVE_VLAN_MISMATCH</code></td><td>Native VLAN สองฝั่งของ Trunk ไม่ตรงกัน</td><td>ตั้ง <code>switchport trunk native vlan 99</code> ให้เหมือนกันทั้งสองฝั่ง</td></tr>
    <tr><td>PC ต่าง VLAN ping ไม่ผ่าน แต่ ping Gateway ของตัวเองผ่าน</td><td>PC ปลายทาง <strong>ไม่ได้ตั้ง Default Gateway</strong> (หรือตั้งผิด) ทำให้ตอบกลับไม่ได้</td><td>ตั้ง Gateway ให้ทุก PC เป็น IP ของ Subinterface ใน VLAN ตัวเอง</td></tr>
    <tr><td>PC ping Gateway ไม่ผ่านเลย</td><td>พอร์ต Router <strong>ยัง shutdown</strong> (administratively down) หรือพอร์ต Switch ที่ต่อ Router ไม่ใช่ Trunk</td><td><code>interface g0/0</code> → <code>no shutdown</code> และตั้งพอร์ต Switch เป็น <code>switchport mode trunk</code></td></tr>
    <tr><td>VLAN 10 ข้าม Router ได้ แต่ VLAN 20 ไม่ได้</td><td>Subinterface ตั้ง <code>encapsulation dot1Q</code> ผิดหมายเลข (เช่น .20 ใส่ dot1Q 10) หรือ IP ผิดวง</td><td>ตรวจ <code>show running-config</code> ของ Router แก้ให้ VLAN ตรงกัน</td></tr>
    <tr><td>PC ตั้ง IP แล้วแต่ ping เครื่องในห้องตัวเองไม่ผ่าน</td><td>PC ใส่ IP/Subnet Mask ผิด เช่น 192.168.1.11 อยู่ใน VLAN 10 ที่ใช้วง 192.168.10.0/24</td><td>แก้ IP ใน Desktop &gt; IP Configuration ให้อยู่วงเดียวกับ VLAN</td></tr>
    <tr><td>ping ข้าม VLAN ครั้งแรก <strong>Request timed out</strong> 1 ครั้ง ที่เหลือผ่าน</td><td>รอ ARP ค้นหา MAC ครั้งแรก</td><td><strong>ปกติ ไม่ต้องแก้</strong> ลอง ping ซ้ำจะผ่านทั้ง 4 ครั้ง</td></tr>
    <tr><td>ไฟลิงก์สีส้ม/เหลืองค้างอยู่</td><td>Spanning Tree กำลังเรียนรู้ (ประมาณ 30 วินาที)</td><td>รอสักครู่ หรือกด <strong>Fast Forward Time</strong> ใน Packet Tracer</td></tr>
    <tr><td>รีสตาร์ท Switch แล้วการตั้งค่าพอร์ตหาย</td><td>ลืมบันทึก running-config</td><td><code>copy running-config startup-config</code> ทุกครั้งหลังตั้งค่าเสร็จ</td></tr>
  </tbody>
</table>

<div class="callout warn">
  <div class="callout-title">⚠️ กับดักยอดนิยมของนักเรียน</div>
  <ul>
    <li>พิมพ์คำสั่งใน <strong>Switch ผิดตัว</strong> (ดู hostname ใน Prompt ทุกครั้ง!)</li>
    <li>ตั้ง Trunk แค่ฝั่งเดียว แล้วอีกฝั่งเป็น access</li>
    <li>ลืม <code>no shutdown</code> ที่พอร์ต Router</li>
    <li>เสียบสายเข้าพอร์ตที่ไม่ได้ตั้งค่า เช่น ตั้ง Fa0/1 แต่เสียบ Fa0/2</li>
  </ul>
</div>

<div class="callout tip">
  <div class="callout-title">💡 เทคนิคแบ่งครึ่งปัญหา</div>
  <p>ping ทีละช่วง: PC → Gateway ตัวเอง → Gateway ของอีก VLAN → PC ปลายทาง ช่วงไหนเริ่มไม่ผ่าน ปัญหาอยู่ตรงนั้น วิธีนี้ช่วยหาจุดเสียได้เร็วมาก</p>
</div>

<div class="summary-box">
  <div class="callout-title">📌 สรุปท้ายบท</div>
  <ul>
    <li>คำสั่งหลัก: <code>show vlan brief</code>, <code>show interfaces trunk</code>, <code>show running-config</code>, <code>show ip interface brief</code>, <code>ping</code>, <code>ipconfig</code></li>
    <li>ไล่ปัญหาจากล่างขึ้นบน: สาย → VLAN/พอร์ต → Trunk → IP → Router</li>
    <li>VLAN เดียวกันข้าม Switch ไม่ได้ → ตรวจ Trunk และ VLAN บน Switch ตัวที่สอง</li>
    <li>ต่าง VLAN ไม่ได้ → ตรวจ Gateway, <code>no shutdown</code>, Subinterface</li>
    <li>ping ครั้งแรกข้าม Router timeout เพราะ ARP — เป็นเรื่องปกติ</li>
  </ul>
</div>
`
  },

  /* ===================================================================
   * บทที่ 8 : ทำแลบจริงใน Cisco Packet Tracer 9.0
   * =================================================================== */
  {
    id: 'l8',
    title: 'ทำแลบจริงใน Cisco Packet Tracer 9.0',
    subtitle: 'ลงมือสร้างเครือข่าย VLAN + Router-on-a-Stick ตั้งแต่ศูนย์',
    icon: '🧪',
    minutes: 30,
    html: `
<p class="lesson-lead">ได้เวลาเป็นวิศวกรเครือข่ายตัวจริง! บทนี้จะพาทำแลบใน <strong>Cisco Packet Tracer 9.0</strong> ตั้งแต่เปิดโปรแกรม วางอุปกรณ์ ต่อสาย ตั้งค่า จนถึง ping ข้าม VLAN ได้สำเร็จ ทำตามทีละขั้นได้เลย</p>

<h2>1. เตรียมตัวก่อนเริ่ม</h2>
<ol class="steps">
  <li><strong>ดาวน์โหลดโปรแกรม</strong> สมัครเรียนฟรีที่ <strong>Cisco Networking Academy (netacad.com)</strong> แล้วดาวน์โหลด Packet Tracer 9.0 ให้ตรงกับระบบปฏิบัติการ (Windows / macOS / Linux)</li>
  <li><strong>เข้าสู่ระบบ</strong> ครั้งแรกที่เปิดโปรแกรม จะต้อง Login ด้วยบัญชี <strong>Cisco Networking Academy</strong> (หรือบัญชี Skills for All) ที่สมัครไว้</li>
  <li><strong>เริ่มงานใหม่</strong> เลือก File &gt; New จะได้พื้นที่ทำงานว่าง ๆ (Logical Workspace)</li>
</ol>

<div class="callout info">
  <div class="callout-title">💡 รู้จักหน้าจอ Packet Tracer</div>
  <ul>
    <li><strong>พื้นที่ทำงาน (Workspace)</strong> ตรงกลาง สำหรับวางอุปกรณ์</li>
    <li><strong>กล่องเลือกอุปกรณ์ (Device-Type Selection)</strong> มุมซ้ายล่าง แบ่งเป็นหมวดหมู่</li>
    <li><strong>ปุ่ม Realtime / Simulation</strong> มุมขวาล่าง</li>
  </ul>
</div>

<h2>2. ตารางที่อยู่ (Addressing Table) ของแลบ</h2>
<table class="data-table">
  <thead>
    <tr><th>อุปกรณ์</th><th>พอร์ต</th><th>VLAN</th><th>IP Address</th><th>Subnet Mask</th><th>Default Gateway</th></tr>
  </thead>
  <tbody>
    <tr><td>R1 (2911)</td><td>G0/0.10</td><td><span class="badge v10">10 SALES</span></td><td>192.168.10.1</td><td>255.255.255.0</td><td>—</td></tr>
    <tr><td>R1 (2911)</td><td>G0/0.20</td><td><span class="badge v20">20 IT</span></td><td>192.168.20.1</td><td>255.255.255.0</td><td>—</td></tr>
    <tr><td>S1 (2960)</td><td>Gi0/1 → R1</td><td><span class="badge trunk">Trunk</span></td><td>—</td><td>—</td><td>—</td></tr>
    <tr><td>S1 (2960)</td><td>Gi0/2 → S2</td><td><span class="badge trunk">Trunk</span></td><td>—</td><td>—</td><td>—</td></tr>
    <tr><td>PC1</td><td>S1 Fa0/1</td><td><span class="badge v10">10 SALES</span></td><td>192.168.10.11</td><td>255.255.255.0</td><td>192.168.10.1</td></tr>
    <tr><td>PC2</td><td>S1 Fa0/13</td><td><span class="badge v20">20 IT</span></td><td>192.168.20.11</td><td>255.255.255.0</td><td>192.168.20.1</td></tr>
    <tr><td>PC3</td><td>S2 Fa0/1</td><td><span class="badge v10">10 SALES</span></td><td>192.168.10.12</td><td>255.255.255.0</td><td>192.168.10.1</td></tr>
    <tr><td>PC4</td><td>S2 Fa0/13</td><td><span class="badge v20">20 IT</span></td><td>192.168.20.12</td><td>255.255.255.0</td><td>192.168.20.1</td></tr>
  </tbody>
</table>
<div class="callout tip">
  <div class="callout-title">💡 จำง่าย ๆ</div>
  <p>เลข VLAN = เลขชุดที่ 3 ของ IP (VLAN <strong>10</strong> → 192.168.<strong>10</strong>.x) และ Gateway ลงท้ายด้วย <strong>.1</strong> เสมอ</p>
</div>

<h2>3. วางอุปกรณ์</h2>
<ol class="steps">
  <li><strong>วาง Switch</strong> คลิกหมวด <strong>Network Devices</strong> &gt; <strong>Switches</strong> &gt; ลาก <strong>2960</strong> (2960-24TT) มาวาง 2 ตัว</li>
  <li><strong>วาง Router</strong> คลิก <strong>Network Devices</strong> &gt; <strong>Routers</strong> &gt; ลาก <strong>2911</strong> มาวาง 1 ตัว</li>
  <li><strong>วาง PC</strong> คลิก <strong>End Devices</strong> &gt; <strong>PC</strong> ลากมาวาง 4 เครื่อง</li>
  <li><strong>ตั้งชื่อป้าย</strong> คลิกที่ชื่อใต้อุปกรณ์เพื่อแก้เป็น S1, S2, R1, PC1–PC4 (ชื่อป้ายนี้ไม่ใช่ hostname ต้องตั้ง hostname ใน CLI แยกต่างหาก)</li>
</ol>

<h2>4. ต่อสาย</h2>
<ol class="steps">
  <li><strong>เลือกหมวด Connections</strong> (ไอคอน <strong>รูปสายฟ้า ⚡</strong>) ที่กล่องเลือกอุปกรณ์</li>
  <li><strong>เลือก Copper Straight-Through</strong> (เส้นสีดำทึบ) คลิก PC1 เลือก <strong>FastEthernet0</strong> แล้วคลิก S1 เลือก <strong>FastEthernet0/1</strong></li>
  <li><strong>ต่อ PC ที่เหลือ</strong> ตามตาราง: PC2 → S1 Fa0/13, PC3 → S2 Fa0/1, PC4 → S2 Fa0/13</li>
  <li><strong>ต่อ S1 → R1</strong> ด้วย Copper Straight-Through: S1 <strong>GigabitEthernet0/1</strong> → R1 <strong>GigabitEthernet0/0</strong></li>
  <li><strong>ต่อ S1 → S2</strong> S1 <strong>GigabitEthernet0/2</strong> → S2 <strong>GigabitEthernet0/1</strong></li>
</ol>
<table class="data-table">
  <thead>
    <tr><th>ประเภทสาย</th><th>ใช้ต่อ</th><th>หมายเหตุ</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Copper Straight-Through</strong> (เส้นทึบ)</td><td>ต่างชนิดกัน: PC ↔ Switch, Switch ↔ Router</td><td>สายที่ใช้มากที่สุดในแลบนี้</td></tr>
    <tr><td><strong>Copper Cross-Over</strong> (เส้นประ)</td><td>ชนิดเดียวกัน: Switch ↔ Switch, PC ↔ PC, PC ↔ Router</td><td>Switch 2960 รองรับ <strong>Auto-MDIX</strong> จึงใช้ Straight-Through ต่อ Switch ↔ Switch ได้</td></tr>
    <tr><td><strong>Console</strong> (สีฟ้า)</td><td>PC (RS-232) ↔ พอร์ต Console ของอุปกรณ์</td><td>ใช้ตั้งค่าแบบอุปกรณ์จริง ในแลบนี้ใช้แท็บ CLI แทนได้</td></tr>
    <tr><td><strong>Automatically Choose Connection Type</strong> (สายฟ้าสีส้ม)</td><td>ให้โปรแกรมเลือกให้</td><td>สะดวก แต่ควรฝึกเลือกเองเพื่อความเข้าใจ</td></tr>
  </tbody>
</table>

<h3>สีของไฟลิงก์ (Link Lights)</h3>
<div class="grid-3">
  <div class="card-mini"><h4>🟢 เขียว</h4><p>ลิงก์ทำงานปกติ พร้อมส่งข้อมูล</p></div>
  <div class="card-mini"><h4>🟠 ส้ม/เหลือง (Amber)</h4><p>พอร์ตกำลังเตรียมตัว (Spanning Tree กำลังเรียนรู้ ~30 วินาที) รอสักครู่หรือกด <strong>Fast Forward Time</strong></p></div>
  <div class="card-mini"><h4>🔴 แดง</h4><p>ลิงก์ไม่ทำงาน: พอร์ตถูก shutdown (เช่น พอร์ต Router ที่ยังไม่ได้ <code>no shutdown</code>) หรือใช้สายผิดประเภท</p></div>
</div>
<div class="callout info">
  <div class="callout-title">💡 ไฟแดงฝั่ง Router เป็นเรื่องปกติ</div>
  <p>พอร์ตของ Router 2911 <strong>ปิดอยู่เป็นค่าเริ่มต้น</strong> หลังต่อสายจะเห็นไฟแดง เมื่อเราสั่ง <code>no shutdown</code> ใน CLI ไฟจะเปลี่ยนเป็นสีเขียว</p>
</div>

<h2>5. ตั้งค่าอุปกรณ์ผ่านแท็บ CLI</h2>
<p><strong>คลิกที่อุปกรณ์</strong> (เช่น S1) จะมีหน้าต่างขึ้นมา เลือกแท็บ <strong>CLI</strong> กด <span class="kbd">Enter</span> 1 ครั้งเพื่อเริ่ม (ถ้าถาม <code>Would you like to enter the initial configuration dialog? [yes/no]:</code> บน Router ให้ตอบ <code>no</code>)</p>

<div class="code-block"><div class="code-title">S1 — CLI</div><pre><code><span class="prompt">Switch&gt;</span><span class="cmd">enable</span>
<span class="prompt">Switch#</span><span class="cmd">configure terminal</span>
<span class="prompt">Switch(config)#</span><span class="cmd">hostname S1</span>
<span class="prompt">S1(config)#</span><span class="cmd">vlan 10</span>
<span class="prompt">S1(config-vlan)#</span><span class="cmd">name SALES</span>
<span class="prompt">S1(config-vlan)#</span><span class="cmd">vlan 20</span>
<span class="prompt">S1(config-vlan)#</span><span class="cmd">name IT</span>
<span class="prompt">S1(config-vlan)#</span><span class="cmd">exit</span>
<span class="prompt">S1(config)#</span><span class="cmd">interface fa0/1</span>
<span class="prompt">S1(config-if)#</span><span class="cmd">switchport mode access</span>
<span class="prompt">S1(config-if)#</span><span class="cmd">switchport access vlan 10</span>
<span class="prompt">S1(config-if)#</span><span class="cmd">interface fa0/13</span>
<span class="prompt">S1(config-if)#</span><span class="cmd">switchport mode access</span>
<span class="prompt">S1(config-if)#</span><span class="cmd">switchport access vlan 20</span>
<span class="prompt">S1(config-if)#</span><span class="cmd">interface range gi0/1 - 2</span>
<span class="prompt">S1(config-if-range)#</span><span class="cmd">switchport mode trunk</span>
<span class="prompt">S1(config-if-range)#</span><span class="cmd">end</span>
<span class="prompt">S1#</span><span class="cmd">copy running-config startup-config</span>
<span class="cmt">! Gi0/1 ไป R1 และ Gi0/2 ไป S2 เป็น Trunk ทั้งคู่</span></code></pre></div>

<div class="code-block"><div class="code-title">S2 — CLI</div><pre><code><span class="prompt">Switch&gt;</span><span class="cmd">enable</span>
<span class="prompt">Switch#</span><span class="cmd">configure terminal</span>
<span class="prompt">Switch(config)#</span><span class="cmd">hostname S2</span>
<span class="prompt">S2(config)#</span><span class="cmd">vlan 10</span>
<span class="prompt">S2(config-vlan)#</span><span class="cmd">name SALES</span>
<span class="prompt">S2(config-vlan)#</span><span class="cmd">vlan 20</span>
<span class="prompt">S2(config-vlan)#</span><span class="cmd">name IT</span>
<span class="prompt">S2(config-vlan)#</span><span class="cmd">exit</span>
<span class="prompt">S2(config)#</span><span class="cmd">interface fa0/1</span>
<span class="prompt">S2(config-if)#</span><span class="cmd">switchport mode access</span>
<span class="prompt">S2(config-if)#</span><span class="cmd">switchport access vlan 10</span>
<span class="prompt">S2(config-if)#</span><span class="cmd">interface fa0/13</span>
<span class="prompt">S2(config-if)#</span><span class="cmd">switchport mode access</span>
<span class="prompt">S2(config-if)#</span><span class="cmd">switchport access vlan 20</span>
<span class="prompt">S2(config-if)#</span><span class="cmd">interface gi0/1</span>
<span class="prompt">S2(config-if)#</span><span class="cmd">switchport mode trunk</span>
<span class="prompt">S2(config-if)#</span><span class="cmd">end</span>
<span class="prompt">S2#</span><span class="cmd">copy running-config startup-config</span></code></pre></div>

<div class="code-block"><div class="code-title">R1 — CLI</div><pre><code><span class="out">Would you like to enter the initial configuration dialog? [yes/no]: </span><span class="cmd">no</span>
<span class="prompt">Router&gt;</span><span class="cmd">enable</span>
<span class="prompt">Router#</span><span class="cmd">configure terminal</span>
<span class="prompt">Router(config)#</span><span class="cmd">hostname R1</span>
<span class="prompt">R1(config)#</span><span class="cmd">interface g0/0</span>
<span class="prompt">R1(config-if)#</span><span class="cmd">no shutdown</span>
<span class="prompt">R1(config-if)#</span><span class="cmd">interface g0/0.10</span>
<span class="prompt">R1(config-subif)#</span><span class="cmd">encapsulation dot1Q 10</span>
<span class="prompt">R1(config-subif)#</span><span class="cmd">ip address 192.168.10.1 255.255.255.0</span>
<span class="prompt">R1(config-subif)#</span><span class="cmd">interface g0/0.20</span>
<span class="prompt">R1(config-subif)#</span><span class="cmd">encapsulation dot1Q 20</span>
<span class="prompt">R1(config-subif)#</span><span class="cmd">ip address 192.168.20.1 255.255.255.0</span>
<span class="prompt">R1(config-subif)#</span><span class="cmd">end</span>
<span class="prompt">R1#</span><span class="cmd">copy running-config startup-config</span></code></pre></div>

<div class="callout tip">
  <div class="callout-title">💡 ประหยัดเวลา</div>
  <p>ในแท็บ CLI ของ Packet Tracer สามารถ <strong>คัดลอก (Copy) และวาง (Paste)</strong> คำสั่งได้ทีละหลายบรรทัด แต่สำหรับการเรียนครั้งแรก แนะนำให้ <strong>พิมพ์เอง</strong> เพื่อให้จำคำสั่งและเข้าใจแต่ละโหมด</p>
</div>

<h2>6. ตั้งค่า IP ให้ PC</h2>
<ol class="steps">
  <li><strong>คลิก PC1</strong> แล้วเลือกแท็บ <strong>Desktop</strong></li>
  <li><strong>เปิด IP Configuration</strong> เลือก <strong>Static</strong></li>
  <li><strong>กรอกข้อมูล</strong> IPv4 Address: <code>192.168.10.11</code>, Subnet Mask: <code>255.255.255.0</code>, Default Gateway: <code>192.168.10.1</code></li>
  <li><strong>ทำซ้ำ</strong> กับ PC2–PC4 ตามตารางที่อยู่ (ปิดหน้าต่างได้เลย ระบบบันทึกให้อัตโนมัติ)</li>
</ol>

<h2>7. ทดสอบด้วย ping</h2>
<p>คลิก PC1 &gt; แท็บ <strong>Desktop</strong> &gt; <strong>Command Prompt</strong> แล้วทดสอบตามลำดับ</p>
<table class="data-table">
  <thead>
    <tr><th>ทดสอบ</th><th>คำสั่งบน PC1</th><th>ผลที่คาดหวัง</th><th>พิสูจน์อะไร</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><code>ping 192.168.10.12</code> (PC3)</td><td>✅ Reply</td><td>VLAN 10 ข้าม Switch ผ่าน Trunk ได้</td></tr>
    <tr><td>2</td><td><code>ping 192.168.10.1</code> (Gateway)</td><td>✅ Reply</td><td>Trunk S1 ↔ R1 และ Subinterface .10 ทำงาน</td></tr>
    <tr><td>3</td><td><code>ping 192.168.20.11</code> (PC2)</td><td>✅ Reply (ครั้งแรกอาจ timeout)</td><td>Inter-VLAN Routing ทำงาน</td></tr>
    <tr><td>4</td><td><code>ping 192.168.20.12</code> (PC4)</td><td>✅ Reply</td><td>ข้ามทั้ง VLAN และข้าม Switch ได้ครบ 🎉</td></tr>
  </tbody>
</table>

<h2>8. Realtime vs Simulation Mode</h2>
<div class="grid-2">
  <div class="card-mini"><h4>⏱️ Realtime Mode</h4><p>เครือข่ายทำงานแบบเวลาจริง ping แล้วได้ผลทันที เหมาะสำหรับตั้งค่าและทดสอบทั่วไป</p></div>
  <div class="card-mini"><h4>🎬 Simulation Mode</h4><p>ดูการเดินทางของข้อมูลทีละขั้นเป็น <strong>รูปซองจดหมาย (PDU)</strong> กด <strong>Play</strong> หรือ <strong>Capture/Forward</strong> แล้วคลิกที่ซองเพื่อดูรายละเอียดแต่ละ Layer — เห็น <strong>Tag 802.1Q</strong> บน Trunk ได้ด้วย!</p></div>
</div>
<ol class="steps">
  <li><strong>สลับไป Simulation</strong> คลิกปุ่ม Simulation ที่มุมขวาล่าง (จะเห็น Event List)</li>
  <li><strong>กรองโปรโตคอล</strong> ที่ Edit Filters เลือกให้แสดงเฉพาะ <strong>ICMP</strong> (และ ARP) จะได้ดูง่าย</li>
  <li><strong>สร้าง PDU</strong> ใช้ปุ่ม <strong>Add Simple PDU</strong> (รูปซองจดหมายปิด) คลิก PC1 แล้วคลิก PC2</li>
  <li><strong>เล่นแอนิเมชัน</strong> กด Play ▶ ดูซองวิ่งจาก PC1 → S1 → R1 → S1 → PC2</li>
  <li><strong>คลิกที่ซอง</strong> เปิดดู OSI Model / Inbound-Outbound PDU Details สังเกตฟิลด์ 802.1Q ระหว่าง S1 กับ R1</li>
</ol>

<h2>9. บันทึกงาน</h2>
<ul>
  <li>เลือก <strong>File &gt; Save As</strong> แล้วตั้งชื่อ เช่น <code>VLAN_Lab_M4_ชื่อนักเรียน.pkt</code></li>
  <li>ไฟล์ Packet Tracer มีนามสกุล <strong>.pkt</strong> เปิดได้ด้วย Packet Tracer เวอร์ชันเดียวกันหรือใหม่กว่า</li>
  <li>อย่าลืม <code>copy running-config startup-config</code> ในอุปกรณ์ทุกตัวก่อนบันทึกไฟล์ เพื่อให้ config ยังอยู่หลังจากเปิดไฟล์ใหม่หรือรีสตาร์ทอุปกรณ์</li>
</ul>

<div class="callout warn">
  <div class="callout-title">⚠️ เช็กลิสต์ก่อนส่งงาน</div>
  <ul>
    <li>ไฟลิงก์ทุกเส้นเป็นสีเขียว</li>
    <li><code>show vlan brief</code> บน S1 และ S2 มี VLAN 10 และ 20 พร้อมพอร์ตถูกต้อง</li>
    <li><code>show interfaces trunk</code> บน S1 เห็น Gi0/1 และ Gi0/2 เป็น trunking</li>
    <li><code>show ip interface brief</code> บน R1 เห็น G0/0, G0/0.10, G0/0.20 เป็น up/up</li>
    <li>PC1 ping PC2, PC3, PC4 ได้ทั้งหมด</li>
  </ul>
</div>

<div class="summary-box">
  <div class="callout-title">📌 สรุปท้ายบท</div>
  <ul>
    <li>Login ด้วยบัญชี Cisco Networking Academy / Skills for All ก่อนใช้งาน Packet Tracer 9.0</li>
    <li>อุปกรณ์: Network Devices &gt; Switches &gt; 2960, Routers &gt; 2911, End Devices &gt; PC</li>
    <li>ต่อสายด้วย Connections (⚡) &gt; Copper Straight-Through — ไฟเขียว = พร้อม, ส้ม = รอ, แดง = ลิงก์ล่ม</li>
    <li>ตั้งค่าอุปกรณ์ที่แท็บ <strong>CLI</strong>, ตั้ง IP ของ PC ที่ <strong>Desktop &gt; IP Configuration</strong>, ทดสอบที่ <strong>Command Prompt</strong></li>
    <li>Simulation Mode ใช้ดูการเดินทางของ PDU (ซองจดหมาย) ทีละขั้น</li>
    <li>บันทึกงานเป็นไฟล์ <strong>.pkt</strong></li>
  </ul>
</div>
`
  }
];
