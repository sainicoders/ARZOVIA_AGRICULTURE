import assert from 'node:assert/strict';
import test from 'node:test';
import { createQuotation, listQuotations, updateQuotation } from '../src/controllers/quotationController.js';
import { Enquiry, Quotation } from '../src/models.js';

const enquiryAId = '64b000000000000000000001';
const enquiryBId = '64b000000000000000000002';
const buyerAId = '64b000000000000000000011';
const buyerBId = '64b000000000000000000012';
const sharedProductId = '64b000000000000000000021';

function makeEnquiry(id, buyer, buyerName, items = [{ product: sharedProductId, productName: 'Product X', quantity: 5, unit: 'Bag' }]) {
  return {
    _id: id,
    buyer,
    buyerName,
    email: `${buyerName.toLowerCase().replaceAll(' ', '.')}@example.test`,
    phone: '9876543210',
    company: '',
    items
  };
}

function makeResponse() {
  return {
    statusCode: 200,
    body: undefined,
    status(code) { this.statusCode = code; return this; },
    json(value) { this.body = value; return this; }
  };
}

function mockQuotationStore(t, enquiries) {
  const originals = {
    enquiryFindById: Enquiry.findById,
    quotationFindById: Quotation.findById,
    quotationFindOne: Quotation.findOne,
    quotationFind: Quotation.find,
    quotationCreate: Quotation.create
  };
  const records = new Map();
  let nextId = 1;

  Enquiry.findById = async id => enquiries.get(String(id)) || null;
  Quotation.findOne = async ({ enquiry }) => records.get(String(enquiry)) || null;
  Quotation.create = async data => {
    const saved = { ...data, _id: `quotation-${nextId++}`, enquiry: data.enquiry };
    records.set(String(data.enquiry), saved);
    return saved;
  };
  Quotation.findById = id => ({
    populate: async () => [...records.values()].find(record => String(record._id) === String(id)) || null
  });
  Quotation.find = () => ({
    populate: () => ({
      sort: async () => [...records.values()].reverse()
    })
  });

  t.after(() => {
    Enquiry.findById = originals.enquiryFindById;
    Quotation.findById = originals.quotationFindById;
    Quotation.findOne = originals.quotationFindOne;
    Quotation.find = originals.quotationFind;
    Quotation.create = originals.quotationCreate;
  });
  return records;
}

const quotePayload = enquiryId => ({
  enquiryId,
  items: [{ productName: 'Product X', quantity: 5, unit: 'Bag', unitPrice: 12.5 }],
  gstPercent: 18,
  shipping: 25,
  discount: 5,
  terms: 'Delivery to be confirmed.'
});

test('one product can have separate quotations for different buyers and enquiries', async t => {
  const enquiryA = makeEnquiry(enquiryAId, buyerAId, 'Buyer A');
  const enquiryB = makeEnquiry(enquiryBId, buyerBId, 'Buyer B');
  const records = mockQuotationStore(t, new Map([[enquiryAId, enquiryA], [enquiryBId, enquiryB]]));
  const firstResponse = makeResponse();
  const secondResponse = makeResponse();

  await createQuotation({ body: quotePayload(enquiryAId) }, firstResponse, assert.fail);
  await createQuotation({ body: quotePayload(enquiryBId) }, secondResponse, assert.fail);

  assert.equal(firstResponse.statusCode, 201);
  assert.equal(secondResponse.statusCode, 201);
  assert.notEqual(firstResponse.body._id, secondResponse.body._id);
  assert.equal(records.size, 2);
  assert.equal(firstResponse.body.buyerName, 'Buyer A');
  assert.equal(secondResponse.body.buyerName, 'Buyer B');
  assert.equal(firstResponse.body.grandTotal, 92.85);
});

test('all enquiry products are saved together in one quotation', async t => {
  const enquiry = makeEnquiry(enquiryAId, buyerAId, 'Buyer A', [
    { product: sharedProductId, productName: 'Product X', quantity: 5, unit: 'Bag' },
    { product: '64b000000000000000000022', productName: 'Product Y', quantity: 2, unit: 'Piece' }
  ]);
  mockQuotationStore(t, new Map([[enquiryAId, enquiry]]));
  const response = makeResponse();
  const payload = quotePayload(enquiryAId);
  payload.items.push({ productName: 'Product Y', quantity: 2, unit: 'Piece', unitPrice: 50 });

  await createQuotation({ body: payload }, response, assert.fail);

  assert.equal(response.statusCode, 201);
  assert.deepEqual(response.body.items.map(item => item.productName), ['Product X', 'Product Y']);
  assert.equal(response.body.items.length, 2);
});

test('invalid enquiry IDs and buyer mismatches receive clear client errors', async t => {
  const enquiry = makeEnquiry(enquiryAId, buyerAId, 'Buyer A');
  mockQuotationStore(t, new Map([[enquiryAId, enquiry]]));
  const invalidIdResponse = makeResponse();
  const missingEnquiryResponse = makeResponse();
  const mismatchResponse = makeResponse();

  await createQuotation({ body: quotePayload('not-an-object-id') }, invalidIdResponse, assert.fail);
  await createQuotation({ body: quotePayload(enquiryBId) }, missingEnquiryResponse, assert.fail);
  await createQuotation({ body: { ...quotePayload(enquiryAId), buyerId: buyerBId } }, mismatchResponse, assert.fail);

  assert.equal(invalidIdResponse.statusCode, 400);
  assert.match(invalidIdResponse.body.message, /valid enquiryId/);
  assert.equal(missingEnquiryResponse.statusCode, 404);
  assert.equal(missingEnquiryResponse.body.message, 'Enquiry not found');
  assert.equal(mismatchResponse.statusCode, 400);
  assert.match(mismatchResponse.body.message, /buyer must match/);
});

test('duplicate quotation creation for one enquiry is rejected with the existing quotation', async t => {
  const enquiry = makeEnquiry(enquiryAId, buyerAId, 'Buyer A');
  mockQuotationStore(t, new Map([[enquiryAId, enquiry]]));
  const firstResponse = makeResponse();
  const duplicateResponse = makeResponse();

  await createQuotation({ body: quotePayload(enquiryAId) }, firstResponse, assert.fail);
  await createQuotation({ body: quotePayload(enquiryAId) }, duplicateResponse, assert.fail);

  assert.equal(firstResponse.statusCode, 201);
  assert.equal(duplicateResponse.statusCode, 409);
  assert.equal(duplicateResponse.body.quotationId, firstResponse.body._id);
});

test('a concurrent duplicate-key race returns the existing enquiry quotation', async t => {
  const enquiry = makeEnquiry(enquiryAId, buyerAId, 'Buyer A');
  const existing = { _id: 'quotation-raced', quotationNo: 'QT-existing' };
  const originals = {
    enquiryFindById: Enquiry.findById,
    quotationFindOne: Quotation.findOne,
    quotationCreate: Quotation.create
  };
  let lookupCount = 0;
  Enquiry.findById = async () => enquiry;
  Quotation.findOne = async () => {
    lookupCount += 1;
    return lookupCount === 1 ? null : existing;
  };
  Quotation.create = async () => {
    throw Object.assign(new Error('duplicate key'), { code: 11000, keyPattern: { enquiry: 1 } });
  };
  t.after(() => {
    Enquiry.findById = originals.enquiryFindById;
    Quotation.findOne = originals.quotationFindOne;
    Quotation.create = originals.quotationCreate;
  });
  const response = makeResponse();

  await createQuotation({ body: quotePayload(enquiryAId) }, response, assert.fail);

  assert.equal(response.statusCode, 409);
  assert.equal(response.body.quotationId, existing._id);
});

test('quotation item product and quantity must match the enquiry snapshot', async t => {
  const enquiry = makeEnquiry(enquiryAId, buyerAId, 'Buyer A');
  mockQuotationStore(t, new Map([[enquiryAId, enquiry]]));
  const response = makeResponse();
  const payload = quotePayload(enquiryAId);
  payload.items[0].productName = 'Different product';

  await createQuotation({ body: payload }, response, assert.fail);

  assert.equal(response.statusCode, 400);
  assert.match(response.body.message, /products must match/);
});

test('quotation edits recalculate totals without changing the enquiry buyer', async t => {
  const enquiry = makeEnquiry(enquiryAId, buyerAId, 'Buyer A');
  const record = {
    _id: 'quotation-existing',
    enquiry: enquiryAId,
    buyerName: 'Buyer A',
    items: [{ productName: 'Product X', quantity: 5, unit: 'Bag', unitPrice: 12.5, total: 62.5 }],
    status: 'Draft',
    gstPercent: 18,
    shipping: 25,
    discount: 5,
    async save() { this.saved = true; }
  };
  const originals = {
    enquiryFindById: Enquiry.findById,
    quotationFindById: Quotation.findById
  };
  let calls = 0;
  Enquiry.findById = async () => enquiry;
  Quotation.findById = () => {
    calls += 1;
    return calls === 1 ? Promise.resolve(record) : { populate: async () => record };
  };
  t.after(() => {
    Enquiry.findById = originals.enquiryFindById;
    Quotation.findById = originals.quotationFindById;
  });
  const response = makeResponse();

  await updateQuotation({
    params: { id: record._id },
    body: { items: [{ productName: 'Product X', quantity: 5, unit: 'Bag', unitPrice: 20 }], gstPercent: 5, shipping: 10, discount: 0 }
  }, response, assert.fail);

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.buyerName, 'Buyer A');
  assert.equal(response.body.subtotal, 100);
  assert.equal(response.body.grandTotal, 115);
  assert.equal(record.saved, true);
});

test('quotation list still returns existing records', async t => {
  const existing = [{ _id: 'quotation-existing', quotationNo: 'QT-existing' }];
  const originalFind = Quotation.find;
  Quotation.find = () => ({ populate: () => ({ sort: async () => existing }) });
  t.after(() => { Quotation.find = originalFind; });
  const response = makeResponse();

  await listQuotations({}, response, assert.fail);

  assert.deepEqual(response.body, existing);
});

test('quotation unique indexes are on quotation number and enquiry, not product', () => {
  const uniqueFields = Quotation.schema.indexes()
    .filter(([, options]) => options.unique)
    .map(([keys]) => Object.keys(keys)[0])
    .sort();

  assert.deepEqual(uniqueFields, ['enquiry', 'quotationNo']);
});
