/** Business rules for quotation totals. Kept outside HTTP controllers (MVC/service layer). */
export function calculateQuotationTotals(items, gstPercent = 0, shipping = 0, discount = 0) {
  if (!Array.isArray(items) || !items.length) {
    throw Object.assign(new Error('At least one quotation item required'), { status: 400 });
  }
  const rows = items.map((item) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      throw Object.assign(new Error('Each quotation item must be an object'), { status: 400 });
    }
    const quantity = Number(item.quantity);
    const unitPrice = Number(item.unitPrice);
    if (!Number.isInteger(quantity) || quantity <= 0 || !Number.isFinite(unitPrice) || unitPrice < 0) {
      throw Object.assign(new Error('Quantity must be positive whole number and price cannot be negative'), { status: 400 });
    }
    return {
      productName: String(item.productName || '').slice(0, 150),
      quantity,
      unit: String(item.unit || 'Piece').slice(0, 30),
      unitPrice,
      total: Math.round(quantity * unitPrice * 100) / 100
    };
  });
  const gst = Number(gstPercent), ship = Number(shipping), disc = Number(discount);
  if ([gst, ship, disc].some((value) => !Number.isFinite(value) || value < 0) || gst > 100) {
    throw Object.assign(new Error('Invalid GST, shipping or discount'), { status: 400 });
  }
  const subtotal = Math.round(rows.reduce((sum, row) => sum + row.total, 0) * 100) / 100;
  if (disc > subtotal) throw Object.assign(new Error('Discount cannot exceed subtotal'), { status: 400 });
  const taxableAmount = Math.max(0, subtotal - disc);
  const gstAmount = Math.round(taxableAmount * gst) / 100;
  const grandTotal = Math.round((taxableAmount + gstAmount + ship) * 100) / 100;
  return { rows, subtotal, taxableAmount, gstPercent: gst, gstAmount, shipping: ship, discount: disc, grandTotal };
}

export function validateItemsAgainstEnquiry(items, enquiry) {
  if (!enquiry) return;
  if (!Array.isArray(items) || items.length !== enquiry.items.length) {
    throw Object.assign(new Error('Quotation must include all enquiry items'), { status: 400 });
  }
  for (let index = 0; index < items.length; index += 1) {
    if (String(items[index]?.productName || '').trim() !== String(enquiry.items[index]?.productName || '').trim()) {
      throw Object.assign(new Error('Quotation products must match the selected enquiry'), { status: 400 });
    }
    if (Number(items[index].quantity) !== Number(enquiry.items[index].quantity)) {
      throw Object.assign(new Error('Quotation quantity must match enquiry quantity.'), { status: 400 });
    }
    if (String(items[index].unit || 'Piece').trim() !== String(enquiry.items[index].unit || 'Piece').trim()) {
      throw Object.assign(new Error('Quotation units must match the selected enquiry'), { status: 400 });
    }
  }
}
