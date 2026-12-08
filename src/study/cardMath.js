// Zero-JS TeX / MathJax / legacy Anki LaTeX / mhchem (\ce{...}) -> native MathML Core renderer.
// Safe for sandboxed <iframe sandbox=""> with no scripts or external fonts.
// Keep algorithm in sync with Android CardMath.kt.

const MATH_DELIMITER_RE = /\\\[([\s\S]*?)\\\]|\$\$([\s\S]*?)\$\$|\[\$\$\]([\s\S]*?)\[\/\$\$\]|\\\(([\s\S]*?)\\\)|\[\$\]([\s\S]*?)\[\/\$\]|\[latex\]([\s\S]*?)\[\/latex\]/gi;

const GREEK = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ϵ', varepsilon: 'ε',
  zeta: 'ζ', eta: 'η', theta: 'θ', vartheta: 'ϑ', iota: 'ι', kappa: 'κ',
  lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', varpi: 'ϖ',
  rho: 'ρ', varrho: 'ϱ', sigma: 'σ', varsigma: 'ς', tau: 'τ', upsilon: 'υ',
  phi: 'ϕ', varphi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω',
  Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π',
  Sigma: 'Σ', Upsilon: 'Υ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω',
};

const SYMBOLS = {
  pm: '±', mp: '∓', times: '×', div: '÷', cdot: '⋅', ast: '∗', star: '⋆',
  circ: '∘', bullet: '•', oplus: '⊕', ominus: '⊖', otimes: '⊗', oslash: '⊘',
  le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠',
  approx: '≈', equiv: '≡', sim: '∼', simeq: '≃', cong: '≅', propto: '∝',
  ll: '≪', gg: '≫', in: '∈', notin: '∉', ni: '∋',
  subset: '⊂', subseteq: '⊆', supset: '⊃', supseteq: '⊇',
  cup: '∪', cap: '∩', setminus: '∖', emptyset: '∅', varnothing: '∅',
  forall: '∀', exists: '∃', nexists: '∄', neg: '¬', lnot: '¬',
  land: '∧', wedge: '∧', lor: '∨', vee: '∨',
  to: '→', rightarrow: '→', leftarrow: '←', leftrightarrow: '↔',
  Rightarrow: '⇒', Leftarrow: '⇐', Leftrightarrow: '⇔', iff: '⟺', implies: '⟹',
  mapsto: '↦', rightleftharpoons: '⇌', uparrow: '↑', downarrow: '↓',
  infty: '∞', partial: '∂', nabla: '∇', hbar: 'ℏ', ell: 'ℓ',
  Re: 'ℜ', Im: 'ℑ', aleph: 'ℵ', wp: '℘', prime: '′', degree: '°',
  dots: '…', ldots: '…', cdots: '⋯', vdots: '⋮', ddots: '⋱',
  angle: '∠', triangle: '△', perp: '⊥', parallel: '∥', mid: '∣',
  langle: '⟨', rangle: '⟩', lceil: '⌈', rceil: '⌉', lfloor: '⌊', rfloor: '⌋',
  backslash: '\\', '%': '%', '&': '&', '#': '#', _: '_', $: '$', '{': '{', '}': '}',
};

const BIG_OPS = {
  sum: '∑', prod: '∏', coprod: '∐',
  int: '∫', iint: '∬', iiint: '∭', oint: '∮',
  bigcup: '⋃', bigcap: '⋂', bigoplus: '⨁', bigotimes: '⨂', bigvee: '⋁', bigwedge: '⋀',
};

const FUNCTIONS = new Set([
  'sin', 'cos', 'tan', 'cot', 'sec', 'csc', 'arcsin', 'arccos', 'arctan',
  'sinh', 'cosh', 'tanh', 'coth', 'log', 'ln', 'exp', 'lim', 'limsup', 'liminf',
  'max', 'min', 'sup', 'inf', 'det', 'gcd', 'arg', 'deg', 'dim', 'ker', 'hom', 'Pr', 'mod',
]);

const ACCENTS = {
  hat: '^', widehat: '^', bar: '¯', overline: '¯', vec: '→', tilde: '˜', widetilde: '˜',
  dot: '˙', ddot: '¨', acute: '´', grave: '`', breve: '˘', check: 'ˇ',
};

const SPACES = {
  ',': '0.167em', ':': '0.222em', ';': '0.278em', '!': '-0.167em',
  ' ': '0.25em', quad: '1em', qquad: '2em', enspace: '0.5em', thinspace: '0.167em',
};

const DOUBLE_STRUCK = {
  R: 'ℝ', Z: 'ℤ', N: 'ℕ', Q: 'ℚ', C: 'ℂ', H: 'ℍ', P: 'ℙ', E: '𝔼', F: '𝔽',
};

function escXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function unescapeTexHtml(raw) {
  return String(raw || '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/?div[^>]*>/gi, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&amp;/gi, '&');
}

function renderMhchem(src) {
  const input = String(src || '').trim();
  const out = [];
  let i = 0;

  const isElemStart = (idx) => /[A-Z]/.test(input[idx] || '');
  const readDigits = () => {
    const start = i;
    while (i < input.length && /\d/.test(input[i])) i += 1;
    return input.slice(start, i);
  };

  while (i < input.length) {
    const ch = input[i];
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }
    if (input.startsWith('<=>', i) || input.startsWith('<=>>', i) || input.startsWith('<<=>', i)) {
      const len = input.startsWith('<=>>', i) || input.startsWith('<<=>', i) ? 4 : 3;
      i += len;
      out.push('<mspace width="0.28em"/><mo>⇌</mo><mspace width="0.28em"/>');
      continue;
    }
    if (input.startsWith('<->', i)) {
      i += 3;
      out.push('<mspace width="0.28em"/><mo>↔</mo><mspace width="0.28em"/>');
      continue;
    }
    if (input.startsWith('->', i)) {
      i += 2;
      out.push('<mspace width="0.28em"/><mo>→</mo><mspace width="0.28em"/>');
      continue;
    }
    if (input.startsWith('<-', i)) {
      i += 2;
      out.push('<mspace width="0.28em"/><mo>←</mo><mspace width="0.28em"/>');
      continue;
    }
    if (ch === '+' && (i === 0 || /\s/.test(input[i - 1])) && (i + 1 >= input.length || /\s/.test(input[i + 1]))) {
      i += 1;
      out.push('<mspace width="0.22em"/><mo>+</mo><mspace width="0.22em"/>');
      continue;
    }
    if (ch === '-' && i > 0 && /\s/.test(input[i - 1]) && i + 1 < input.length && /\s/.test(input[i + 1])) {
      i += 1;
      out.push('<mspace width="0.22em"/><mo>−</mo><mspace width="0.22em"/>');
      continue;
    }
    // Stoichiometric coefficient at start of formula or after whitespace
    if (/\d/.test(ch) && (i === 0 || /\s/.test(input[i - 1]))) {
      const num = readDigits();
      out.push(`<mn>${escXml(num)}</mn>`);
      continue;
    }
    // State notation like (aq), (s), (l), (g)
    const stateMatch = input.slice(i).match(/^\((aq|s|l|g)\)/);
    if (stateMatch) {
      i += stateMatch[0].length;
      out.push(`<mspace width="0.12em"/><mtext>(${escXml(stateMatch[1])})</mtext>`);
      continue;
    }
    // Element symbol (e.g., H, C, O, Na, Cl) possibly followed by subscript digits and/or charge (+, -, 2+, 2-)
    if (isElemStart(i)) {
      let elem = input[i];
      i += 1;
      while (i < input.length && /[a-z]/.test(input[i])) {
        elem += input[i];
        i += 1;
      }
      let sub = '';
      let sup = '';
      const hasPrevElement = i - elem.length > 0 && /[A-Za-z0-9)\]]/.test(input[i - elem.length - 1]);
      if (i < input.length && /\d/.test(input[i])) {
        const digits = readDigits();
        // Single-element ions like Ca2+ or Fe3+ put digits in the charge; polyatomic ions like HCO3- / NH4+ use digits as subscript + unit charge.
        if (!hasPrevElement && i < input.length && (input[i] === '+' || input[i] === '-') && (i + 1 >= input.length || /[\s,.;:)]/.test(input[i + 1]))) {
          sup = digits + (input[i] === '-' ? '−' : '+');
          i += 1;
        } else {
          sub = digits;
        }
      }
      if (i < input.length && input[i] === '^') {
        i += 1;
        if (input[i] === '{') {
          const end = input.indexOf('}', i + 1);
          if (end !== -1) {
            sup = input.slice(i + 1, end).replace(/-/g, '−');
            i = end + 1;
          }
        } else if (i < input.length) {
          sup = input[i] === '-' ? '−' : input[i];
          i += 1;
        }
      } else if (!sup && i < input.length && (input[i] === '+' || input[i] === '-') && (i + 1 >= input.length || /[\s,.;:)]/.test(input[i + 1]))) {
        sup = input[i] === '-' ? '−' : '+';
        i += 1;
      }
      const base = `<mi mathvariant="normal">${escXml(elem)}</mi>`;
      if (sub && sup) {
        out.push(`<msubsup>${base}<mn>${escXml(sub)}</mn><mo>${escXml(sup)}</mo></msubsup>`);
      } else if (sub) {
        out.push(`<msub>${base}<mn>${escXml(sub)}</mn></msub>`);
      } else if (sup) {
        out.push(`<msup>${base}<mo>${escXml(sup)}</mo></msup>`);
      } else {
        out.push(base);
      }
      continue;
    }
    // Grouping parens/brackets with optional trailing subscript/charge
    if (ch === '(' || ch === ')' || ch === '[' || ch === ']') {
      i += 1;
      let base = `<mo>${escXml(ch)}</mo>`;
      if ((ch === ')' || ch === ']') && i < input.length && /\d/.test(input[i])) {
        const sub = readDigits();
        base = `<msub>${base}<mn>${escXml(sub)}</mn></msub>`;
      }
      out.push(base);
      continue;
    }
    if (ch === '^' || ch === '_') {
      i += 1;
      continue;
    }
    out.push(`<mtext>${escXml(ch)}</mtext>`);
    i += 1;
  }
  return `<mrow>${out.join('')}</mrow>`;
}

class TexParser {
  constructor(src, displayMode) {
    this.src = src;
    this.pos = 0;
    this.displayMode = displayMode;
  }

  eof() {
    return this.pos >= this.src.length;
  }

  skipSpaces() {
    while (this.pos < this.src.length && /\s/.test(this.src[this.pos])) this.pos += 1;
  }

  peek() {
    return this.src[this.pos] || '';
  }

  readCommand() {
    this.pos += 1; // skip backslash
    if (this.eof()) return '';
    const ch = this.src[this.pos];
    if (!/[a-zA-Z]/.test(ch)) {
      this.pos += 1;
      return ch;
    }
    const start = this.pos;
    while (this.pos < this.src.length && /[a-zA-Z]/.test(this.src[this.pos])) this.pos += 1;
    return this.src.slice(start, this.pos);
  }

  readRawGroup() {
    this.skipSpaces();
    if (this.peek() !== '{') {
      if (this.eof()) return '';
      if (this.peek() === '\\') return `\\${this.readCommand()}`;
      const ch = this.src[this.pos];
      this.pos += 1;
      return ch;
    }
    this.pos += 1;
    let depth = 1;
    const start = this.pos;
    while (this.pos < this.src.length && depth > 0) {
      const ch = this.src[this.pos];
      if (ch === '\\' && this.pos + 1 < this.src.length) {
        this.pos += 2;
        continue;
      }
      if (ch === '{') depth += 1;
      else if (ch === '}') {
        depth -= 1;
        if (depth === 0) break;
      }
      this.pos += 1;
    }
    const content = this.src.slice(start, this.pos);
    if (this.peek() === '}') this.pos += 1;
    return content;
  }

  readOptionalBracket() {
    this.skipSpaces();
    if (this.peek() !== '[') return null;
    this.pos += 1;
    let depth = 1;
    const start = this.pos;
    while (this.pos < this.src.length && depth > 0) {
      if (this.src[this.pos] === '[') depth += 1;
      else if (this.src[this.pos] === ']') {
        depth -= 1;
        if (depth === 0) break;
      }
      this.pos += 1;
    }
    const content = this.src.slice(start, this.pos);
    if (this.peek() === ']') this.pos += 1;
    return content;
  }

  parseSequence(stopTokens = []) {
    const items = [];
    while (!this.eof()) {
      this.skipSpaces();
      if (this.eof()) break;
      if (stopTokens.some((tok) => this.src.startsWith(tok, this.pos))) break;
      if (this.peek() === '}') break;
      const atom = this.parseAtomWithScripts();
      if (atom) items.push(atom);
    }
    if (items.length === 0) return '<mrow></mrow>';
    if (items.length === 1) return items[0];
    return `<mrow>${items.join('')}</mrow>`;
  }

  parseArg() {
    this.skipSpaces();
    if (this.eof()) return '<mrow></mrow>';
    if (this.peek() === '{') {
      this.pos += 1;
      const inner = this.parseSequence();
      if (this.peek() === '}') this.pos += 1;
      return inner;
    }
    return this.parseAtom();
  }

  parseAtomWithScripts() {
    const base = this.parseAtom();
    if (!base) return '';
    let sub = null;
    let sup = null;
    const isLimitOp = base.includes('data-bigop="1"');

    while (!this.eof()) {
      this.skipSpaces();
      const ch = this.peek();
      if (ch === '_') {
        this.pos += 1;
        sub = this.parseArg();
      } else if (ch === '^') {
        this.pos += 1;
        sup = this.parseArg();
      } else if (ch === "'") {
        let primes = '';
        while (this.peek() === "'") {
          primes += '′';
          this.pos += 1;
        }
        const primeNode = `<mo>${primes}</mo>`;
        sup = sup ? `<mrow>${sup}${primeNode}</mrow>` : primeNode;
      } else {
        break;
      }
    }

    const cleanBase = base.replace(' data-bigop="1"', '');
    if (sub && sup) {
      return isLimitOp
        ? `<munderover>${cleanBase}${sub}${sup}</munderover>`
        : `<msubsup>${cleanBase}${sub}${sup}</msubsup>`;
    }
    if (sub) {
      return isLimitOp ? `<munder>${cleanBase}${sub}</munder>` : `<msub>${cleanBase}${sub}</msub>`;
    }
    if (sup) {
      return isLimitOp ? `<mover>${cleanBase}${sup}</mover>` : `<msup>${cleanBase}${sup}</msup>`;
    }
    return cleanBase;
  }

  parseAtom() {
    this.skipSpaces();
    if (this.eof()) return '';
    const ch = this.peek();

    if (ch === '{') {
      this.pos += 1;
      const inner = this.parseSequence();
      if (this.peek() === '}') this.pos += 1;
      return inner;
    }

    if (ch === '\\') {
      return this.parseCommand();
    }

    if (/\d/.test(ch)) {
      const start = this.pos;
      while (this.pos < this.src.length && /[\d.]/.test(this.src[this.pos])) this.pos += 1;
      return `<mn>${escXml(this.src.slice(start, this.pos))}</mn>`;
    }

    if (/[a-zA-Z]/.test(ch)) {
      this.pos += 1;
      return `<mi>${escXml(ch)}</mi>`;
    }

    this.pos += 1;
    if (ch === '-') return '<mo>−</mo>';
    return `<mo>${escXml(ch)}</mo>`;
  }

  parseCommand() {
    const cmd = this.readCommand();
    if (!cmd) return '';

    if (cmd === 'ce') {
      return renderMhchem(this.readRawGroup());
    }
    if (cmd === 'frac' || cmd === 'dfrac' || cmd === 'tfrac') {
      const num = this.parseArg();
      const den = this.parseArg();
      return `<mfrac>${num}${den}</mfrac>`;
    }
    if (cmd === 'binom' || cmd === 'dbinom' || cmd === 'tbinom') {
      const n = this.parseArg();
      const k = this.parseArg();
      return `<mrow><mo stretchy="true">(</mo><mfrac linethickness="0">${n}${k}</mfrac><mo stretchy="true">)</mo></mrow>`;
    }
    if (cmd === 'sqrt') {
      const opt = this.readOptionalBracket();
      const rad = this.parseArg();
      if (opt !== null) {
        const idx = new TexParser(opt, false).parseSequence();
        return `<mroot>${rad}${idx}</mroot>`;
      }
      return `<msqrt>${rad}</msqrt>`;
    }
    if (cmd === 'text' || cmd === 'textrm' || cmd === 'mbox') {
      return `<mtext>${escXml(this.readRawGroup())}</mtext>`;
    }
    if (cmd === 'mathrm' || cmd === 'operatorname') {
      return `<mi mathvariant="normal">${escXml(this.readRawGroup())}</mi>`;
    }
    if (cmd === 'mathbf' || cmd === 'boldsymbol' || cmd === 'bm') {
      const inner = this.parseArg();
      return `<mstyle fontweight="bold">${inner}</mstyle>`;
    }
    if (cmd === 'mathit') {
      const inner = this.parseArg();
      return `<mstyle fontstyle="italic">${inner}</mstyle>`;
    }
    if (cmd === 'mathbb') {
      const raw = this.readRawGroup();
      const mapped = [...raw].map((c) => DOUBLE_STRUCK[c] || c).join('');
      return `<mi mathvariant="normal">${escXml(mapped)}</mi>`;
    }
    if (cmd === 'mathcal') {
      return `<mi>${escXml(this.readRawGroup())}</mi>`;
    }
    if (cmd === 'underline') {
      return `<munder accentunder="true">${this.parseArg()}<mo stretchy="true">_</mo></munder>`;
    }
    if (ACCENTS[cmd]) {
      return `<mover accent="true">${this.parseArg()}<mo stretchy="true">${ACCENTS[cmd]}</mo></mover>`;
    }
    if (cmd === 'left') {
      this.skipSpaces();
      let delim = '';
      if (this.peek() === '\\') {
        const dCmd = this.readCommand();
        delim = SYMBOLS[dCmd] || dCmd;
      } else if (!this.eof()) {
        delim = this.src[this.pos];
        this.pos += 1;
      }
      const body = this.parseSequence(['\\right']);
      let rightDelim = '';
      if (this.src.startsWith('\\right', this.pos)) {
        this.pos += 6;
        this.skipSpaces();
        if (this.peek() === '\\') {
          const dCmd = this.readCommand();
          rightDelim = SYMBOLS[dCmd] || dCmd;
        } else if (!this.eof()) {
          rightDelim = this.src[this.pos];
          this.pos += 1;
        }
      }
      const leftNode = delim && delim !== '.' ? `<mo stretchy="true">${escXml(delim)}</mo>` : '';
      const rightNode = rightDelim && rightDelim !== '.' ? `<mo stretchy="true">${escXml(rightDelim)}</mo>` : '';
      return `<mrow>${leftNode}${body}${rightNode}</mrow>`;
    }
    if (cmd === 'right') return '';
    if (cmd === 'begin') {
      return this.parseEnvironment();
    }
    if (cmd === 'displaystyle' || cmd === 'textstyle' || cmd === 'limits' || cmd === 'nolimits') {
      return '';
    }
    if (SPACES[cmd]) {
      return `<mspace width="${SPACES[cmd]}"/>`;
    }
    if (BIG_OPS[cmd]) {
      const isIntegral = cmd === 'int' || cmd === 'iint' || cmd === 'iiint' || cmd === 'oint';
      return `<mo movablelimits="${isIntegral ? 'false' : 'true'}" largeop="true"${isIntegral ? '' : ' data-bigop="1"'}>${BIG_OPS[cmd]}</mo>`;
    }
    if (FUNCTIONS.has(cmd)) {
      const big = cmd === 'lim' || cmd === 'limsup' || cmd === 'liminf' || cmd === 'max' || cmd === 'min' || cmd === 'sup' || cmd === 'inf';
      return `<mo movablelimits="true"${big ? ' data-bigop="1"' : ''}>${escXml(cmd)}</mo>`;
    }
    if (GREEK[cmd]) {
      const variant = /^[A-Z]/.test(cmd) ? ' mathvariant="normal"' : '';
      return `<mi${variant}>${GREEK[cmd]}</mi>`;
    }
    if (SYMBOLS[cmd]) {
      return `<mo>${escXml(SYMBOLS[cmd])}</mo>`;
    }
    if (cmd === '\\') return '<mspace linebreak="newline"/>';
    return `<mi mathvariant="normal">${escXml(cmd)}</mi>`;
  }

  parseEnvironment() {
    const envName = this.readRawGroup().trim();
    const endToken = `\\end{${envName}}`;
    const endIdx = this.src.indexOf(endToken, this.pos);
    const body = endIdx === -1 ? this.src.slice(this.pos) : this.src.slice(this.pos, endIdx);
    this.pos = endIdx === -1 ? this.src.length : endIdx + endToken.length;

    if (envName === 'equation' || envName === 'equation*' || envName === 'displaymath' || envName === 'math') {
      return new TexParser(body, true).parseSequence();
    }

    const rows = body.split(/\\\\/).map((r) => r.trim()).filter(Boolean);
    const trs = rows.map((row) => {
      const cells = row.split('&').map((cell) => {
        const rendered = new TexParser(cell.trim(), this.displayMode).parseSequence();
        return `<mtd>${rendered}</mtd>`;
      });
      return `<mtr>${cells.join('')}</mtr>`;
    });
    const table = `<mtable>${trs.join('')}</mtable>`;
    if (envName === 'pmatrix') return `<mrow><mo stretchy="true">(</mo>${table}<mo stretchy="true">)</mo></mrow>`;
    if (envName === 'bmatrix') return `<mrow><mo stretchy="true">[</mo>${table}<mo stretchy="true">]</mo></mrow>`;
    if (envName === 'Bmatrix') return `<mrow><mo stretchy="true">{</mo>${table}<mo stretchy="true">}</mo></mrow>`;
    if (envName === 'vmatrix') return `<mrow><mo stretchy="true">|</mo>${table}<mo stretchy="true">|</mo></mrow>`;
    if (envName === 'Vmatrix') return `<mrow><mo stretchy="true">‖</mo>${table}<mo stretchy="true">‖</mo></mrow>`;
    if (envName === 'cases') return `<mrow><mo stretchy="true">{</mo>${table}</mrow>`;
    return table;
  }
}

export function texToMathMl(rawTex, { displayMode = false } = {}) {
  let tex = unescapeTexHtml(rawTex).trim();
  if (!tex) return '';
  if (tex.startsWith('$$') && tex.endsWith('$$') && tex.length > 4) {
    tex = tex.slice(2, -2).trim();
    displayMode = true;
  } else if (tex.startsWith('$') && tex.endsWith('$') && tex.length > 2) {
    tex = tex.slice(1, -1).trim();
  }
  const parser = new TexParser(tex, displayMode);
  const inner = parser.parseSequence();
  return `<math xmlns="http://www.w3.org/1998/Math/MathML" display="${displayMode ? 'block' : 'inline'}">${inner}</math>`;
}

export function renderMathHtml(html) {
  const src = String(html || '');
  if (!/(\\\(|\\\[|\$\$|\[\$\$?\]|\[latex\])/i.test(src)) return src;

  // Walk HTML so we never touch tag attributes or <code>/<pre> blocks.
  // Match legacy [latex]...[/latex] whole (it may wrap <div>/<br> fragments) alongside HTML tags.
  const tokenRe = /(\[latex\][\s\S]*?\[\/latex\]|<\/?(?:code|pre)\b[^>]*>|<!--[\s\S]*?-->|<\/?[a-zA-Z][^>]*>)/gi;
  let out = '';
  let lastIndex = 0;
  let skipDepth = 0;

  const replaceSegment = (segment) => {
    if (skipDepth > 0 || !segment) return segment;
    MATH_DELIMITER_RE.lastIndex = 0;
    return segment.replace(
      MATH_DELIMITER_RE,
      (full, sqBlock, ddBlock, legBlock, parenInline, legInline, legLatex) => {
        if (sqBlock !== undefined) return texToMathMl(sqBlock, { displayMode: true });
        if (ddBlock !== undefined) return texToMathMl(ddBlock, { displayMode: true });
        if (legBlock !== undefined) return texToMathMl(legBlock, { displayMode: true });
        if (parenInline !== undefined) return texToMathMl(parenInline, { displayMode: false });
        if (legInline !== undefined) return texToMathMl(legInline, { displayMode: false });
        if (legLatex !== undefined) {
          const isBlock = /\\begin\{(displaymath|align\*?|equation\*?|gather\*?)\}/i.test(legLatex)
            || /^\s*\$\$/.test(legLatex);
          return texToMathMl(legLatex, { displayMode: isBlock });
        }
        return full;
      },
    );
  };

  let match;
  while ((match = tokenRe.exec(src))) {
    out += replaceSegment(src.slice(lastIndex, match.index));
    const token = match[0];
    if (/^\[latex\]/i.test(token)) {
      if (skipDepth > 0) {
        out += token;
      } else {
        const inner = token.slice(7, -8);
        const isBlock = /\\begin\{(displaymath|align\*?|equation\*?|gather\*?)\}/i.test(inner)
          || /^\s*\$\$/.test(inner);
        out += texToMathMl(inner, { displayMode: isBlock });
      }
    } else {
      if (/^<(?:code|pre)\b/i.test(token)) skipDepth += 1;
      else if (/^<\/(?:code|pre)\b/i.test(token)) skipDepth = Math.max(0, skipDepth - 1);
      out += token;
    }
    lastIndex = match.index + token.length;
  }
  out += replaceSegment(src.slice(lastIndex));
  return out;
}
