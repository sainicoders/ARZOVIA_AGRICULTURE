import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import { Quotation, Enquiry } from '../models.js';
import { sendMail, isMailConfigured } from '../mailer.js';
import { calculateQuotationTotals, validateItemsAgainstEnquiry } from '../services/quotationService.js';
import { getBrandConfig } from '../config/brand.js';

const brand = () => getBrandConfig();
const populatedQuotation = (id) => Quotation.findById(id).populate({ path: 'enquiry', select: '-adminNotes' });
const allowedStatuses = ['Draft', 'Ready to Share', 'Sent', 'Accepted', 'Rejected', 'Expired'];
const duplicateEnquiryId = (error) => error.code === 11000
  && (error.keyPattern?.enquiry || error.keyValue?.enquiry || error.message?.includes('enquiry_1'));

function respondToQuotationSaveError(error, res, operation) {
  if (error.status) return res.status(error.status).json({ message: error.message });
  if (error.name === 'ValidationError') {
    const fields = Object.keys(error.errors || {});
    return res.status(400).json({ message: `Invalid quotation data${fields.length ? `: ${fields.join(', ')}` : ''}` });
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid quotation or enquiry identifier' });
  }
  console.error(`[quotation:${operation}] failed`, {
    name: error.name,
    code: error.code,
    path: error.path
  });
  return res.status(500).json({ message: 'Unable to save quotation right now. Please try again.' });
}

export async function listQuotations(_req, res, next) {
  try { res.json(await Quotation.find().populate('enquiry').sort({ createdAt: -1 })); } catch (error) { next(error); }
}

export async function listMyQuotations(req, res, next) {
  try {
    const enquiries = await Enquiry.find({ buyer: req.user.id }).select('_id');
    res.json(await Quotation.find({ enquiry: { $in: enquiries.map((item) => item._id) } }).populate({ path: 'enquiry', select: '-adminNotes' }).sort({ createdAt: -1 }));
  } catch (error) { next(error); }
}

export async function getQuotation(req, res, next) {
  try {
    const quotation = await populatedQuotation(req.params.id);
    if (!quotation) return res.status(404).json({ message: 'Quotation not found' });
    if (req.user.role !== 'admin') {
      const isOwner = quotation.enquiry && String(quotation.enquiry.buyer) === String(req.user.id);
      if (!isOwner) return res.status(403).json({ message: 'Unauthorized access to this quotation' });
    }
    return res.json(quotation);
  } catch (error) { return next(error); }
}

export async function createQuotation(req, res, next) {
  try {
    const body = req.body || {};
    const { enquiryId, items = [], gstPercent = 0, shipping = 0, discount = 0, validUntil, terms, status = 'Draft' } = body;
    if (typeof enquiryId !== 'string' || !mongoose.isObjectIdOrHexString(enquiryId)) {
      return res.status(400).json({ message: 'A valid enquiryId is required' });
    }
    const enquiry = await Enquiry.findById(enquiryId);
    if (!enquiry) return res.status(404).json({ message: 'Enquiry not found' });
    if (body.buyerId !== undefined || body.buyer !== undefined) {
      const requestedBuyerId = body.buyerId ?? body.buyer;
      if (!enquiry.buyer || String(enquiry.buyer) !== String(requestedBuyerId)) {
        return res.status(400).json({ message: 'Quotation buyer must match the selected enquiry' });
      }
    }
    if (body.email !== undefined && String(body.email).trim().toLowerCase() !== String(enquiry.email || '').trim().toLowerCase()) {
      return res.status(400).json({ message: 'Quotation buyer email must match the selected enquiry' });
    }
    if (!String(enquiry.buyerName || '').trim() || !String(enquiry.email || '').trim() || !String(enquiry.phone || '').trim()) {
      return res.status(400).json({ message: 'The enquiry is missing required buyer contact details' });
    }
    const existing = await Quotation.findOne({ enquiry: enquiry._id });
    if (existing) return res.status(409).json({ message: `Quotation ${existing.quotationNo} already exists for this enquiry. Open the existing quotation to view or edit it.`, quotationId: existing._id });
    validateItemsAgainstEnquiry(items, enquiry);
    const totals = calculateQuotationTotals(items, gstPercent, shipping, discount);
    const safeStatus = allowedStatuses.includes(status) ? status : 'Draft';
    const quotation = await Quotation.create({
      quotationNo: `QT-${Date.now()}-${randomBytes(4).toString('hex').toUpperCase()}`, enquiry: enquiry._id,
      buyerName: enquiry.buyerName, email: enquiry.email, phone: enquiry.phone, company: enquiry.company,
      gstNumber: enquiry.gstNumber, address: enquiry.address, items: totals.rows,
      subtotal: totals.subtotal, taxableAmount: totals.taxableAmount, gstPercent: totals.gstPercent,
      gstAmount: totals.gstAmount, shipping: totals.shipping, discount: totals.discount,
      grandTotal: totals.grandTotal, validUntil: validUntil || undefined,
      terms: String(terms || '').slice(0, 3000), status: safeStatus
    });
    return res.status(201).json(await populatedQuotation(quotation._id));
  } catch (error) {
    if (duplicateEnquiryId(error)) {
      try {
        const existing = await Quotation.findOne({ enquiry: req.body?.enquiryId });
        return res.status(409).json({
          message: 'A quotation already exists for this enquiry. Open the existing quotation.',
          ...(existing?._id ? { quotationId: existing._id } : {})
        });
      } catch (lookupError) {
        return respondToQuotationSaveError(lookupError, res, 'create');
      }
    }
    if (error.code === 11000) {
      return res.status(409).json({ message: 'A quotation number conflict occurred. Please try again.' });
    }
    return respondToQuotationSaveError(error, res, 'create');
  }
}

export async function updateQuotation(req, res, next) {
  try {
    const quotation = await Quotation.findById(req.params.id);
    if (!quotation) return res.status(404).json({ message: 'Quotation not found' });
    const enquiry = await Enquiry.findById(quotation.enquiry);
    if (quotation.status === 'Sent' && req.body.confirmSentEdit !== true) {
      return res.status(409).json({ message: 'This quotation is already Sent. Confirm that you want to revise it before editing.' });
    }
    const items = req.body.items ?? quotation.items;
    validateItemsAgainstEnquiry(items, enquiry);
    const totals = calculateQuotationTotals(items, req.body.gstPercent ?? quotation.gstPercent, req.body.shipping ?? quotation.shipping, req.body.discount ?? quotation.discount);
    quotation.items = totals.rows;
    quotation.subtotal = totals.subtotal;
    quotation.taxableAmount = totals.taxableAmount;
    quotation.gstPercent = totals.gstPercent;
    quotation.gstAmount = totals.gstAmount;
    quotation.shipping = totals.shipping;
    quotation.discount = totals.discount;
    quotation.grandTotal = totals.grandTotal;
    if (req.body.validUntil !== undefined) quotation.validUntil = req.body.validUntil ? new Date(req.body.validUntil) : undefined;
    if (req.body.terms !== undefined) quotation.terms = String(req.body.terms).slice(0, 3000);
    if (req.body.status && allowedStatuses.includes(req.body.status)) quotation.status = req.body.status;
    if (quotation.status === 'Sent' && !quotation.sentAt) quotation.sentAt = new Date();
    await quotation.save();
    return res.json(await populatedQuotation(quotation._id));
  } catch (error) {
    return respondToQuotationSaveError(error, res, 'update');
  }
}

export async function updateQuotationStatus(req, res, next) {
  try {
    const { status } = req.body;
    if (!allowedStatuses.includes(status)) return res.status(400).json({ message: 'Invalid quotation status' });
    const quotation = await Quotation.findById(req.params.id);
    if (!quotation) return res.status(404).json({ message: 'Quotation not found' });
    quotation.status = status;
    if (status === 'Sent' && !quotation.sentAt) {
      quotation.sentAt = new Date();
      const enquiry = await Enquiry.findById(quotation.enquiry);
      if (enquiry) { enquiry.status = 'Quotation Sent'; await enquiry.save(); }
    }
    await quotation.save();
    return res.json(await populatedQuotation(quotation._id));
  } catch (error) { return next(error); }
}

export async function emailQuotation(req, res, next) {
  try {
    const quotation = await Quotation.findById(req.params.id);
    if (!quotation) return res.status(404).json({ message: 'Quotation not found' });
    if (!isMailConfigured()) return res.status(400).json({ message: 'SMTP Mail service is not configured in backend environment variables.' });
    const pdfBase64 = String(req.body.pdfBase64 || '');
    const match = pdfBase64.match(/^data:application\/pdf(?:;[^,]*)?;base64,([A-Za-z0-9+/=]+)$/);
    if (!match) return res.status(400).json({ message: 'A valid generated PDF attachment is required.' });
    const buffer = Buffer.from(match[1], 'base64');
    if (!buffer.length || buffer.length > 10 * 1024 * 1024) return res.status(400).json({ message: 'PDF attachment must be between 1 byte and 10 MB.' });
    await sendMail({
      to: quotation.email,
      subject: `${brand().name} Quotation ${quotation.quotationNo}`,
      text: `Dear ${quotation.buyerName},\n\nPlease find attached quotation ${quotation.quotationNo}.\nGrand Total: INR ${quotation.grandTotal.toLocaleString('en-IN')}.\n\nThank you,\n${brand().legalName}`,
      attachments: [{ filename: `Quotation_${quotation.quotationNo}.pdf`, content: buffer, contentType: 'application/pdf' }]
    });
    quotation.status = 'Sent'; quotation.sentAt = new Date(); await quotation.save();
    const enquiry = await Enquiry.findById(quotation.enquiry);
    if (enquiry) { enquiry.status = 'Quotation Sent'; await enquiry.save(); }
    return res.json({ quotation: await populatedQuotation(quotation._id), emailSent: true, message: `Quotation PDF emailed to ${quotation.email}.` });
  } catch (error) { return res.status(500).json({ message: `Failed to send quotation email: ${error.message}` }); }
}

export async function sendLegacy(req, res, next) {
  // Kept for API compatibility; this endpoint only records an explicit admin confirmation.
  req.body.status = 'Sent';
  return updateQuotationStatus(req, res, next);
}

export async function respondToQuotation(req, res, next) {
  try {
    const quotation = await Quotation.findById(req.params.id).populate({ path: 'enquiry', select: '-adminNotes' });
    if (!quotation) return res.status(404).json({ message: 'Quotation not found' });
    if (!quotation.enquiry || String(quotation.enquiry.buyer) !== String(req.user.id)) return res.status(403).json({ message: 'This quotation does not belong to your account' });
    const response = req.body.response;
    if (!['Accepted', 'Rejected'].includes(response)) return res.status(400).json({ message: 'Invalid response' });
    if (quotation.status !== 'Sent') return res.status(400).json({ message: 'Only sent quotations can be accepted or rejected' });
    quotation.status = response; quotation.buyerResponseAt = new Date(); quotation.buyerResponseNote = String(req.body.note || '').slice(0, 1000);
    await quotation.save();
    quotation.enquiry.status = response === 'Accepted' ? 'Approved' : 'Negotiation';
    await quotation.enquiry.save();
    return res.json({ message: `Quotation ${response.toLowerCase()}`, quotation });
  } catch (error) { return next(error); }
}
