import test from 'node:test';
import assert from 'node:assert/strict';
import { createCheckoutTracker, openPlusCheckout, previewPlanQuotes } from './paddleClient.js';

test('createCheckoutTracker fires once per unique transaction_id and ignores non-completed events', () => {
  const confirmed = [];
  const handle = createCheckoutTracker((id) => confirmed.push(id), 2);

  assert.equal(handle({ name: 'checkout.loaded', data: { transaction_id: 'tx-1' } }), false);
  assert.equal(handle({ name: 'checkout.completed', data: {} }), false);
  assert.equal(handle({ name: 'checkout.completed', data: { transaction_id: 'tx-1' } }), true);
  assert.equal(handle({ name: 'checkout.completed', data: { transaction_id: 'tx-1' } }), false);
  assert.equal(handle({ name: 'checkout.completed', data: { transaction_id: 'tx-2' } }), true);
  assert.equal(handle({ name: 'checkout.completed', data: { transaction_id: 'tx-3' } }), true);

  assert.deepEqual(confirmed, ['tx-1', 'tx-2', 'tx-3']);
});

test('previewPlanQuotes maps Paddle PricePreview line items and omits address without countryCode', async () => {
  const calls = [];
  const fakePaddle = {
    async PricePreview(req) {
      calls.push(req);
      return {
        data: {
          currencyCode: 'EUR',
          details: {
            lineItems: [
              { price: { id: 'pri_m', trialPeriod: null }, totals: { total: '499' }, formattedTotals: { total: '€4.99' } },
              { price: { id: 'pri_y', trialPeriod: null }, totals: { total: '3999' }, formattedTotals: { total: '€39.99' } },
            ],
          },
        },
      };
    },
  };

  const result = await previewPlanQuotes(fakePaddle, { month: 'pri_m', year: 'pri_y' }, 'ES');
  assert.equal(result.currency, 'EUR');
  assert.equal(result.quotes.pri_m.formatted, '€4.99');
  assert.equal(result.quotes.pri_y.lowest, '3999');
  assert.deepEqual(calls[0].address, { countryCode: 'ES' });

  await previewPlanQuotes(fakePaddle, { month: 'pri_m', year: 'pri_y' }, '');
  assert.equal('address' in calls[1], false);
});

test('openPlusCheckout attaches customer email, customData.user_id, and /welcome successUrl', () => {
  let payload = null;
  const fakePaddle = { Checkout: { open(arg) { payload = arg; } } };

  openPlusCheckout(fakePaddle, {
    priceId: 'pri_y',
    user: { email: 'user@example.com', supabaseUid: 'supa-123' },
    origin: 'https://mopiq.app',
  });

  assert.deepEqual(payload, {
    items: [{ priceId: 'pri_y', quantity: 1 }],
    customer: { email: 'user@example.com' },
    customData: { user_id: 'supa-123' },
    settings: {
      displayMode: 'overlay',
      variant: 'one-page',
      successUrl: 'https://mopiq.app/welcome',
    },
  });
});
