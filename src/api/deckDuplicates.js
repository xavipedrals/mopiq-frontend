import { supabaseAnonKey } from '../supabaseInit';
import { getAccessToken } from '../auth/session';
import { edgeFunctionUrl } from './functionsUrl';

async function callDuplicateScanner(payload) {
  const token = await getAccessToken();
  if (!token) {
    const err = new Error('Sign in to scan duplicates.');
    err.code = 'unauthorized';
    throw err;
  }
  const response = await fetch(edgeFunctionUrl('scan_deck_duplicates_v1'), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      apikey: supabaseAnonKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  const text = await response.text();
  let body = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = null;
  }
  if (!response.ok) {
    const code = body?.error || `http_${response.status}`;
    const err = new Error(body?.message || code);
    err.code = response.status === 402 ? 'premium_required' : code;
    err.status = response.status;
    throw err;
  }
  return body?.scan || null;
}

export function getDeckDuplicateScanStatus(deckId) {
  return callDuplicateScanner({ action: 'status', deckId });
}

export function startDeckDuplicateScan(deckId, { force = false } = {}) {
  return callDuplicateScanner({ action: 'start', deckId, force });
}

export function dismissDeckDuplicateGroup(deckId, cards) {
  return callDuplicateScanner({
    action: 'dismiss',
    deckId,
    cards: cards.map((card) => ({
      cardId: card.cardId,
      contentHash: card.contentHash || '',
    })),
  });
}

export function resolveDeckDuplicateCards(deckId, deletedCardIds) {
  return callDuplicateScanner({
    action: 'resolve',
    deckId,
    deletedCardIds,
  });
}

export function clearDeckDuplicateDismissals(deckId) {
  return callDuplicateScanner({ action: 'clear_dismissals', deckId });
}
