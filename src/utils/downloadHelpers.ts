import { CONTACT_INFO } from '../data/bakeryData';
import { CakeProduct, InquiryRecord, OrderRecord, OrderStatus } from '../types/bakery';

const ORDER_STATUS_THAI: Record<OrderStatus, string> = {
  pending: 'รอดำเนินการ',
  preparing: 'กำลังทำเค้ก',
  ready: 'พร้อมรับ / จัดส่ง',
  completed: 'เสร็จสิ้น',
  cancelled: 'ยกเลิก',
};

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadCsv(
  filename: string,
  headers: string[],
  rows: (string | number)[][]
): void {
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];
  // UTF-8 BOM ensures Thai characters display cleanly in Microsoft Excel
  const csvContent = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  triggerBlobDownload(blob, filename);
}

export function downloadJson(filename: string, data: unknown): void {
  const jsonContent = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
  triggerBlobDownload(blob, filename);
}

export function downloadOrdersCsv(orders: OrderRecord[]): void {
  const dateTag = new Date().toISOString().slice(0, 10);
  const headers = [
    'รหัสคำสั่งซื้อ',
    'สินค้า',
    'ราคาต่อชิ้น (บาท)',
    'จำนวน',
    'ยอดรวม (บาท)',
    'ชื่อผู้สั่งซื้อ',
    'เบอร์ติดต่อ',
    'วันที่นัดรับ',
    'รายละเอียดเพิ่มเติม',
    'สถานะ',
    'เวลาที่สั่ง',
  ];
  const rows = orders.map((o) => [
    o.orderCode,
    o.productName,
    o.unitPrice,
    o.quantity,
    o.totalPrice,
    o.customerName,
    o.phone,
    o.pickupDate,
    o.notes,
    ORDER_STATUS_THAI[o.status] || o.status,
    o.createdAt,
  ]);
  downloadCsv(`VeerCupCaka_Orders_${dateTag}.csv`, headers, rows);
}

export function downloadProductsCsv(products: CakeProduct[]): void {
  const dateTag = new Date().toISOString().slice(0, 10);
  const headers = [
    'รหัสสินค้า',
    'ชื่อเมนู',
    'ชื่อภาษาอังกฤษ',
    'หมวดหมู่',
    'ขนาด/ปริมาณ',
    'ราคา (บาท)',
    'สถานะจำหน่าย',
    'คำอธิบาย',
  ];
  const rows = products.map((p) => [
    p.id,
    p.name,
    p.englishName,
    p.categoryLabel,
    p.servingLabel,
    p.price,
    p.isAvailable === false ? 'หมดชั่วคราว' : 'เปิดขาย',
    p.description,
  ]);
  downloadCsv(`VeerCupCaka_Products_${dateTag}.csv`, headers, rows);
}

export function downloadInquiriesCsv(inquiries: InquiryRecord[]): void {
  const dateTag = new Date().toISOString().slice(0, 10);
  const headers = ['ชื่อผู้ติดต่อ', 'ช่องทางติดต่อกลับ', 'ข้อความ', 'สถานะ', 'วันที่ส่ง'];
  const rows = inquiries.map((i) => [
    i.senderName,
    i.senderContact || '-',
    i.messageText,
    i.status === 'replied' ? 'ตอบแล้ว' : 'ยังไม่อ่าน',
    i.createdAt,
  ]);
  downloadCsv(`VeerCupCaka_Inquiries_${dateTag}.csv`, headers, rows);
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const chars = Array.from(text);
  const lines: string[] = [];
  let current = '';
  for (const ch of chars) {
    const test = current + ch;
    if (ctx.measureText(test).width > maxWidth && current.length > 0) {
      lines.push(current);
      current = ch;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function downloadReceiptPng(order: OrderRecord): void {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 960;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Warm cream background
  ctx.fillStyle = '#FFFBF6';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Outer card frame
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#EAD0B8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(40, 40, 720, 880, 32);
  ctx.fill();
  ctx.stroke();

  // Top rose header band
  ctx.fillStyle = '#FFF0F3';
  ctx.beginPath();
  ctx.roundRect(42, 42, 716, 170, [30, 30, 0, 0]);
  ctx.fill();

  // Brand title
  ctx.fillStyle = '#42261A';
  ctx.font = 'bold 40px "Prompt", "Fredoka", sans-serif';
  ctx.fillText('Veer ', 84, 118);
  const veerWidth = ctx.measureText('Veer ').width;
  ctx.fillStyle = '#D94668';
  ctx.fillText('CupCaka', 84 + veerWidth, 118);

  ctx.fillStyle = '#6B4433';
  ctx.font = '500 22px "Prompt", sans-serif';
  ctx.fillText('ใบเสร็จรับคำสั่งซื้อเค้กโฮมเมด', 84, 162);

  // Order code badge text on right
  ctx.textAlign = 'right';
  ctx.fillStyle = '#D94668';
  ctx.font = 'bold 26px "Prompt", sans-serif';
  ctx.fillText(order.orderCode, 716, 122);
  ctx.fillStyle = '#6B4433';
  ctx.font = '400 18px "Prompt", sans-serif';
  ctx.fillText(order.createdAt, 716, 160);
  ctx.textAlign = 'left';

  // Divider
  ctx.strokeStyle = '#F7E6D5';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(84, 232);
  ctx.lineTo(716, 232);
  ctx.stroke();

  let y = 285;
  const drawField = (label: string, value: string, highlight = false) => {
    ctx.fillStyle = '#8C6453';
    ctx.font = '500 18px "Prompt", sans-serif';
    ctx.fillText(label, 84, y);

    ctx.fillStyle = highlight ? '#D94668' : '#42261A';
    ctx.font = highlight ? 'bold 34px "Prompt", sans-serif' : '600 22px "Prompt", sans-serif';
    const wrapped = wrapCanvasText(ctx, value, 620);
    y += 34;
    for (const line of wrapped.slice(0, 3)) {
      ctx.fillText(line, 84, y);
      y += 30;
    }
    y += 22;
  };

  drawField('รายการที่สั่งซื้อ', `${order.productName} × ${order.quantity} ชิ้น/กล่อง`);
  drawField('ราคาต่อหน่วย', `฿${order.unitPrice.toLocaleString()}`);
  drawField('ยอดรวมสุทธิ', `฿${order.totalPrice.toLocaleString()}`, true);
  drawField('ผู้สั่งซื้อ', `${order.customerName} (โทร. ${order.phone})`);
  drawField('กำหนดนัดรับสินค้า', order.pickupDate || 'นัดรับตามเวลาเปิดร้าน');
  drawField('รายละเอียดเพิ่มเติม', order.notes || 'ไม่มีรายละเอียดเพิ่มเติม');

  // Footer box
  ctx.fillStyle = '#FDF4EA';
  ctx.beginPath();
  ctx.roundRect(84, 795, 632, 86, 18);
  ctx.fill();

  ctx.fillStyle = '#6B4433';
  ctx.font = '500 17px "Prompt", sans-serif';
  ctx.fillText(
    `ติดต่อร้าน: LINE ${CONTACT_INFO.lineId}  |  โทร. ${CONTACT_INFO.phoneDisplay}`,
    110,
    832
  );
  ctx.fillStyle = '#8C6453';
  ctx.font = '400 15px "Prompt", sans-serif';
  ctx.fillText('จัดทำโดย นายกิตติภูมิ ภูมิสมบัติ · ชั้น ม.5/12 เลขที่ 5', 110, 862);

  canvas.toBlob((blob) => {
    if (blob) {
      triggerBlobDownload(blob, `VeerCupCaka_Receipt_${order.orderCode}.png`);
    }
  }, 'image/png');
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function downloadMenuCatalogHtml(products: CakeProduct[]): void {
  const itemsHtml = products
    .map(
      (p) => `
      <div class="card">
        <div class="meta">${escapeHtml(p.categoryLabel)} · ${escapeHtml(p.servingLabel)}</div>
        <div class="row">
          <h2>${escapeHtml(p.name)}</h2>
          <span class="price">฿${p.price.toLocaleString()}</span>
        </div>
        <p class="en">${escapeHtml(p.englishName)}</p>
        <p class="desc">${escapeHtml(p.description)}</p>
        <p class="ing">ส่วนผสมหลัก: ${escapeHtml(p.ingredients.join(' · '))}</p>
      </div>`
    )
    .join('\n');

  const html = `<!doctype html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <title>เมนูเค้ก Veer CupCaka</title>
  <style>
    body { font-family: "Prompt", system-ui, sans-serif; background: #FFFBF6; color: #42261A; margin: 0; padding: 32px 16px; }
    .wrap { max-width: 820px; margin: 0 auto; background: #fff; border: 1px solid #EAD0B8; border-radius: 24px; padding: 36px; }
    h1 { margin: 0 0 6px; font-size: 28px; color: #42261A; }
    h1 span { color: #D94668; }
    .sub { color: #6B4433; font-size: 14px; margin: 0 0 24px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; }
    .card { border: 1px solid #F0DFCE; border-radius: 16px; padding: 18px; background: #FFFBF6; }
    .meta { font-size: 12px; color: #8C6453; margin-bottom: 6px; }
    .row { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
    .row h2 { margin: 0; font-size: 18px; }
    .price { font-weight: 700; font-size: 20px; color: #D94668; }
    .en { font-size: 12px; color: #8C6453; margin: 2px 0 8px; }
    .desc { font-size: 13px; line-height: 1.55; margin: 0 0 8px; }
    .ing { font-size: 12px; color: #6B4433; margin: 0; }
    .foot { margin-top: 28px; padding-top: 16px; border-top: 1px solid #F0DFCE; font-size: 12px; color: #6B4433; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px; }
    @media print { body { background: #fff; padding: 0; } .wrap { border: none; } }
  </style>
</head>
<body>
  <div class="wrap">
    <h1>Veer <span>CupCaka</span> — เมนูเค้กโฮมเมด</h1>
    <p class="sub">อบสดใหม่ทุกวันด้วยวัตถุดิบคุณภาพ โทนสีชมพู ครีม และน้ำตาล · สั่งซื้อโทร ${escapeHtml(CONTACT_INFO.phoneDisplay)} · LINE ${escapeHtml(CONTACT_INFO.lineId)}</p>
    <div class="grid">
      ${itemsHtml}
    </div>
    <div class="foot">
      <span>Facebook: ${escapeHtml(CONTACT_INFO.facebookName)} | LINE: ${escapeHtml(CONTACT_INFO.lineId)}</span>
      <span>จัดทำโดย นายกิตติภูมิ ภูมิสมบัติ · ชั้น ม.5/12 เลขที่ 5</span>
    </div>
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
  triggerBlobDownload(blob, 'VeerCupCaka_Menu.html');
}
