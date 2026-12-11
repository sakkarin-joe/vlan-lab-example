/*
 * quiz-bank.js — คลังข้อสอบ VLAN พื้นฐาน (ม.4)
 * Plain script: กำหนด window.QUIZ_BANK (ไม่ใช่ ES module)
 * type 'mc'  : answer = index (0-based) ของ choices
 * type 'cmd' : answers = รายการคำตอบที่ยอมรับ (ตัวพิมพ์เล็ก, เว้นวรรคเดียว)
 */
window.QUIZ_BANK = [
  {
    type: 'mc',
    q: 'โรงเรียนมี Switch ตัวเดียวแต่ใช้ร่วมกันหลายแผนก การสร้าง VLAN ช่วยแก้ปัญหาใดได้มากที่สุด',
    choices: [
      'ทำให้สาย UTP ส่งข้อมูลได้ไกลขึ้น',
      'แบ่ง Broadcast Domain ให้เล็กลง ลด Broadcast และแยกกลุ่มผู้ใช้',
      'ทำให้ PC ไม่ต้องมี IP Address',
      'เปลี่ยน Switch ให้กลายเป็น Router'
    ],
    answer: 1,
    explain: 'VLAN แบ่ง Switch เป็นหลาย Broadcast Domain (1 VLAN = 1 Broadcast Domain) ทำให้ Broadcast ไม่กระจายไปทุกเครื่อง เพิ่มประสิทธิภาพและความปลอดภัย'
  },
  {
    type: 'mc',
    q: 'Switch 2960 ที่เพิ่งแกะกล่องและยังไม่ได้ตั้งค่าใด ๆ ทุกพอร์ตจะอยู่ใน VLAN ใด',
    choices: ['VLAN 0', 'VLAN 10', 'VLAN 1002', 'VLAN 1'],
    answer: 3,
    explain: 'VLAN 1 คือ Default VLAN ทุกพอร์ตอยู่ใน VLAN 1 ตั้งแต่แรก และ VLAN 1 ลบหรือเปลี่ยนชื่อไม่ได้'
  },
  {
    type: 'mc',
    q: 'อุปกรณ์ใดต่อไปนี้ "แบ่ง Broadcast Domain" ได้',
    choices: [
      'Router',
      'Hub',
      'Switch ที่ยังไม่ได้สร้าง VLAN',
      'สาย Straight-Through'
    ],
    answer: 0,
    explain: 'Router ไม่ส่งต่อ Broadcast ข้ามพอร์ต จึงแบ่ง Broadcast Domain ได้ ส่วน Switch ที่ไม่มี VLAN ทุกพอร์ตยังอยู่ Broadcast Domain เดียวกัน (VLAN 1)'
  },
  {
    type: 'mc',
    q: 'VLAN ในช่วง "Normal Range" ที่ผู้ใช้สร้าง ลบ และตั้งชื่อได้ตามปกติ คือช่วงใด',
    choices: ['1 – 4094', '1006 – 4094', '2 – 1001', '0 – 4095'],
    answer: 2,
    explain: 'Normal Range คือ VLAN 2–1001 (VLAN 1 เป็น Default ลบไม่ได้, 1002–1005 สงวนไว้, 1006–4094 คือ Extended Range)'
  },
  {
    type: 'mc',
    q: 'ข้อมูลการสร้าง VLAN (หมายเลขและชื่อ VLAN ช่วง Normal Range) บน Switch ถูกเก็บไว้ที่ใด',
    choices: [
      'running-config ใน RAM',
      'ไฟล์ vlan.dat ใน Flash',
      'startup-config ใน NVRAM',
      'ตาราง MAC Address Table'
    ],
    answer: 1,
    explain: 'VLAN ถูกเก็บในไฟล์ vlan.dat บน flash ไม่ใช่ใน running-config ถ้าจะล้าง Switch ให้เหมือนใหม่ต้อง delete vlan.dat และ erase startup-config'
  },
  {
    type: 'mc',
    q: 'Prompt "S1(config)#" แสดงว่าขณะนี้อยู่ในโหมดใด',
    choices: [
      'User EXEC',
      'Privileged EXEC',
      'Interface Configuration',
      'Global Configuration'
    ],
    answer: 3,
    explain: '(config)# คือ Global Configuration เข้าด้วย configure terminal จากโหมด Privileged EXEC (#) ใช้ตั้งค่าทั้งเครื่อง เช่น hostname, vlan'
  },
  {
    type: 'mc',
    q: 'ข้อใดอธิบาย Access Port ได้ถูกต้อง',
    choices: [
      'เป็นสมาชิก VLAN เดียว ใช้ต่อกับ PC และส่ง Frame แบบไม่มี Tag',
      'ส่งได้หลาย VLAN และติด Tag 802.1Q ทุก Frame',
      'ใช้ต่อ Switch กับ Switch เท่านั้น',
      'เป็นพอร์ตที่ถูกปิด (shutdown) ไว้เสมอ'
    ],
    answer: 0,
    explain: 'Access Port อยู่ใน VLAN เดียว ใช้ต่ออุปกรณ์ปลายทาง เช่น PC/Printer และ Frame ไม่มี Tag เพราะ PC ทั่วไปไม่เข้าใจ Tag'
  },
  {
    type: 'mc',
    q: 'ถ้าต้องการเชื่อม Switch S1 กับ S2 ให้ส่งข้อมูลของ VLAN 10 และ VLAN 20 ผ่านสายเส้นเดียว ต้องตั้งพอร์ตที่เชื่อมกันเป็นแบบใด',
    choices: [
      'Access Port ของ VLAN 10',
      'Access Port ของ VLAN 1',
      'Trunk Port',
      'Console Port'
    ],
    answer: 2,
    explain: 'Trunk Port ส่งข้อมูลได้หลาย VLAN ในสายเดียว โดยติด Tag 802.1Q เพื่อบอกว่า Frame นั้นเป็นของ VLAN ใด'
  },
  {
    type: 'mc',
    q: 'มาตรฐาน IEEE 802.1Q แทรก Tag ขนาดเท่าใดเข้าไปใน Ethernet Frame',
    choices: ['2 ไบต์', '4 ไบต์', '8 ไบต์', '12 ไบต์'],
    answer: 1,
    explain: '802.1Q แทรก Tag 4 ไบต์ (32 บิต) ไว้ระหว่าง Source MAC กับ Type ประกอบด้วย TPID 16 บิต, PCP 3 บิต, DEI 1 บิต และ VLAN ID 12 บิต'
  },
  {
    type: 'mc',
    q: 'ใน Tag 802.1Q ฟิลด์ TPID มีค่าเท่าใด ซึ่งใช้บอกว่า Frame นี้มี Tag',
    choices: ['0x0800', '0x0806', '0x86DD', '0x8100'],
    answer: 3,
    explain: 'TPID = 0x8100 เสมอ เป็นตัวบอก Switch ว่า Frame นี้มี Tag 802.1Q (0x0800 คือ IPv4, 0x0806 คือ ARP, 0x86DD คือ IPv6)'
  },
  {
    type: 'mc',
    q: 'Native VLAN บน Trunk มีลักษณะพิเศษอย่างไร',
    choices: [
      'Frame ของ Native VLAN ถูกส่งแบบไม่ติด Tag',
      'Frame ของ Native VLAN ถูกติด Tag 2 ชั้น',
      'Native VLAN ใช้ได้เฉพาะ Router',
      'Native VLAN ต้องเป็น VLAN 1 เสมอ เปลี่ยนไม่ได้'
    ],
    answer: 0,
    explain: 'Native VLAN วิ่งบน Trunk แบบไม่ติด Tag (untagged) ค่าเริ่มต้นคือ VLAN 1 แต่เปลี่ยนได้ด้วย switchport trunk native vlan 99 และต้องตรงกันทั้งสองฝั่ง'
  },
  {
    type: 'mc',
    q: 'จากผลลัพธ์ต่อไปนี้ PC ที่เสียบอยู่ที่พอร์ต Fa0/3 อยู่ใน VLAN ใด\n\nS1#show vlan brief\nVLAN Name      Status    Ports\n---- --------- --------- --------------\n1    default   active    Fa0/3, Gig0/2\n10   SALES     active    Fa0/1, Fa0/2\n20   IT        active    Fa0/4',
    choices: ['VLAN 10', 'VLAN 20', 'VLAN 1', 'ไม่อยู่ใน VLAN ใดเลย'],
    answer: 2,
    explain: 'Fa0/3 อยู่ในบรรทัดของ VLAN 1 (default) แปลว่ายังไม่ได้ย้ายพอร์ตไป VLAN อื่น เป็นสาเหตุยอดนิยมที่ทำให้ ping ไม่ผ่าน'
  },
  {
    type: 'mc',
    q: 'หลังจากตั้ง Gi0/1 เป็น Trunk แล้ว นักเรียนพบว่า Gig0/1 หายไปจากผลลัพธ์ show vlan brief เพราะเหตุใด',
    choices: [
      'พอร์ต Gi0/1 เสียแล้ว',
      'ต้องสั่ง no shutdown ก่อนจึงจะแสดง',
      'VLAN 1 ถูกลบไปแล้ว',
      'show vlan brief แสดงเฉพาะพอร์ต Access ส่วนพอร์ต Trunk ต้องดูด้วย show interfaces trunk'
    ],
    answer: 3,
    explain: 'ตาราง show vlan brief แสดงเฉพาะพอร์ต Access เท่านั้น พอร์ต Trunk เป็นของหลาย VLAN จึงไม่แสดง ให้ตรวจด้วย show interfaces trunk'
  },
  {
    type: 'mc',
    q: 'Console ของ S1 แสดงข้อความต่อไปนี้ซ้ำ ๆ ข้อใดคือวิธีแก้ที่ถูกต้อง\n\n%CDP-4-NATIVE_VLAN_MISMATCH: Native VLAN mismatch discovered on GigabitEthernet0/1 (99), with S2 GigabitEthernet0/1 (1).',
    choices: [
      'เปลี่ยนสายเป็น Cross-Over',
      'ตั้ง switchport trunk native vlan 99 ที่ Gi0/1 ของ S2 ให้ตรงกับ S1',
      'ลบ VLAN 99 ออกจาก S1',
      'สั่ง shutdown ที่ Gi0/1 ของ S1'
    ],
    answer: 1,
    explain: 'S1 ใช้ Native VLAN 99 แต่ S2 ยังเป็น 1 ต้องตั้ง Native VLAN ให้ตรงกันทั้งสองฝั่งของ Trunk'
  },
  {
    type: 'mc',
    q: 'นักเรียนพิมพ์คำสั่ง switchport trunk encapsulation dot1q บน Switch 2960 แล้วขึ้น % Invalid input detected เพราะเหตุใด',
    choices: [
      'Switch 2960 รองรับแค่ 802.1Q อย่างเดียว จึงไม่มีคำสั่งนี้ (ใช้กับ 3560/3650)',
      'ต้องพิมพ์ dot1Q ด้วยตัว Q ใหญ่',
      'ต้องสั่งในโหมด Global Configuration',
      'ต้องสร้าง VLAN 1 ก่อน'
    ],
    answer: 0,
    explain: '2960 รองรับ 802.1Q อย่างเดียว ไม่ต้องเลือก encapsulation ใช้แค่ switchport mode trunk ได้เลย คำสั่ง encapsulation มีบน Switch ที่รองรับ ISL ด้วย เช่น 3560/3650'
  },
  {
    type: 'mc',
    q: 'PC1 (VLAN 10) และ PC3 (VLAN 10) อยู่คนละ Switch ping กันไม่ผ่าน ตรวจแล้ว Trunk ระหว่าง S1 กับ S2 ทำงานปกติ (trunking) แต่ show vlan brief บน S2 ไม่มี VLAN 10 สาเหตุคืออะไร',
    choices: [
      'PC3 ไม่ได้ตั้ง Default Gateway',
      'Router ยังไม่ได้ no shutdown',
      'ต้องใช้สาย Console แทน',
      'S2 ยังไม่ได้สร้าง VLAN 10 ทำให้ Frame ของ VLAN 10 ถูกทิ้ง'
    ],
    answer: 3,
    explain: 'VLAN ต้องถูกสร้างบน Switch ทุกตัวที่ข้อมูลวิ่งผ่าน ถ้า S2 ไม่มี VLAN 10 ก็จะไม่ส่ง Frame ของ VLAN 10 ต่อ แก้โดยสร้าง vlan 10 บน S2 และกำหนดพอร์ตของ PC3 เข้า VLAN 10'
  },
  {
    type: 'mc',
    q: 'ในการทำ Router-on-a-Stick คำสั่งใดใช้บอกว่า Subinterface G0/0.20 รับส่งข้อมูลของ VLAN 20',
    choices: [
      'switchport access vlan 20',
      'vlan 20',
      'ip address vlan 20',
      'encapsulation dot1Q 20'
    ],
    answer: 3,
    explain: 'ใน R1(config-subif)# ใช้ encapsulation dot1Q 20 เพื่อผูก Subinterface กับ VLAN 20 และต้องสั่งก่อนใส่ ip address'
  },
  {
    type: 'mc',
    q: 'PC ใน VLAN 10 ใช้ IP 192.168.10.11/24 และ Router มี Subinterface G0/0.10 = 192.168.10.1, G0/0.20 = 192.168.20.1 PC เครื่องนี้ควรตั้ง Default Gateway เป็นค่าใด',
    choices: ['192.168.20.1', '192.168.10.1', '192.168.10.255', '255.255.255.0'],
    answer: 1,
    explain: 'Default Gateway ต้องเป็น IP ของ Router ที่อยู่ใน Subnet/VLAN เดียวกับ PC คือ G0/0.10 = 192.168.10.1'
  },
  {
    type: 'mc',
    q: 'ในโครงสร้าง Router-on-a-Stick พอร์ตของ Switch ที่ต่อกับ Router ต้องตั้งค่าเป็นแบบใด',
    choices: [
      'Access Port ของ VLAN 10',
      'Access Port ของ VLAN 1',
      'Trunk Port',
      'ปิดไว้ด้วย shutdown'
    ],
    answer: 2,
    explain: 'สายเส้นเดียวระหว่าง Switch กับ Router ต้องขนข้อมูลหลาย VLAN จึงต้องเป็น Trunk (switchport mode trunk) และ Router ไม่ใช้ DTP จึงต้องตั้งเอง'
  },
  {
    type: 'mc',
    q: 'จากผลลัพธ์ต่อไปนี้ เหตุใด PC ทุกเครื่องจึง ping Default Gateway ไม่ผ่าน\n\nR1#show ip interface brief\nInterface              IP-Address      OK? Method Status                Protocol\nGigabitEthernet0/0     unassigned      YES unset  administratively down down\nGigabitEthernet0/0.10  192.168.10.1    YES manual administratively down down\nGigabitEthernet0/0.20  192.168.20.1    YES manual administratively down down',
    choices: [
      'Subinterface ไม่มี IP Address',
      'พอร์ต G0/0 ยังไม่ได้สั่ง no shutdown',
      'ต้องใส่ IP ที่ G0/0 ด้วย',
      'Router 2911 ไม่รองรับ Subinterface'
    ],
    answer: 1,
    explain: 'administratively down แปลว่าพอร์ตถูกปิด (พอร์ต Router ปิดเป็นค่าเริ่มต้น) ต้องเข้า interface g0/0 แล้วสั่ง no shutdown Subinterface ทั้งหมดจะ up ตาม'
  },
  {
    type: 'mc',
    q: 'PC1 (VLAN 10) ping PC2 (VLAN 20) ผ่าน Router ครั้งแรกได้ผลดังนี้ ควรสรุปอย่างไร\n\nRequest timed out.\nReply from 192.168.20.11: bytes=32 time<1ms TTL=127\nReply from 192.168.20.11: bytes=32 time<1ms TTL=127\nReply from 192.168.20.11: bytes=32 time<1ms TTL=127',
    choices: [
      'Trunk เสีย ต้องตั้งใหม่',
      'Native VLAN ไม่ตรงกัน',
      'PC2 ตั้ง Subnet Mask ผิด',
      'ปกติ ครั้งแรก timeout เพราะต้องรอ ARP หา MAC Address ก่อน'
    ],
    answer: 3,
    explain: 'Packet แรกหมดเวลาระหว่างรอ ARP เป็นเรื่องปกติ ครั้งต่อไปจะผ่านทั้งหมด และ TTL=127 แสดงว่าผ่าน Router มา 1 ตัว (Inter-VLAN Routing ทำงาน)'
  },
  {
    type: 'mc',
    q: 'ใน Cisco Packet Tracer ต้องการต่อ PC เข้ากับ Switch 2960 ควรเลือกสายชนิดใด',
    choices: [
      'Copper Straight-Through',
      'Console',
      'Fiber',
      'Serial DCE'
    ],
    answer: 0,
    explain: 'PC กับ Switch เป็นอุปกรณ์ต่างชนิดกัน ใช้ Copper Straight-Through (เส้นสีดำทึบ) ในหมวด Connections (ไอคอนสายฟ้า)'
  },
  {
    type: 'mc',
    q: 'ใน Packet Tracer หลังต่อสาย PC เข้า Switch ไฟลิงก์เป็นสีส้ม (Amber) สักพัก หมายความว่าอย่างไร',
    choices: [
      'สายเสีย ต้องเปลี่ยนสายใหม่',
      'พอร์ตถูก shutdown',
      'พอร์ตกำลังเตรียมตัว (Spanning Tree กำลังเรียนรู้) รอสักครู่จะเป็นสีเขียว',
      'PC ยังไม่ได้ตั้ง IP'
    ],
    answer: 2,
    explain: 'สีส้มคือพอร์ตอยู่ระหว่าง Spanning Tree listening/learning ประมาณ 30 วินาที รอหรือกด Fast Forward Time ได้ ส่วนสีแดงคือลิงก์ไม่ทำงาน'
  },
  {
    type: 'mc',
    q: 'ใน Packet Tracer ต้องการตั้ง IP Address, Subnet Mask และ Default Gateway ให้ PC ต้องไปที่เมนูใด',
    choices: [
      'แท็บ CLI',
      'แท็บ Physical',
      'แท็บ Config > Global > Settings เท่านั้น',
      'แท็บ Desktop > IP Configuration'
    ],
    answer: 3,
    explain: 'คลิก PC > แท็บ Desktop > IP Configuration เลือก Static แล้วกรอก IP, Mask, Gateway และใช้ Desktop > Command Prompt สำหรับ ping/ipconfig'
  },

  /* ---------------- คำถามแบบพิมพ์คำสั่ง (cmd) ---------------- */
  {
    type: 'cmd',
    q: 'พิมพ์คำสั่งเพื่อสร้าง VLAN หมายเลข 10',
    prompt: 'S1(config)#',
    answers: ['vlan 10'],
    explain: 'คำสั่ง vlan 10 ในโหมด Global Configuration จะสร้าง VLAN 10 และพาเข้าสู่โหมด S1(config-vlan)# เพื่อตั้งชื่อต่อด้วย name'
  },
  {
    type: 'cmd',
    q: 'พิมพ์คำสั่งเพื่อบังคับให้พอร์ตนี้เป็น Access Port',
    prompt: 'S1(config-if)#',
    answers: [
      'switchport mode access',
      'switchport mode acc',
      'switchport mo access',
      'switchport mo acc',
      'sw mode access',
      'sw mode acc',
      'sw mo access',
      'sw mo acc',
      'switch mode access',
      'switchport m access',
      'sw m acc'
    ],
    explain: 'switchport mode access ทำให้พอร์ตเป็น Access ถาวร ไม่เจรจา DTP ย่อเป็น sw mo acc ได้'
  },
  {
    type: 'cmd',
    q: 'พิมพ์คำสั่งเพื่อกำหนดให้พอร์ตนี้เป็นสมาชิกของ VLAN 10',
    prompt: 'S1(config-if)#',
    answers: [
      'switchport access vlan 10',
      'switchport acc vlan 10',
      'switchport access vl 10',
      'switchport acc vl 10',
      'sw access vlan 10',
      'sw acc vlan 10',
      'sw access vl 10',
      'sw acc vl 10',
      'switch access vlan 10'
    ],
    explain: 'switchport access vlan 10 ย้ายพอร์ต Access นี้ไปอยู่ VLAN 10 (ถ้ายังไม่มี VLAN 10 Switch จะสร้างให้อัตโนมัติ)'
  },
  {
    type: 'cmd',
    q: 'พิมพ์คำสั่งเพื่อตั้งพอร์ต Gi0/1 ที่ต่อกับ Switch อีกตัวให้เป็น Trunk',
    prompt: 'S1(config-if)#',
    answers: [
      'switchport mode trunk',
      'switchport mode tr',
      'switchport mo trunk',
      'switchport mo tr',
      'sw mode trunk',
      'sw mode tr',
      'sw mo trunk',
      'sw mo tr',
      'switch mode trunk',
      'switchport m trunk',
      'sw m tr'
    ],
    explain: 'switchport mode trunk บังคับให้พอร์ตเป็น Trunk บน 2960 ไม่ต้องสั่ง encapsulation dot1q เพราะรองรับ 802.1Q อย่างเดียว'
  },
  {
    type: 'cmd',
    q: 'พิมพ์คำสั่งเพื่อเปลี่ยน Native VLAN ของพอร์ต Trunk นี้เป็น VLAN 99',
    prompt: 'S1(config-if)#',
    answers: [
      'switchport trunk native vlan 99',
      'switchport trunk nat vlan 99',
      'switchport tr native vlan 99',
      'switchport tr nat vlan 99',
      'sw trunk native vlan 99',
      'sw trunk nat vlan 99',
      'sw tr native vlan 99',
      'sw tr nat vlan 99',
      'sw tr nat vl 99',
      'switchport trunk native vl 99'
    ],
    explain: 'switchport trunk native vlan 99 เปลี่ยน Native VLAN (VLAN ที่ไม่ติด Tag) จากค่าเริ่มต้น VLAN 1 เป็น 99 ต้องตั้งให้ตรงกันทั้งสองฝั่งของ Trunk'
  },
  {
    type: 'cmd',
    q: 'พิมพ์คำสั่งเพื่อดูรายชื่อ VLAN และพอร์ตที่อยู่ในแต่ละ VLAN แบบย่อ',
    prompt: 'S1#',
    answers: [
      'show vlan brief',
      'show vlan br',
      'show vl brief',
      'show vl br',
      'sh vlan brief',
      'sh vlan br',
      'sh vl brief',
      'sh vl br',
      'sh vla bri',
      'show vlan bri',
      'sh vlan bri'
    ],
    explain: 'show vlan brief แสดงหมายเลข VLAN ชื่อ สถานะ และพอร์ต Access ของแต่ละ VLAN ย่อเป็น sh vl br ได้'
  },
  {
    type: 'cmd',
    q: 'Router R1 อยู่ใน Subinterface G0/0.10 แล้ว พิมพ์คำสั่งเพื่อผูก Subinterface นี้กับ VLAN 10 ตามมาตรฐาน 802.1Q',
    prompt: 'R1(config-subif)#',
    answers: [
      'encapsulation dot1q 10',
      'encap dot1q 10',
      'enc dot1q 10',
      'encaps dot1q 10',
      'encapsulation dot1q 10 '
    ],
    explain: 'encapsulation dot1Q 10 บอก Router ว่า Subinterface นี้รับส่ง Frame ที่มี Tag VLAN 10 ต้องสั่งก่อน ip address 192.168.10.1 255.255.255.0'
  },
  {
    type: 'cmd',
    q: 'ตั้งค่าเสร็จแล้ว พิมพ์คำสั่งเพื่อบันทึก running-config ลงใน startup-config (ไม่ให้การตั้งค่าหายเมื่อรีสตาร์ท)',
    prompt: 'S1#',
    answers: [
      'copy running-config startup-config',
      'copy run start',
      'copy run startup-config',
      'copy running-config start',
      'copy run sta',
      'copy runn star',
      'write',
      'wr',
      'write memory',
      'wr mem'
    ],
    explain: 'copy running-config startup-config (ย่อ copy run start) บันทึกค่าใน RAM ลง NVRAM หรือใช้ write / wr ก็ได้ผลเหมือนกัน'
  }
];
