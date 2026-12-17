import { CARD_BROWSE_ANSWERS, normalizeCardBrowseQuery } from './cardBrowse.js';
import { personalFlagColor } from './personalFlags.js';

const ANSWER_LABEL_KEYS = {
  AGAIN: 'study.again',
  HARD: 'study.hard',
  GOOD: 'study.good',
  EASY: 'study.easy',
};

const ANSWER_DOT_COLORS = {
  AGAIN: ['#ef4444', '#f87171'],
  HARD: ['#f59e0b', '#fbbf24'],
  GOOD: ['#84cc16', '#a3e635'],
  EASY: ['#06b6d4', '#38bdf8'],
};

export function hasFilteredStudyFilters(input, hasSubdeckScope = false) {
  const query = normalizeCardBrowseQuery(input);
  return Boolean(
    query.query
    || query.hasImage
    || query.hasAudio
    || query.status != null
    || query.lastAnswers.length > 0
    || query.anyFlag
    || query.flagIDs.length > 0
    || hasSubdeckScope
    || query.subdeckIDs != null
  );
}

export function buildFilteredStudyTokens({
  query: rawQuery,
  activeFolder = null,
  flags = [],
  t = (key) => key,
  dark = false,
} = {}) {
  const query = normalizeCardBrowseQuery(rawQuery);
  const tokens = [];

  if (query.query) {
    tokens.push({
      id: `search:${query.query}`,
      label: `“${query.query}”`,
      icon: 'search',
    });
  }

  if (activeFolder?.title) {
    tokens.push({
      id: `subdeck:${activeFolder.id}`,
      label: activeFolder.title,
      icon: 'folder',
    });
  }

  if (query.hasImage) {
    tokens.push({
      id: 'has-image',
      label: t('deck.containsImage'),
      icon: 'image',
    });
  }

  if (query.hasAudio) {
    tokens.push({
      id: 'has-audio',
      label: t('deck.containsAudio'),
      icon: 'audio',
    });
  }

  if (query.status === 'new') {
    tokens.push({
      id: 'status:new',
      label: t('deck.statusNew'),
    });
  } else if (query.status === 'studied') {
    tokens.push({
      id: 'status:studied',
      label: t('deck.statusStudied'),
    });
  }

  for (const answer of CARD_BROWSE_ANSWERS) {
    if (!query.lastAnswers.includes(answer)) continue;
    const dot = (ANSWER_DOT_COLORS[answer] || ANSWER_DOT_COLORS.AGAIN)[dark ? 1 : 0];
    tokens.push({
      id: `answer:${answer}`,
      label: t(ANSWER_LABEL_KEYS[answer]),
      dot,
    });
  }

  if (query.flagIDs.length > 0) {
    const byId = new Map((Array.isArray(flags) ? flags : []).map((flag) => [flag.flag_id, flag]));
    for (const flagId of query.flagIDs) {
      const flag = byId.get(flagId);
      if (!flag) continue;
      const label = flag.labelKey ? t(flag.labelKey) : flag.name;
      if (flag.emoji) {
        tokens.push({ id: `flag:${flagId}`, label, emoji: flag.emoji });
      } else {
        tokens.push({
          id: `flag:${flagId}`,
          label,
          dot: personalFlagColor(flag.color, dark),
        });
      }
    }
  } else if (query.anyFlag) {
    tokens.push({
      id: 'flag:any',
      label: t('deck.flaggedOnly'),
      icon: 'flag',
    });
  }

  return tokens;
}
