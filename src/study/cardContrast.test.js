import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { adjustForContrast, contrastRatio, parseCssColor, rgbToHex } from './cardContrast.js';

describe('cardContrast OKLCH adjustment', () => {
  it('darkens neon cyan cloze text on light cyan pill while preserving hue', () => {
    const fg = parseCssColor('#00F6D1').rgb;
    const bg = parseCssColor('#CFFAFE').rgb;
    assert.ok(contrastRatio(fg, bg) < 1.5);

    const res = adjustForContrast(fg, bg);
    assert.equal(res.adjusted, true);
    assert.ok(res.ratio >= 4.5, `expected >= 4.5, got ${res.ratio}`);
    // Hue remains teal/green-cyan (G > R, B > R)
    assert.ok(res.rgb[1] > res.rgb[0] && res.rgb[2] > res.rgb[0]);
    assert.equal(rgbToHex(res.rgb), '#007D6A');
  });

  it('darkens pastel pink bold text on white while keeping pink vibrancy', () => {
    const fg = parseCssColor('#FFC9FF').rgb;
    const bg = parseCssColor('#FFFFFF').rgb;
    const res = adjustForContrast(fg, bg);
    assert.equal(res.adjusted, true);
    assert.ok(res.ratio >= 4.5);
    assert.ok(res.rgb[0] > res.rgb[1] && res.rgb[2] > res.rgb[1]);
  });

  it('lightens unreadable red text on dark teal cloze pill', () => {
    const fg = parseCssColor('#FF0004').rgb;
    const bg = parseCssColor('#0E7490').rgb;
    const res = adjustForContrast(fg, bg);
    assert.equal(res.adjusted, true);
    assert.ok(res.ratio >= 4.5);
    assert.ok(res.rgb[0] >= res.rgb[1] && res.rgb[0] >= res.rgb[2]);
  });

  it('keeps pure white neutral gray when darkened on light background', () => {
    const fg = parseCssColor('#FFFFFF').rgb;
    const bg = parseCssColor('#CFFAFE').rgb;
    const res = adjustForContrast(fg, bg);
    assert.equal(res.adjusted, true);
    assert.ok(res.ratio >= 4.5);
    assert.ok(Math.abs(res.rgb[0] - res.rgb[1]) <= 2 && Math.abs(res.rgb[1] - res.rgb[2]) <= 2);
  });

  it('leaves colors meeting the trigger threshold untouched', () => {
    const fg = parseCssColor('#164E63').rgb;
    const bg = parseCssColor('#CFFAFE').rgb;
    const res = adjustForContrast(fg, bg);
    assert.equal(res.adjusted, false);
    assert.deepEqual(res.rgb, fg);

    // Near-miss 4.01:1 link blue stays untouched with default 4.0 trigger
    const blue = parseCssColor('#0A7AFF').rgb;
    const white = parseCssColor('#FFFFFF').rgb;
    assert.equal(adjustForContrast(blue, white).adjusted, false);
  });
});
