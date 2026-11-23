#!/usr/bin/env node
/**
 * Read-only localization audit for Mopiq web (anki-frontend).
 * Checks all APP_LANGUAGES catalogs for missing/extra/empty keys,
 * placeholder mismatches, iOS printf leaks, untranslated long/essential copy,
 * and static $t('...') / t('...') references in changed files missing from en.
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

function parseArgs(argv) {
  const args = { repo: process.cwd(), base: 'HEAD' };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--repo' && argv[i + 1]) {
      args.repo = argv[++i];
    } else if (token === '--base' && argv[i + 1]) {
      args.base = argv[++i];
    }
  }
  return args;
}

function flatten(obj, prefix = '', out = {}) {
  for (const [key, value] of Object.entries(obj || {})) {
    const full = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      flatten(value, full, out);
    } else {
      out[full] = value;
    }
  }
  return out;
}

function placeholders(value) {
  return (String(value).match(/\{\w+\}/g) || []).sort();
}

function gitLines(repo, gitArgs) {
  const out = execFileSync('git', gitArgs, { cwd: repo, encoding: 'utf8' });
  return out.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
}

function changedSourceFiles(repo, base) {
  const files = new Set();
  if (base) {
    for (const rel of gitLines(repo, ['diff', '--name-only', base, '--', 'src'])) {
      files.add(rel);
    }
  }
  for (const rel of gitLines(repo, ['diff', '--cached', '--name-only', '--', 'src'])) {
    files.add(rel);
  }
  for (const rel of gitLines(repo, ['diff', '--name-only', '--', 'src'])) {
    files.add(rel);
  }
  for (const rel of gitLines(repo, ['ls-files', '--others', '--exclude-standard', '--', 'src'])) {
    files.add(rel);
  }
  return [...files]
    .filter((rel) => /\.(vue|js|ts|jsx|tsx)$/.test(rel) && !rel.endsWith('.test.js') && !rel.endsWith('.test.ts'))
    .sort();
}

function extractTranslationCalls(text) {
  // Matches $t('a.b') or standalone t('a.b') with static string literal keys.
  const regex = /(?:^|[^\w$.])\$?t\(\s*['"]([A-Za-z0-9_]+(?:\.[A-Za-z0-9_-]+)+)['"]/g;
  const found = [];
  let match;
  while ((match = regex.exec(text)) !== null) {
    const key = match[1];
    const line = text.slice(0, match.index).split('\n').length;
    found.push({ key, line });
  }
  return found;
}

async function main() {
  const { repo: rawRepo, base } = parseArgs(process.argv.slice(2));
  const repo = execFileSync('git', ['rev-parse', '--show-toplevel'], {
    cwd: path.resolve(rawRepo),
    encoding: 'utf8',
  }).trim();

  const langMod = await import(pathToFileURL(path.join(repo, 'src/i18n/languages.js')).href);
  const locales = langMod.APP_LANGUAGES.map((l) => l.code);

  const catalogs = {};
  const loadErrors = [];
  for (const code of locales) {
    const file = path.join(repo, 'src/i18n/messages', `${code}.js`);
    if (!fs.existsSync(file)) {
      loadErrors.push(`${code}: missing catalog file src/i18n/messages/${code}.js`);
      continue;
    }
    try {
      const mod = await import(pathToFileURL(file).href);
      catalogs[code] = flatten(mod.default);
    } catch (err) {
      loadErrors.push(`${code}: failed to load (${err.message})`);
    }
  }

  const en = catalogs.en;
  if (!en) {
    console.error('error: could not load English catalog src/i18n/messages/en.js');
    process.exit(1);
  }
  const enKeys = Object.keys(en).sort();
  const enKeySet = new Set(enKeys);

  const essentialKeys = new Set([
    'home.titleBefore', 'home.titleMark', 'home.language',
    'common.downloadApp', 'login.haveAccount', 'login.needAccount',
    'settings.howItWorks', 'limit.title', 'notFound.home',
  ]);

  const missingByLocale = [];
  const extraByLocale = [];
  const emptyValues = [];
  const placeholderMismatches = [];
  const printfLeaks = [];
  const untranslated = [];

  for (const code of locales) {
    const cat = catalogs[code];
    if (!cat) continue;

    for (const [key, value] of Object.entries(cat)) {
      if (typeof value === 'string') {
        if (value.trim() === '') {
          emptyValues.push(`${code}: ${key}`);
        }
        if (/%(?:\d+\$)?[@df]/.test(value)) {
          printfLeaks.push(`${code}: ${key} (${value})`);
        }
      }
    }

    if (code === 'en') continue;

    const missing = enKeys.filter((k) => !(k in cat));
    if (missing.length) {
      missingByLocale.push(`${code} (${missing.length}): ${missing.slice(0, 12).join(', ')}${missing.length > 12 ? `, +${missing.length - 12} more` : ''}`);
    }

    const extra = Object.keys(cat).filter((k) => !enKeySet.has(k)).sort();
    if (extra.length) {
      extraByLocale.push(`${code} (${extra.length}): ${extra.slice(0, 12).join(', ')}${extra.length > 12 ? `, +${extra.length - 12} more` : ''}`);
    }

    for (const key of enKeys) {
      if (!(key in cat)) continue;
      const enVal = en[key];
      const locVal = cat[key];
      if (typeof enVal !== 'string' || typeof locVal !== 'string') continue;

      const enPh = placeholders(enVal).join(',');
      const locPh = placeholders(locVal).join(',');
      if (enPh !== locPh) {
        placeholderMismatches.push(`${code}: ${key} (expected [${enPh}], got [${locPh}])`);
      }

      if (
        key.startsWith('settings.debug')
        || key === 'common.copyright'
        || /^https?:\/\//.test(locVal)
      ) continue;
      if ((essentialKeys.has(key) || enVal.length >= 30) && locVal === enVal) {
        untranslated.push(`${code}: ${key}`);
      }
    }
  }

  const missingCodeRefs = [];
  for (const rel of changedSourceFiles(repo, base)) {
    const abs = path.join(repo, rel);
    if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) continue;
    const text = fs.readFileSync(abs, 'utf8');
    for (const { key, line } of extractTranslationCalls(text)) {
      if (!enKeySet.has(key)) {
        missingCodeRefs.push(`${rel}:${line} -> ${key}`);
      }
    }
  }

  const sections = [
    ['load-errors', loadErrors],
    ['missing-keys-vs-en', missingByLocale],
    ['extra-keys-not-in-en', extraByLocale],
    ['empty-values', emptyValues],
    ['placeholder-mismatches', placeholderMismatches],
    ['ios-printf-format-leaks', printfLeaks],
    ['untranslated-english-copy', untranslated],
    ['changed-source-keys-missing-from-en', missingCodeRefs],
  ];

  const totalIssues = sections.reduce((sum, [, items]) => sum + items.length, 0);
  if (totalIssues === 0) {
    console.log(`CLEAN: ${locales.length} locales, ${enKeys.length} keys, 0 i18n issues.`);
    return;
  }

  console.log(`locales: ${locales.length}, en_keys: ${enKeys.length}, base: ${base}`);
  for (const [title, items] of sections) {
    if (!items.length) continue;
    console.log(`\n${title}:`);
    const shown = items.slice(0, 30);
    for (const item of shown) {
      console.log(`  ${item}`);
    }
    if (items.length > shown.length) {
      console.log(`  +${items.length - shown.length} more`);
    }
  }
}

main().catch((err) => {
  console.error(`error: ${err.message}`);
  process.exit(1);
});
