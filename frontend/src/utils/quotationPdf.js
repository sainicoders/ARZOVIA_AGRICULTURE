import jsPDF from 'jspdf';
import brandConfig from '../config/brand';
import { translateText } from '../i18n';

const fontFamilies = {
  en: 'Noto Sans', hi: 'Noto HI', mr: 'Noto MR', bn: 'Noto BN', ta: 'Noto TA',
  te: 'Noto TE', gu: 'Noto GU', kn: 'Noto KN', ml: 'Noto ML', pa: 'Noto PA', ur: 'Noto UR'
};
const money = (value, language) => new Intl.NumberFormat(language === 'en' ? 'en-IN' : language, {
  style: 'currency', currency: 'INR', maximumFractionDigits: 2
}).format(Number(value || 0));
const date = (value, language) => value ? new Intl.DateTimeFormat(language, { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(value)) : '—';

function wrapText(ctx, value, x, y, maxWidth, lineHeight, maxLines = 3) {
  const words = String(value ?? '').split(/\s+/);
  let line = '', lines = [];
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line); line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  lines.slice(0, maxLines).forEach((item, index) => ctx.fillText(item, x, y + index * lineHeight));
  return Math.min(lines.length, maxLines) * lineHeight;
}

function createPage(language, pageNo) {
  const canvas = document.createElement('canvas');
  canvas.width = 1240; canvas.height = 1754;
  const ctx = canvas.getContext('2d');
  const family = fontFamilies[language] || 'Noto Sans';
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.direction = language === 'ur' ? 'rtl' : 'ltr';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#166534'; ctx.fillRect(0, 0, 1240, 150);
  ctx.fillStyle = '#ffffff'; ctx.font = `bold 42px "${family}"`;
  ctx.fillText(brandConfig.name, 76, 65);
  ctx.font = `22px "${family}"`; ctx.fillStyle = '#dcfce7';
  wrapText(ctx, brandConfig.tagline, 76, 105, 760, 28, 2);
  ctx.font = `18px "${family}"`; ctx.textAlign = 'right';
  ctx.fillText(brandConfig.website, 1160, 68);
  ctx.fillText(brandConfig.supportEmail, 1160, 104);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#14532d'; ctx.font = `bold 32px "${family}"`;
  ctx.fillText(translateText('COMMERCIAL QUOTATION', language), 76, 215);
  ctx.strokeStyle = '#e5e7eb'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(76, 1660); ctx.lineTo(1164, 1660); ctx.stroke();
  ctx.fillStyle = '#6b7280'; ctx.font = `17px "${family}"`;
  ctx.fillText(`${brandConfig.name} · ${brandConfig.supportEmail} · ${brandConfig.phone}`, 76, 1698);
  ctx.textAlign = 'right'; ctx.fillText(`${translateText('Page', language)} ${pageNo}`, 1164, 1698);
  ctx.textAlign = 'left';
  return { canvas, ctx, family };
}

export async function generateQuotationPdf(q, language = 'en') {
  const lang = fontFamilies[language] ? language : 'en';
  const family = fontFamilies[lang];
  try { await document.fonts.load(`20px "${family}"`); } catch {}
  const pages = [];
  let page = createPage(lang, 1), { ctx } = page;
  const label = key => translateText(key, lang);
  const card = (x, y, w, h, title) => {
    ctx.fillStyle = '#f9fafb'; ctx.strokeStyle = '#e5e7eb'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#111827'; ctx.font = `bold 21px "${family}"`; ctx.fillText(title, x + 22, y + 38);
  };
  card(76, 245, 520, 230, label('Quotation Reference'));
  card(620, 245, 544, 230, label('Customer / Buyer Details'));
  const leftRows = [
    [`${label('Quotation No')}: ${q.quotationNo || '—'}`, 318],
    [`${label('Enquiry Ref')}: ${q.enquiry?.enquiryNo || q.enquiryId || '—'}`, 362],
    [`${label('Date Created')}: ${date(q.createdAt || new Date(), lang)}`, 406],
    [`${label('Valid Until')}: ${date(q.validUntil, lang)}`, 450]
  ];
  ctx.fillStyle = '#4b5563'; ctx.font = `19px "${family}"`;
  leftRows.forEach(([txt, y]) => ctx.fillText(txt, 98, y));
  const rightRows = [
    [`${label('Buyer Name')}: ${q.buyerName || '—'}`, 318],
    [`${label('Company / Farm')}: ${q.company || '—'}`, 362],
    [`${label('Mobile')}: ${q.phone || '—'}`, 406],
    [`${label('Email')}: ${q.email || '—'}`, 450]
  ];
  rightRows.forEach(([txt, y]) => ctx.fillText(txt, 642, y));
  const address = [q.address?.addressLine1, q.address?.city, q.address?.state, q.address?.postalCode, q.address?.country].filter(Boolean).join(', ');
  let tableY = 525;
  if (address) {
    ctx.fillStyle = '#111827'; ctx.font = `bold 19px "${family}"`;
    ctx.fillText(`${label('Delivery Location')}:`, 76, tableY);
    ctx.fillStyle = '#4b5563'; ctx.font = `19px "${family}"`;
    wrapText(ctx, address, 310, tableY, 850, 26, 2);
    tableY += 55;
  }
  const drawTableHeader = y => {
    ctx.fillStyle = '#166534'; ctx.fillRect(76, y, 1088, 56);
    ctx.fillStyle = '#ffffff'; ctx.font = `bold 18px "${family}"`;
    ctx.fillText('#', 94, y + 36);
    ctx.fillText(label('Product Description'), 150, y + 36);
    ctx.fillText(label('Qty & Unit'), 650, y + 36);
    ctx.textAlign = 'right'; ctx.fillText(label('Unit Price'), 930, y + 36); ctx.fillText(label('Line Total'), 1145, y + 36); ctx.textAlign = 'left';
  };
  drawTableHeader(tableY); tableY += 56;
  const rows = q.items || [];
  for (let i = 0; i < rows.length; i++) {
    if (tableY > 1450) {
      pages.push(page.canvas);
      page = createPage(lang, pages.length + 1); ctx = page.ctx; tableY = 245; drawTableHeader(tableY); tableY += 56;
    }
    const item = rows[i], rowHeight = 76;
    ctx.fillStyle = i % 2 ? '#ffffff' : '#f8fafc'; ctx.fillRect(76, tableY, 1088, rowHeight);
    ctx.strokeStyle = '#e5e7eb'; ctx.strokeRect(76, tableY, 1088, rowHeight);
    ctx.fillStyle = '#111827'; ctx.font = `18px "${family}"`; ctx.fillText(String(i + 1), 96, tableY + 44);
    wrapText(ctx, item.productName || 'Product', 150, tableY + 32, 470, 24, 2);
    ctx.fillStyle = '#374151'; ctx.fillText(`${item.quantity} ${item.unit || 'Piece'}`, 650, tableY + 44);
    ctx.textAlign = 'right'; ctx.fillText(money(item.unitPrice, lang), 930, tableY + 44); ctx.fillText(money(item.total, lang), 1145, tableY + 44); ctx.textAlign = 'left';
    tableY += rowHeight;
  }
  if (tableY > 1280) {
    pages.push(page.canvas); page = createPage(lang, pages.length + 1); ctx = page.ctx; tableY = 245;
  }
  const summaryY = Math.max(tableY + 34, 650);
  ctx.fillStyle = '#f9fafb'; ctx.strokeStyle = '#e5e7eb';
  ctx.beginPath(); ctx.roundRect(660, summaryY, 504, 350, 16); ctx.fill(); ctx.stroke();
  const sums = [
    ['Subtotal', money(q.subtotal, lang)],
    ['Discount', `− ${money(q.discount, lang)}`],
    ['Taxable Amount', money(q.taxableAmount, lang)],
    [`${label('GST')} (${q.gstPercent || 0}%)`, money(q.gstAmount, lang)],
    ['Shipping Charges', money(q.shipping, lang)],
    ['Grand Total', money(q.grandTotal, lang)]
  ];
  ctx.font = `20px "${family}"`; ctx.fillStyle = '#374151';
  sums.forEach(([k, v], index) => {
    const y = summaryY + 52 + index * 48;
    if (k === 'Grand Total') { ctx.strokeStyle = '#d1d5db'; ctx.beginPath(); ctx.moveTo(682, y - 27); ctx.lineTo(1142, y - 27); ctx.stroke(); ctx.font = `bold 23px "${family}"`; ctx.fillStyle = '#166534'; }
    else { ctx.font = `19px "${family}"`; ctx.fillStyle = '#374151'; }
    ctx.fillText(k === 'Grand Total' ? label(k) : label(k), 684, y);
    ctx.textAlign = 'right'; ctx.fillText(v, 1142, y); ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#111827'; ctx.font = `bold 21px "${family}"`; ctx.fillText(label('Terms & Conditions'), 76, summaryY + 42);
  ctx.fillStyle = '#4b5563'; ctx.font = `18px "${family}"`;
  wrapText(ctx, q.terms || 'Prices and delivery subject to final confirmation.', 76, summaryY + 82, 520, 32, 7);
  ctx.fillStyle = '#111827'; ctx.font = `bold 20px "${family}"`; ctx.textAlign = 'right';
  ctx.fillText(`${label('For')} ${brandConfig.name}`, 1148, summaryY + 430); ctx.textAlign = 'left';
  pages.push(page.canvas);

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
  pages.forEach((canvas, index) => {
    if (index) doc.addPage();
    doc.addImage(canvas.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
  });
  const blob = doc.output('blob');
  return { doc, blob, blobUrl: URL.createObjectURL(blob), dataUrl: doc.output('dataurlstring') };
}

export async function downloadQuotationPdf(q, language = 'en') {
  const { doc } = await generateQuotationPdf(q, language);
  doc.save(`Quotation_${q.quotationNo || 'QT'}_${language}.pdf`);
}

export async function printQuotationPdf(q, language = 'en') {
  const { blobUrl } = await generateQuotationPdf(q, language);
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed'; iframe.style.right = '0'; iframe.style.bottom = '0';
  iframe.style.width = '0'; iframe.style.height = '0'; iframe.style.border = '0';
  iframe.src = blobUrl; document.body.appendChild(iframe);
  iframe.onload = () => { iframe.contentWindow?.focus(); iframe.contentWindow?.print(); };
}

export async function shareQuotationWhatsApp(q, language = 'en') {
  const { blob } = await generateQuotationPdf(q, language);
  const file = new File([blob], `Quotation_${q.quotationNo || 'QT'}_${language}.pdf`, { type: 'application/pdf' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: `${brandConfig.name} Quotation ${q.quotationNo}`, text: `Quotation ${q.quotationNo} from ${brandConfig.name}` });
      return { success: true, mode: 'native_share', message: 'PDF opened in the device share sheet. Confirm recipient and send in WhatsApp.' };
    } catch (err) {
      if (err.name === 'AbortError') return { success: false, mode: 'cancelled', message: 'Share action cancelled.' };
    }
  }
  const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = `Quotation_${q.quotationNo || 'QT'}.pdf`; link.click();
  const number = String(q.phone || '').replace(/\D/g, '');
  const wa = number ? `https://wa.me/${number.length === 10 ? '91' : ''}${number}` : 'https://wa.me/';
  window.open(`${wa}?text=${encodeURIComponent(`Please find the downloaded quotation PDF ${q.quotationNo} and attach it before sending.`)}`, '_blank', 'noopener,noreferrer');
  return { success: true, mode: 'download_fallback', message: 'PDF downloaded. Attach the downloaded PDF in WhatsApp.' };
}

export async function shareQuotationEmail(q, api, language = 'en') {
  const { dataUrl } = await generateQuotationPdf(q, language);
  const res = await api.post(`/quotations/${q._id}/send-email`, { pdfBase64: dataUrl });
  return res.data;
}
