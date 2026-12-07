import { stripHtml } from './cardHtml.js';
import { storedHtmlToEditor } from './sanitizeCardHtml.js';

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const RICH_MARKUP = /<(img|audio|video|table|iframe|style|cloze)\b|\{\{c\d+::|\[sound:/i;

export function htmlToEditorText(html) {
  const raw = String(html || '');
  if (!raw) return '';
  if (RICH_MARKUP.test(raw)) return raw;
  return stripHtml(raw.replace(/<br\s*\/?>/gi, '\n').replace(/<\/p>/gi, '\n\n'));
}

export function editorTextToHtml(text) {
  const trimmed = String(text || '').replace(/\r\n/g, '\n').trim();
  if (!trimmed) return '';
  if (RICH_MARKUP.test(trimmed) || /<[a-z][\s\S]*>/i.test(trimmed)) return trimmed;
  return trimmed
    .split(/\n{2,}/)
    .map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, '<br>')}</p>`)
    .join('');
}

export function cardEditorFields(card) {
  const fields = card?.noteFields || [];
  return {
    front: htmlToEditorText(fields[0] || card?.question || ''),
    back: htmlToEditorText(fields[1] || card?.answer || ''),
  };
}

export function cardEditorHtmlFields(card) {
  const fields = card?.noteFields || [];
  return {
    front: storedHtmlToEditor(fields[0] || card?.question || ''),
    back: storedHtmlToEditor(fields[1] || card?.answer || ''),
  };
}

export function replaceFrontBackFields(card, frontHtml, backHtml) {
  const fields = Array.isArray(card?.noteFields) ? card.noteFields.slice() : [];
  while (fields.length < 2) fields.push('');
  fields[0] = frontHtml;
  fields[1] = backHtml;
  return fields;
}

export function cardHasRichMarkup(card) {
  const fields = card?.noteFields || [];
  const text = `${fields[0] || ''} ${fields[1] || ''} ${card?.question || ''} ${card?.answer || ''}`;
  return RICH_MARKUP.test(text);
}

export function cardContainsImage(card) {
  if (card?.hasImage) return true;
  const fields = card?.noteFields || [];
  const text = `${fields[0] || ''} ${fields[1] || ''} ${card?.question || ''} ${card?.answer || ''}`;
  return /<img\b/i.test(text);
}

export function cardSyncFields(card) {
  if (Array.isArray(card?.noteFields) && card.noteFields.length) return card.noteFields.slice();
  return [card?.question || '', card?.answer || ''];
}

export function copiedCardFields(card) {
  const fields = cardSyncFields(card);
  if (!fields.length) fields.push('');
  fields[0] = `copy ${fields[0] || ''}`;
  return fields;
}

export function reversedCardFields(card) {
  const fields = cardSyncFields(card);
  if (fields.length < 2) return null;
  const next = fields.slice();
  const front = next[0];
  next[0] = next[1];
  next[1] = front;
  return next;
}

export function extractMediaFilenames(card) {
  const text = [
    ...(Array.isArray(card?.noteFields) ? card.noteFields : []),
    card?.question,
    card?.answer,
  ].filter(Boolean).join('\n');
  const names = new Set();
  for (const match of text.matchAll(/<img\b[^>]*\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)')/gi)) {
    const src = String(match[1] ?? match[2] ?? '');
    if (/^https?:|^data:|^blob:/i.test(src)) continue;
    const tail = src.split('/').pop() || '';
    let file = tail;
    try {
      file = decodeURIComponent(tail);
    } catch {
      file = tail;
    }
    file = file.trim();
    if (file) names.add(file);
  }
  for (const match of text.matchAll(/\[sound:([^\]]+)\]/gi)) {
    const file = String(match[1] || '').trim();
    if (file) names.add(file);
  }
  return [...names];
}

function cardMarkupText(card) {
  const fields = card?.noteFields || [];
  return `${fields[0] || ''} ${fields[1] || ''} ${card?.question || ''} ${card?.answer || ''}`;
}

export function cardWebEditLock(card) {
  if (!card) return '';
  const text = cardMarkupText(card);
  if (/image-occlusion:|anki\.imageOcclusion|<canvas\b|io-enhanced-frame/i.test(text)) return 'occlusion';
  return '';
}

export function fieldsHaveAudio(cardOrFields) {
  if (Array.isArray(cardOrFields)) {
    return cardOrFields.some((field) => /\[sound:/i.test(String(field || '')));
  }
  if (cardOrFields?.hasAudio) return true;
  return /\[sound:/i.test(cardMarkupText(cardOrFields));
}

export function cardEditableOnWeb(card) {
  return !cardWebEditLock(card);
}
