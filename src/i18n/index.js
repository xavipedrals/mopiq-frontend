import { reactive } from 'vue';
import { formatJoinedDate as formatJoinedDateValue } from '../profile/experience';
import {
  APP_LANGUAGES,
  DEFAULT_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
  detectBrowserLanguage,
  matchAppLanguage,
} from './languages';
import en from './messages/en';

const CATALOGS = { en };
const CATALOG_LOADERS = {
  de: () => import('./messages/de'),
  es: () => import('./messages/es'),
  fr: () => import('./messages/fr'),
  it: () => import('./messages/it'),
  ja: () => import('./messages/ja'),
  pt: () => import('./messages/pt'),
  nb: () => import('./messages/nb.js'),
  nl: () => import('./messages/nl.js'),
  sv: () => import('./messages/sv.js'),
  he: () => import('./messages/he.js'),
  fi: () => import('./messages/fi.js'),
  da: () => import('./messages/da.js'),
  'zh-Hans': () => import('./messages/zh-Hans.js'),
};
const pendingLoads = new Map();

const state = reactive({
  preference: readStoredPreference(),
  locale: DEFAULT_LANGUAGE,
  version: 0,
});

state.locale = resolveLocale(state.preference);

export function isLocaleLoaded(locale = state.locale) {
  return Boolean(CATALOGS[locale]);
}

export function ensureLocaleLoaded(locale = state.locale) {
  if (CATALOGS[locale]) return Promise.resolve(CATALOGS[locale]);
  const load = CATALOG_LOADERS[locale];
  if (!load) return Promise.resolve(en);
  if (!pendingLoads.has(locale)) {
    const promise = load()
      .then((mod) => {
        CATALOGS[locale] = mod.default;
        state.version += 1;
        return CATALOGS[locale];
      })
      .catch(() => en)
      .finally(() => {
        pendingLoads.delete(locale);
      });
    pendingLoads.set(locale, promise);
  }
  return pendingLoads.get(locale);
}

function readStoredPreference() {
  try {
    const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (stored === 'system' || stored === '') return null;
    return matchAppLanguage(stored);
  } catch {
    return null;
  }
}

function persistPreference(code) {
  try {
    if (!code) localStorage.removeItem(LANGUAGE_STORAGE_KEY);
    else localStorage.setItem(LANGUAGE_STORAGE_KEY, code);
  } catch {
    // ignore
  }
}

function resolveLocale(preference) {
  return preference || detectBrowserLanguage();
}

function applyDocumentLang(locale) {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = locale;
  document.documentElement.dir = locale === 'he' ? 'rtl' : 'ltr';
}

applyDocumentLang(state.locale);
if (state.locale !== 'en') {
  void ensureLocaleLoaded(state.locale);
}

function lookup(messages, key) {
  return key.split('.').reduce((node, part) => (node == null ? undefined : node[part]), messages);
}

export function interpolate(template, params = {}) {
  return String(template).replace(/\{(\w+)\}/g, (_, name) => (
    params[name] == null ? `{${name}}` : String(params[name])
  ));
}

export function t(key, params) {
  void state.version;
  const locale = state.locale;
  const raw = lookup(CATALOGS[locale], key) ?? lookup(en, key) ?? key;
  return interpolate(raw, params);
}

export function getLocale() {
  return state.locale;
}

export function localeTag(locale = state.locale) {
  return locale === 'pt' ? 'pt-BR' : locale;
}

export function getLanguagePreference() {
  return state.preference;
}

export function setLanguagePreference(code) {
  const matched = code ? matchAppLanguage(code) : null;
  state.preference = matched;
  state.locale = resolveLocale(matched);
  persistPreference(matched);
  applyDocumentLang(state.locale);
  if (state.locale !== 'en') {
    void ensureLocaleLoaded(state.locale);
  }
  return state.locale;
}

/** iOS adoptFromProfileIfNeeded: only when this device has no override. */
export function adoptFromProfileIfNeeded(locale) {
  if (state.preference) return false;
  const matched = matchAppLanguage(locale);
  if (!matched) return false;
  setLanguagePreference(matched);
  return true;
}

export function localeForProfileSync() {
  return state.preference || detectBrowserLanguage();
}

export function formatJoinedDate(value, locale = state.locale) {
  return formatJoinedDateValue(value, locale);
}

export function translateTopic(topic) {
  void state.version;
  const slug = String(topic?.imageName || topic?.name || '').toLowerCase();
  if (!slug) return '';
  const raw = lookup(CATALOGS[state.locale], `topics.${slug}`) ?? lookup(en, `topics.${slug}`);
  return raw || topic?.name || topic?.label || '';
}

export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export { APP_LANGUAGES, state as i18nState };

export function createI18nPlugin() {
  return {
    install(app) {
      app.config.globalProperties.$t = (key, params) => {
        void state.locale;
        void state.version;
        return t(key, params);
      };
      app.config.globalProperties.$topic = (topic) => {
        void state.locale;
        void state.version;
        return translateTopic(topic);
      };
      app.config.globalProperties.$i18n = state;
      app.provide('i18n', state);
    },
  };
}
