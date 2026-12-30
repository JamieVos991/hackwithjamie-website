/*
 * Gedeeld script voor alle pagina's.
 * Leest de inhoud uit een Markdown-bestand (zie <body data-bron="...">),
 * maakt daar de pagina van en regelt de zijbalk, zoeken en de sneltoetsen.
 */
(() => {
  'use strict';

  const PAGE = document.body.dataset.page;
  const SOURCE = document.body.dataset.bron;

  const PAGES = {
    logboek: {
      prefix: 'd-',
      words: ['dag gelogd', 'dagen gelogd'],
      all: 'Alle dagen',
      emptyTitle: 'Nog geen dagen',
      emptyText: 'Zet je eerste dag in inhoud/logboek.md.',
    },
    samenvattingen: {
      prefix: 's-',
      groupKey: 'vak',
      words: ['samenvatting', 'samenvattingen'],
      all: 'Alle samenvattingen',
      emptyTitle: 'Nog geen samenvattingen',
      emptyText: 'Zet je eerste samenvatting in inhoud/samenvattingen.md.',
    },
    hacks: {
      prefix: 'h-',
      words: ['lek', 'lekken'],
      all: 'Alle lijsten',
      emptyTitle: 'Geen lekken',
      emptyText: 'De lijsten met lekken konden niet worden geladen.',
    },
    projecten: {
      prefix: 'p-',
      groupKey: 'soort',
      words: ['project', 'projecten'],
      all: 'Alle projecten',
    },
    certificaten: {
      prefix: 'c-',
      groupKey: 'organisatie',
      words: ['certificaat', 'certificaten'],
      all: 'Alle certificaten',
    },
    links: {
      prefix: 'o-',
      words: ['link', 'links'],
      all: 'Alle onderwerpen',
      emptyTitle: 'Nog geen links',
      emptyText: 'Zet je eerste link in inhoud/links.md.',
    },
  };
  const cfg = PAGES[PAGE];
  if (!cfg) return;

  const EMPTY_TITLE = 'nog in te vullen';

  const entries = document.getElementById('entries');
  const nav = document.getElementById('day-nav');
  const days = document.getElementById('days');
  const q = document.getElementById('q');
  const none = document.getElementById('none');
  const countEl = document.getElementById('count');
  const countLabel = document.getElementById('count-label');
  const noResults = document.getElementById('no-results');
  const noResultsTerm = document.getElementById('no-results-term');
  const narrow = matchMedia('(max-width: 60rem)');

  /* ---------- hulpjes ---------- */

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const slug = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'item';
  const parseDate = (s) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((s || '').trim());
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  };
  const isoWeek = (date) => {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const day = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - day);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return { year: d.getUTCFullYear(), week: Math.ceil(((d - yearStart) / 86400000 + 1) / 7) };
  };
  const fmtLong = new Intl.DateTimeFormat('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const fmtDate = new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' });
  const fmtShort = new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'short' });
  const short = (d) => (d ? fmtShort.format(d).replace('.', '') : '');
  const safeUrl = (u) => (/^(https?:|mailto:|\/|\.\/|\.\.\/|#)/i.test(u) || !/^[a-z][a-z0-9+.-]*:/i.test(u) ? u : '#');

  /* ---------- Markdown (een klein, veilig deel ervan) ---------- */

  // Inline: `code`, **vet**, [tekst](adres)
  const inline = (text) => {
    const codes = [];
    let s = String(text).replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return '\u0000' + (codes.length - 1) + '\u0000'; });
    s = esc(s);
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?![*\w])/g, '$1<em>$2</em>');
    s = s.replace(/==([^=\s](?:[^=]*[^=\s])?)==/g, '<mark>$1</mark>');
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => {
      const url = safeUrl(u.replace(/&amp;/g, '&'));
      const ext = /^https?:/i.test(url) ? ' target="_blank" rel="noopener"' : '';
      return '<a href="' + esc(url) + '"' + ext + '>' + t + '</a>';
    });
    return s.replace(/\u0000(\d+)\u0000/g, (_, i) => '<code>' + esc(codes[+i]) + '</code>');
  };

  const figure = (alt, src) =>
    '<figure class="shot"><a href="' + esc(safeUrl(src)) + '" target="_blank" rel="noopener">' +
    '<img src="' + esc(safeUrl(src)) + '" alt="' + esc(alt) + '" loading="lazy" decoding="async"></a>' +
    (alt ? '<figcaption>' + inline(alt) + '</figcaption>' : '') + '</figure>';

  const IMG_LINE = /^!\[([^\]]*)\]\(([^)\s]+)\)\s*$/;

  // Notitieblokken: > [!tip], > [!let op], > [!security] of > [!notitie], met de tekst erachter of op de regels eronder.
  const CALLOUT = {
    tip: ['tip', 'Tip'],
    'let op': ['letop', 'Let op'],
    letop: ['letop', 'Let op'],
    waarschuwing: ['letop', 'Let op'],
    security: ['security', 'Security'],
    beveiliging: ['security', 'Security'],
    notitie: ['notitie', 'Notitie'],
    note: ['notitie', 'Notitie'],
  };

  // Kleuren in codeblokken: ```python, ```bash, ```javascript, ```sql of ```html. Zonder taal blijft het blok grijs.
  const STR = /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/y;
  const SYNTAX = {
    python: [
      ['prompt', /^(?:>>>|\.\.\.)(?= |$)/my],
      ['comment', /#.*/y],
      ['string', /[rbfu]{0,2}(?:"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')/iy],
      ['keyword', /\b(?:and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield|True|False|None)\b/y],
      ['builtin', /\b(?:print|input|int|str|float|bool|len|range|list|dict|set|tuple|open|type|ord|chr|hex|bin|oct|abs|min|max|sum|sorted|enumerate|zip)\b(?=\s*\()/y],
      ['number', /\b(?:0x[0-9a-f]+|\d+(?:\.\d+)?)\b/iy],
    ],
    bash: [
      ['prompt', /^\s*\$(?= |$)/my],
      ['comment', /(?:^|(?<=\s))#.*/my],
      ['string', STR],
      ['keyword', /\b(?:if|then|else|elif|fi|for|while|until|do|done|case|esac|in|function|sudo)\b/y],
      ['builtin', /(?<=(?:^\s*\$ |\|\s*|&&\s*)(?:sudo )?)[\w./-]+/my],
      ['variable',/\$\{?\w+\}?/y],
      ['flag', /(?<=\s)--?[\w-]+/y],
      ['number', /\b\d+(?:\.\d+)*\b/y],
    ],
    javascript: [
      ['comment', /\/\/.*|\/\*[\s\S]*?\*\//y],
      ['string', /`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/y],
      ['keyword', /\b(?:let|const|var|function|return|if|else|for|while|do|break|continue|switch|case|default|new|class|import|export|from|as|async|await|try|catch|finally|throw|typeof|of|in|true|false|null|undefined)\b/y],
      ['builtin', /\b(?:console|Math|Number|String|JSON|parseInt|parseFloat|prompt|alert|document|window|require)\b/y],
      ['number', /\b\d+(?:\.\d+)?\b/y],
    ],
    sql: [
      ['comment', /--.*|\/\*[\s\S]*?\*\//y],
      ['string', /'(?:''|[^'])*'/y],
      ['keyword', /\b(?:SELECT|FROM|WHERE|ORDER|BY|ASC|DESC|AND|OR|NOT|IN|LIKE|BETWEEN|IS|NULL|AS|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|DROP|ALTER|JOIN|LEFT|RIGHT|INNER|ON|GROUP|HAVING|LIMIT|DISTINCT)\b/iy],
      ['builtin', /\b(?:COUNT|SUM|AVG|MIN|MAX)\b(?=\s*\()/iy],
      ['number', /\b\d+(?:\.\d+)?\b/y],
    ],
    html: [
      ['comment', /<!--[\s\S]*?-->/y],
      ['keyword', /<\/?[a-z][\w-]*|\/?>/iy],
      ['builtin', /\b[\w-]+(?==)/y],
      ['string', STR],
    ],
  };
  const LANG = { py: 'python', python: 'python', bash: 'bash', sh: 'bash', shell: 'bash', console: 'bash', terminal: 'bash', html: 'html', htm: 'html', xml: 'html', js: 'javascript', javascript: 'javascript', node: 'javascript', sql: 'sql' };

  const highlight = (code, lang) => {
    const rules = SYNTAX[LANG[lang]];
    if (!rules) return esc(code);
    // Terminal met $ prompts: alleen de commando's kleuren, de uitvoer eronder blijft gewoon.
    const lines = code.split('\n');
    if (LANG[lang] === 'bash' && lines.some((l) => /^\s*\$( |$)/.test(l))) {
      return lines.map((l) => (/^\s*\$( |$)/.test(l) ? tokens(l, rules) : esc(l))).join('\n');
    }
    return tokens(code, rules);
  };

  const tokens = (code, rules) => {
    let out = '', plain = '', pos = 0;
    while (pos < code.length) {
      let hit = null;
      for (const [kind, re] of rules) {
        re.lastIndex = pos;
        const m = re.exec(code);
        if (m && m[0]) { hit = [kind, m[0]]; break; }
      }
      if (hit) {
        out += esc(plain) + '<span class="tk-' + hit[0] + '">' + esc(hit[1]) + '</span>';
        plain = '';
        pos += hit[1].length;
      } else {
        const word = /\w+|[^\w]/y;
        word.lastIndex = pos;
        const w = word.exec(code)[0];
        plain += w;
        pos += w.length;
      }
    }
    return out + esc(plain);
  };

  // Blokken: alinea's, lijsten, code, afbeeldingen. Lijsten met **begrip**: uitleg worden een begrippenlijst.
  const blocks = (lines) => {
    const out = [];
    let para = [];
    const flush = () => { if (para.length) { out.push('<p>' + inline(para.join(' ')) + '</p>'); para = []; } };
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const t = line.trim();
      if (t.startsWith('```')) {
        flush();
        const lang = t.slice(3).trim().toLowerCase();
        const code = [];
        for (i++; i < lines.length && !lines[i].trim().startsWith('```'); i++) code.push(lines[i]);
        out.push('<div class="codeblock"><button type="button" class="copy" data-label="Kopieer" aria-label="Kopieer de code"></button>' +
          '<pre class="log"><code>' + highlight(code.join('\n'), lang) + '</code></pre></div>');
        continue;
      }
      if (t.startsWith('>')) {
        flush();
        const body = [];
        for (; i < lines.length && lines[i].trim().startsWith('>'); i++) body.push(lines[i].trim().replace(/^>\s?/, ''));
        i--;
        const kop = /^\[!([^\]]+)\]\s*/.exec(body[0]);
        // > [!vraag] De vraag, met het antwoord op de regels eronder. Het antwoord klapt open als je op de vraag klikt.
        if (kop && kop[1].trim().toLowerCase() === 'vraag') {
          out.push('<details class="vraag"><summary>' + inline(body[0].slice(kop[0].length)) + '</summary><div class="vraag-antwoord">' + blocks(body.slice(1)) + '</div></details>');
          continue;
        }
        const soort = CALLOUT[kop ? kop[1].trim().toLowerCase() : 'notitie'] || CALLOUT.notitie;
        if (kop) body[0] = body[0].slice(kop[0].length);
        out.push('<aside class="callout callout-' + soort[0] + '"><p class="callout-kop">' + soort[1] + '</p>' + blocks(body) + '</aside>');
        continue;
      }
      const img = IMG_LINE.exec(t);
      if (img) { flush(); out.push(figure(img[1], img[2])); continue; }
      if (/^[-*]\s+/.test(t) || /^\d+[.)]\s+/.test(t)) {
        flush();
        const ordered = /^\d/.test(t);
        const items = [];
        for (; i < lines.length; i++) {
          const l = lines[i].trim();
          if (ordered ? /^\d+[.)]\s+/.test(l) : /^[-*]\s+/.test(l)) items.push(l.replace(/^([-*]|\d+[.)])\s+/, ''));
          else if (l && items.length && /^\s{2,}/.test(lines[i])) items[items.length - 1] += ' ' + l;
          else { i--; break; }
        }
        const terms = items.map((it) => /^\*\*([^*]+)\*\*\s*[:–-]\s*(.+)$/.exec(it) || /^(`[^`]+`)\s*:\s*(.+)$/.exec(it));
        if (!ordered && terms.every(Boolean)) {
          // Past een stuk code niet in de smalle kolom, dan krijgt de hele lijst een bredere opmaak
          const long = terms.some((m) => /^`[^`]{17,}`$/.test(m[1]));
          out.push('<dl class="terms' + (long ? ' terms-code' : '') + '">' + terms.map((m) => '<div><dt>' + inline(m[1]) + '</dt><dd>' + inline(m[2]) + '</dd></div>').join('') + '</dl>');
        } else {
          const tag = ordered ? 'ol' : 'ul';
          out.push('<' + tag + '>' + items.map((it) => '<li>' + inline(it) + '</li>').join('') + '</' + tag + '>');
        }
        continue;
      }
      if (!t) { flush(); continue; }
      para.push(t);
    }
    flush();
    return out.join('');
  };

  // Bestand opdelen in stukken tussen regels met alleen --- (niet binnen codeblokken).
  const parseFile = (text) => {
    text = text.replace(/\r\n?/g, '\n').replace(/<!--[\s\S]*?-->/g, '');
    const chunks = [[]];
    let fence = false;
    for (const line of text.split('\n')) {
      if (line.trim().startsWith('```')) fence = !fence;
      if (!fence && line.trim() === '---') chunks.push([]);
      else chunks[chunks.length - 1].push(line);
    }
    return chunks.slice(1).map((lines) => {
      const meta = {};
      let i = 0;
      while (i < lines.length && !lines[i].trim()) i++;
      for (; i < lines.length; i++) {
        const m = /^([A-Za-zÀ-ɏ]+)\s*:\s*(.*)$/.exec(lines[i]);
        if (!m) break;
        meta[m[1].toLowerCase()] = m[2].trim();
      }
      return { meta, body: lines.slice(i) };
    }).filter((e) => Object.keys(e.meta).length || e.body.some((l) => l.trim()));
  };

  // Body opdelen in vakken per ## kop.
  const sections = (body) => {
    const out = [];
    let cur = { title: '', lines: [] };
    for (const line of body) {
      // ## is een vak, ### een vak dat in het submenu onder het vorige ## vak valt
      const m = /^(#{2,3})\s+(.+)$/.exec(line.trim());
      if (m) { out.push(cur); cur = { title: m[2].trim(), lines: [], deep: m[1].length === 3 }; } else cur.lines.push(line);
    }
    out.push(cur);
    return out.filter((s) => s.title || s.lines.some((l) => l.trim()));
  };

  const tagsHtml = (meta) => {
    const tags = (meta.labels || '').split(',').map((s) => s.trim()).filter(Boolean);
    return tags.length ? '<ul class="tags">' + tags.map((t) => '<li class="chip">' + esc(t) + '</li>').join('') + '</ul>' : '';
  };
  const coverHtml = (meta) => (meta.afbeelding ? figure(meta.onderschrift || '', meta.afbeelding) : '');

  /* ---------- pagina opbouwen ---------- */

  const usedIds = new Set();
  const uniqueId = (base) => { let id = base, n = 2; while (usedIds.has(id)) id = base + '-' + n++; usedIds.add(id); return id; };

  const build = (items) => {
    let list;
    if (PAGE === 'logboek') {
      list = items.map((e) => ({ ...e, date: parseDate(e.meta.datum) })).filter((e) => e.date)
        .sort((a, b) => a.date - b.date);
    } else if (PAGE === 'links') {
      list = items.filter((e) => e.meta.onderwerp).sort((a, b) => a.meta.onderwerp.localeCompare(b.meta.onderwerp, 'nl'));
    } else {
      const g = (e) => (e.meta[cfg.groupKey] || 'Overig').trim();
      list = items.filter((e) => e.meta.titel).map((e) => ({ ...e, date: parseDate(e.meta.datum), group: g(e) }))
        .sort((a, b) => a.group.localeCompare(b.group, 'nl') || (a.meta.datum || '').localeCompare(b.meta.datum || '') || a.meta.titel.localeCompare(b.meta.titel, 'nl', { numeric: true }));
    }

    const html = list.map((e, i) => {
      const m = e.meta;
      if (PAGE === 'logboek') {
        e.id = uniqueId(cfg.prefix + m.datum);
        e.title = m.titel || 'Dag ' + (i + 1);
        e.empty = !m.titel || m.titel.trim().toLowerCase() === EMPTY_TITLE;
        const secs = sections(e.body);
        const panels = secs.length
          ? secs.map((s) => '<section>' + (s.title ? '<h3>' + inline(s.title) + '</h3>' : '') + blocks(s.lines) + '</section>').join('')
          : '<section><p class="muted">Nog niet ingevuld.</p></section>';
        return '<article class="day" id="' + e.id + '">' +
          '<p class="day__meta"><span class="day__num">Dag ' + (i + 1) + '</span>' + (m.tijd ? ' <span class="measured">' + esc(m.tijd) + '</span>' : '') + '</p>' +
          '<time class="day__date" datetime="' + esc(m.datum) + '">' + esc(fmtLong.format(e.date)) + '</time>' +
          '<h2>' + inline(e.title) + '</h2>' + coverHtml(m) +
          '<div class="panels">' + panels + '</div>' + tagsHtml(m) + '</article>';
      }
      if (PAGE === 'links') {
        e.id = uniqueId(cfg.prefix + slug(m.onderwerp));
        e.title = m.onderwerp;
        const rows = [];
        for (const line of e.body) {
          const t = line.trim();
          if (/^[-*]\s+/.test(t)) rows.push(t.replace(/^[-*]\s+/, ''));
          else if (t && rows.length) rows[rows.length - 1] += ' ' + t;
        }
        e.rows = rows.length;
        const li = rows.map((r) => {
          const lm = /^\[([^\]]+)\]\(([^)\s]+)\)\s*[–:-]?\s*(.*)$/.exec(r);
          if (!lm) return '<li class="link"><p>' + inline(r) + '</p></li>';
          const url = safeUrl(lm[2]);
          let host = '';
          try { host = new URL(url, location.href).hostname.replace(/^www\./, ''); } catch (err) { /* geen geldig adres */ }
          return '<li class="link"><a href="' + esc(url) + '" target="_blank" rel="noopener">' + inline(lm[1]) + '</a>' +
            (host ? '<span class="host measured">' + esc(host) + '</span>' : '') +
            (lm[3] ? '<p>' + inline(lm[3]) + '</p>' : '') + '</li>';
        }).join('');
        return '<article class="day" id="' + e.id + '"><h2 class="note__title">' + inline(e.title) + '</h2>' +
          '<ul class="panels links">' + li + '</ul></article>';
      }
      // samenvattingen, projecten, certificaten en hacks
      e.id = uniqueId(cfg.prefix + slug(m.titel));
      e.title = m.titel;
      const secs = sections(e.body);
      return '<article class="day" id="' + e.id + '">' +
        '<p class="day__meta"><span class="day__num">' + esc(e.group) + '</span>' +
        (e.date ? ' <time class="measured" datetime="' + esc(m.datum) + '">' + esc(fmtDate.format(e.date)) + '</time>' : '') + '</p>' +
        '<h2 class="note__title">' + inline(e.title) + '</h2>' + coverHtml(m) +
        (secs.length ? '<div class="panels">' + secs.map((s) => '<section' + (s.title ? ' id="' + uniqueId(e.id + '--' + slug(s.title)) + '"' : '') + (s.deep ? ' class="is-deep"' : '') + '>' + (s.title ? '<h3>' + inline(s.title) + '</h3>' : '') + blocks(s.lines) + '</section>').join('') + '</div>' : '') +
        tagsHtml(m) + '</article>';
    }).join('');

    entries.innerHTML = html;
    list.forEach((e) => { e.el = document.getElementById(e.id); });

    // Afbeelding die niet bestaat: laat zien welk pad niet klopt.
    entries.querySelectorAll('figure.shot img').forEach((img) => {
      img.addEventListener('error', () => {
        const fig = img.closest('figure');
        fig.classList.add('is-missing');
        fig.querySelector('a').replaceWith(Object.assign(document.createElement('p'), { textContent: 'Afbeelding niet gevonden: ' + img.getAttribute('src') }));
      }, { once: true });
    });
    return list;
  };

  const showMessage = (title, text) => {
    entries.innerHTML = '<div class="no-results"><h2>' + esc(title) + '</h2><p>' + esc(text) + '</p></div>';
  };

  /* ---------- lekken van buiten (alleen op Hacks) ---------- */

  // Twee bronnen, allebei zonder account te gebruiken:
  //  - NVD: alle CVE's, ook in software zelf (PHP, Windows, routers). Wij tonen de kritieke van de laatste 30 dagen.
  //  - GitHub Advisory Database: nagekeken lekken in pakketten (npm, pip, composer).
  // Beide hebben een limiet per bezoeker, daarom bewaart de browser het resultaat een tijdje.
  const SEVERITY = { critical: 'Kritiek', high: 'Hoog', medium: 'Middel', low: 'Laag' };
  const FEED_SHOWN = 10;
  const fmtFeedDate = new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

  const cached = async (key, maxAge, load) => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(key) || 'null');
      if (saved && Date.now() - saved.at < maxAge) return saved.items;
    } catch (err) { /* niets bewaard */ }
    const items = await load();
    try { sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), items })); } catch (err) { /* opslag vol of uit */ }
    return items;
  };
  const tooMany = (status) => status === 403 || status === 429;

  // Software die je kunt volgen: de naam die je in inhoud/hacks.md zet, en wie bij NVD de lekken meldt.
  const WATCHABLE = {
    php: { label: 'PHP', source: 'security@php.net' },
    microsoft: { label: 'Microsoft', source: 'secure@microsoft.com' },
    windows: { label: 'Microsoft', source: 'secure@microsoft.com' },
    chrome: { label: 'Chrome', source: 'chrome-cve-admin@google.com' },
    linux: { label: 'Linux', source: '416baaa9-dc9f-4396-8d5f-8c081fb06d67' },
    apache: { label: 'Apache', source: 'security@apache.org' },
    mozilla: { label: 'Mozilla', source: 'security@mozilla.org' },
    firefox: { label: 'Mozilla', source: 'security@mozilla.org' },
    apple: { label: 'Apple', source: 'product-security@apple.com' },
  };
  const WATCH_MAX = 4; // NVD staat zonder account 5 vragen per 30 seconden toe

  // Leest de regel  volg: php, chrome  boven de eerste --- in inhoud/hacks.md
  const readWatch = (text) => {
    const head = text.replace(/\r\n?/g, '\n').replace(/<!--[\s\S]*?-->/g, '').split(/^---\s*$/m)[0];
    const m = /^volg\s*:\s*(.+)$/im.exec(head);
    const names = m ? m[1].split(',').map((s) => s.trim().toLowerCase()).filter(Boolean) : [];
    const watch = [];
    const unknown = [];
    for (const n of names) {
      const w = WATCHABLE[n];
      if (!w) unknown.push(n);
      else if (!watch.some((x) => x.source === w.source)) watch.push({ key: n, ...w });
    }
    return { watch: watch.slice(0, WATCH_MAX), unknown };
  };

  const FEEDS = [
    {
      id: 'h-kritieke-lekken',
      title: 'Kritieke lekken',
      source: 'NVD',
      intro: (watch) => 'Kritieke lekken (score 9 of hoger) van de afgelopen 30 dagen uit de National Vulnerability Database. Nieuwste eerst.' +
        (watch.length ? ' Van software die je volgt (' + watch.map((w) => w.label).join(', ') + ') zie je alle kritieke lekken, ook die alleen een CVSS 4.0-score hebben.' : ''),
      load: (watch) => cached('lekken-nvd-' + watch.map((w) => w.key).join('-'), 60 * 60 * 1000, async () => {
        const iso = (d) => d.toISOString().slice(0, 23) + 'Z';
        const end = new Date();
        const range = '&pubStartDate=' + iso(new Date(end - 30 * 864e5)) + '&pubEndDate=' + iso(end);
        const base = 'https://services.nvd.nist.gov/rest/json/cves/2.0?resultsPerPage=2000' + range;
        const get = async (query, label) => {
          const r = await fetch(base + query);
          if (!r.ok) throw new Error(tooMany(r.status) ? 'NVD is even druk, probeer het over een minuut opnieuw' : 'NVD gaf ' + r.status);
          return ((await r.json()).vulnerabilities || []).map(({ cve }) => ({ cve, label }));
        };
        // Eén vraag voor alle kritieke lekken (NVD kan alleen op CVSS 3 filteren),
        // plus één per gevolgde software, waarvan we zelf de score controleren.
        const batches = await Promise.all([
          get('&cvssV3Severity=CRITICAL', ''),
          ...watch.map((w) => get('&sourceIdentifier=' + encodeURIComponent(w.source), w.label)),
        ]);
        const seen = new Map();
        for (const { cve, label } of batches.flat()) {
          const m = cve.metrics || {};
          const scores = [...(m.cvssMetricV40 || []), ...(m.cvssMetricV31 || []), ...(m.cvssMetricV30 || [])].map((x) => x.cvssData.baseScore);
          const score = scores.length ? Math.max(...scores) : 0;
          if (score < 9) continue;
          const old = seen.get(cve.id);
          if (old) { if (label && !old.label) old.label = label; continue; }
          const text = ((cve.descriptions || []).find((d) => d.lang === 'en') || {}).value || '';
          const first = text.replace(/\s+/g, ' ').trim().split(/(?<=\.)\s/)[0];
          seen.set(cve.id, {
            id: cve.id,
            label,
            severity: 'critical',
            summary: first.length > 180 ? first.slice(0, 177).trimEnd() + '\u2026' : first,
            url: 'https://nvd.nist.gov/vuln/detail/' + cve.id,
            published: cve.published + (/[zZ]|[+-]\d\d:\d\d$/.test(cve.published) ? '' : 'Z'),
            score,
          });
        }
        return [...seen.values()]
          .map((x) => ({ ...x, meta: [x.label, x.id, 'score ' + x.score] }))
          .sort((x, y) => y.published.localeCompare(x.published));
      }),
    },
    {
      id: 'h-lekken-in-pakketten',
      title: 'Lekken in pakketten',
      source: 'GitHub Advisory Database',
      intro: 'De tien nieuwste nagekeken lekken in open-source pakketten, zoals npm, pip en composer.',
      load: () => cached('lekken-github', 30 * 60 * 1000, async () => {
        const r = await fetch('https://api.github.com/advisories?type=reviewed&per_page=10&sort=published&direction=desc',
          { headers: { Accept: 'application/vnd.github+json' } });
        if (!r.ok) throw new Error(tooMany(r.status) ? 'even te vaak opgehaald, probeer het over een uur opnieuw' : 'GitHub gaf ' + r.status);
        return (await r.json()).map((a) => ({
          severity: a.severity,
          summary: a.summary,
          url: a.html_url,
          published: a.published_at,
          meta: [[...new Set((a.vulnerabilities || []).map((v) => v.package && v.package.name && (v.package.ecosystem + ': ' + v.package.name)).filter(Boolean))].slice(0, 2).join(', '), a.cve_id || a.ghsa_id],
        }));
      }),
    },
  ];

  let watched = { watch: [], unknown: [] };
  const feedArticle = (feed, items, error) => {
    const el = document.createElement('article');
    el.className = 'day feed';
    el.id = feed.id;
    const rows = items ? items.map((a, i) => {
      const meta = [...a.meta, fmtFeedDate.format(new Date(a.published)).replace('.', '')].filter(Boolean).join(' \u00b7 ');
      return '<li class="link lek' + (i >= FEED_SHOWN && !a.label ? ' is-extra' : '') + (a.label ? ' is-gevolgd' : '') + '">' +
        '<span class="ernst" data-ernst="' + esc(a.severity) + '">' + esc(SEVERITY[a.severity] || 'Onbekend') + '</span>' +
        '<a href="' + esc(safeUrl(a.url)) + '" target="_blank" rel="noopener">' + esc(a.summary) + '</a>' +
        '<span class="host measured">' + esc(meta) + '</span></li>';
    }).join('') : '<li class="link"><p>Kon niet worden opgehaald: ' + esc(error) + '.</p></li>';
    const empty = items && !items.length ? '<li class="link"><p>Geen lekken gevonden.</p></li>' : '';
    const extra = items ? items.filter((a, i) => i >= FEED_SHOWN && !a.label).length : 0;
    const more = extra > 0
      ? '<button type="button" class="btn feed-more">Toon alle ' + items.length + '</button>' : '';
    el.innerHTML = '<p class="day__meta"><span class="day__num">' + esc(feed.source) + '</span></p>' +
      '<h2 class="note__title">' + esc(feed.title) + '</h2>' +
      '<p class="feed-intro">' + esc(typeof feed.intro === 'function' ? feed.intro(watched.watch) : feed.intro) + ' Klik voor de details en de oplossing.' +
      (watched.unknown.length && feed.id === 'h-kritieke-lekken' ? ' Niet herkend in volg: ' + esc(watched.unknown.join(', ')) + '.' : '') + '</p>' +
      '<ul class="panels links">' + rows + empty + '</ul>' + more;
    const btn = el.querySelector('.feed-more');
    if (btn) btn.addEventListener('click', () => { el.classList.add('is-open'); btn.remove(); });
    return { el, id: el.id, title: feed.title, group: 'Lijsten', extern: true, rows: items ? items.length : 0 };
  };

  const loadFeeds = (text) => { watched = readWatch(text); return Promise.all(FEEDS.map((feed) => feed.load(watched.watch)
    .then((items) => feedArticle(feed, items))
    .catch((err) => feedArticle(feed, null, err.message === 'Failed to fetch' ? 'geen verbinding met ' + feed.source : err.message)))); };

  /* ---------- zijbalk, zoeken en toetsen ---------- */

  const start = (list) => {
    const units = list.map((e) => e.el);
    const total = PAGE === 'links' ? list.reduce((n, e) => n + e.rows, 0) : list.length;
    const own = list.filter((e) => !e.extern);
    const counted = PAGE === 'logboek' ? own.filter((e) => !e.empty).length
      : PAGE === 'hacks' ? list.reduce((n, e) => n + (e.rows || 0), 0)
      : PAGE === 'links' ? total : own.length;
    // De teller boven het zoekveld: het totaal, of tijdens het zoeken hoeveel er gevonden zijn
    const setCount = (found) => {
      countEl.textContent = found ?? counted;
      countLabel.textContent = found != null ? 'gevonden' : counted === 1 ? cfg.words[0] : cfg.words[1];
    };
    setCount();
    countEl.parentElement.setAttribute('aria-live', 'polite');

    if (!own.length) {
      // Staan er al lekken van buiten, dan is de pagina niet leeg en is de melding niet nodig.
      if (!list.length && cfg.emptyTitle) showMessage(cfg.emptyTitle, cfg.emptyText);
    }

    // Lijst links
    const links = new Map();
    const counts = new Map();
    const subLinks = new Map();
    let currentKey = null, ol = null;
    const addGroup = (label) => {
      const group = document.createElement('div');
      group.className = 'week';
      const h = document.createElement('h2');
      h.textContent = label;
      ol = document.createElement('ol');
      ol.className = 'spine';
      group.append(h, ol);
      nav.appendChild(group);
    };
    if (PAGE === 'links' && list.length) addGroup('Onderwerpen');
    list.forEach((e) => {
      if (PAGE === 'logboek') {
        const { year, week } = isoWeek(e.date);
        const key = year + '-' + week;
        if (key !== currentKey) { currentKey = key; addGroup('Week ' + week + (year !== new Date().getFullYear() ? ', ' + year : '')); }
      } else if (PAGE !== 'links' && e.group !== currentKey) {
        currentKey = e.group;
        addGroup(e.group);
      }
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = '#' + e.id;
      const d = document.createElement('span');
      d.className = 'measured';
      d.textContent = PAGE === 'links' ? e.rows : short(e.date);
      const t = document.createElement('span');
      t.className = 't';
      t.textContent = e.el.querySelector('h2').textContent;
      if (e.empty) a.classList.add('is-empty');
      a.append(d, t);
      li.appendChild(a);
      ol.appendChild(li);
      links.set(e.el, a);
      if (PAGE === 'links') counts.set(e.el, d);

      // Submenu: de kopjes van deze samenvatting, met een knop om het open en dicht te klappen
      const secs = [...e.el.querySelectorAll(':scope > .panels > section[id]')];
      if (secs.length > 1) {
        const sub = document.createElement('ol');
        sub.className = 'sub';
        const items = secs.map((sec) => {
          const sli = document.createElement('li');
          const sa = document.createElement('a');
          sa.href = '#' + sec.id;
          sa.textContent = sec.querySelector('h3').textContent;
          if (sec.classList.contains('is-deep')) sli.className = 'deep';
          sli.appendChild(sa);
          sub.appendChild(sli);
          return [sec, sa];
        });
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'fold';
        btn.setAttribute('aria-expanded', 'false');
        btn.setAttribute('aria-label', 'Kopjes van ' + t.textContent + ' tonen');
        sub.id = e.id + '--menu';
        btn.setAttribute('aria-controls', sub.id);
        li.classList.add('has-sub');
        li.append(btn, sub);
        subLinks.set(e.el, items);
      }
    });

    const setSummary = (shown, term) => {
      days.querySelector('summary').textContent = term
        ? 'Gevonden (' + shown + ' van ' + total + ')'
        : cfg.all + ' (' + list.length + ')';
    };
    setSummary(total, '');

    // Huidige markeren
    const setCurrent = (el) => links.forEach((a, art) => a.setAttribute('aria-current', art === el ? 'true' : 'false'));
    const fold = (li, open) => {
      li.classList.toggle('is-open', open);
      li.querySelector('.fold').setAttribute('aria-expanded', String(open));
    };
    // Klapt iemand een antwoord zelf open of dicht, dan laat zoeken het verder met rust
    entries.addEventListener('click', (ev) => {
      const d = ev.target.closest('details.vraag > summary') && ev.target.closest('details.vraag');
      if (d) delete d.dataset.zoek;
    });
    nav.addEventListener('click', (ev) => {
      const btn = ev.target.closest('.fold');
      if (btn) fold(btn.parentElement, !btn.parentElement.classList.contains('is-open'));
    });
    const setSub = (el, line) => {
      const items = subLinks.get(el);
      if (!items) return;
      let cur = null;
      for (const [sec] of items) { if (sec.getBoundingClientRect().top <= line) cur = sec; else break; }
      items.forEach(([sec, a]) => a.setAttribute('aria-current', sec === cur ? 'true' : 'false'));
    };
    const visible = () => units.filter((el) => !el.hidden);
    let ticking = false;
    const track = () => {
      ticking = false;
      const line = innerHeight * 0.3;
      let cur = visible()[0];
      for (const el of visible()) { if (el.getBoundingClientRect().top <= line) cur = el; else break; }
      if (cur) { setCurrent(cur); setSub(cur, line); }
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(track); } }, { passive: true });

    // Beginpunt: een #adres, of in het logboek de laatste dag tot en met vandaag.
    const fromHash = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    let first = fromHash ? units.find((el) => el.contains(fromHash)) || null : null;
    if (!first && PAGE === 'logboek' && list.length) {
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      const past = list.filter((e) => e.date <= now);
      first = past.length ? past[past.length - 1].el : null;
    }
    setCurrent(first || units[0]);
    const target = first && first.contains(fromHash) ? fromHash : first;
    if (target && target !== units[0]) {
      history.scrollRestoration = 'manual';
      target.scrollIntoView({ block: 'start', behavior: 'instant' });
      setSub(first, innerHeight * 0.3);
      if (target !== first && subLinks.has(first)) fold(links.get(first).parentElement, true);
      if (days.open) links.get(first).parentElement.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      // Het lettertype komt soms pas later binnen en dan verschuift alle tekst. Ga dan nog een keer
      // naar de goede plek, behalve als iemand zelf al iets heeft gedaan.
      const moved = new AbortController();
      for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
        addEventListener(type, () => moved.abort(), { passive: true, signal: moved.signal });
      }
      const again = () => { if (!moved.signal.aborted && !first.hidden) target.scrollIntoView({ block: 'start', behavior: 'instant' }); };
      const settle = () => document.fonts.ready.then(() => requestAnimationFrame(() => { again(); moved.abort(); }));
      if (document.readyState === 'complete') settle();
      else addEventListener('load', settle, { once: true });
    }

    // Zoekwoorden markeren
    const canMark = 'highlights' in CSS && typeof Highlight === 'function';
    const mark = (term) => {
      if (!canMark) return;
      CSS.highlights.delete('zoek');
      if (!term) return;
      const ranges = [];
      for (const root of [entries, nav]) {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
          acceptNode: (n) => (n.parentElement.closest('[hidden]') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
        });
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          const text = n.textContent.toLowerCase();
          for (let i = text.indexOf(term); i !== -1; i = text.indexOf(term, i + term.length)) {
            const r = new Range();
            r.setStart(n, i);
            r.setEnd(n, i + term.length);
            ranges.push(r);
          }
        }
      }
      if (ranges.length) CSS.highlights.set('zoek', new Highlight(...ranges));
    };

    // Op je plek blijven als de zoekresultaten veranderen, ook als je het zoekveld leegmaakt.
    // Onthoudt het blok dat je nu leest en schuift de pagina zo dat het op dezelfde hoogte blijft staan.
    // Op smalle schermen niet: daar staat het zoekveld boven de tekst en zou het tijdens het typen uit beeld schuiven.
    let place = null;
    const savePlace = () => {
      const line = innerHeight * 0.3;
      const shown = visible();
      if (!shown.length) return;
      let unit = shown[0];
      for (const el of shown) { if (el.getBoundingClientRect().top <= line) unit = el; else break; }
      let block = unit;
      for (const el of unit.querySelectorAll('.panels > *, .panels > section > *')) {
        const box = el.getBoundingClientRect();
        if (box.height && box.top <= line) block = el;
      }
      place = { unit, block, top: block.getBoundingClientRect().top };
    };
    const restorePlace = () => {
      const shown = visible();
      if (!place || !shown.length) return;
      const stays = !place.unit.hidden;
      const unit = stays ? place.unit : shown[0];
      const row = links.get(unit).parentElement.getBoundingClientRect();
      const box = days.getBoundingClientRect();
      if (row.top < box.top || row.bottom > box.bottom) days.scrollTop += row.top - box.top - box.height / 3;
      if (!stays) unit.scrollIntoView({ block: 'start', behavior: 'instant' });
      else if (place.block.getClientRects().length) {
        scrollBy({ top: place.block.getBoundingClientRect().top - place.top, behavior: 'instant' });
      }
      track();
    };

    // Met twee knoppen door de zoekresultaten: op Links en Hacks per regel, anders per samenvatting, dag enzovoort
    const found = document.createElement('span');
    found.className = 'found';
    found.hidden = true;
    found.innerHTML = '<span class="found-pos" aria-hidden="true"></span>' +
      '<button type="button" class="found-btn" data-step="-1" aria-label="Vorige resultaat" title="Vorige resultaat"></button>' +
      '<button type="button" class="found-btn is-next" data-step="1" aria-label="Volgende resultaat" title="Volgende resultaat"></button>';
    const countRow = document.createElement('div');
    countRow.className = 'count-row';
    countEl.parentElement.replaceWith(countRow);
    countRow.append(countEl.parentElement, found);
    let at = -1;
    const results = () => visible().flatMap((el) => {
      const rows = [...el.querySelectorAll('li.link:not([hidden])')];
      return rows.length ? rows : [el];
    });
    // De plek van het zoekwoord in een resultaat, of anders het begin van het resultaat
    const firstHit = (el, term) => {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const i = n.textContent.toLowerCase().indexOf(term);
        if (i === -1) continue;
        const range = new Range();
        range.setStart(n, i);
        range.setEnd(n, i + term.length);
        if (range.getClientRects().length) return range;
      }
      // Staat het woord alleen in de naam van het onderwerp, kleur dan de link zelf
      const link = el.matches('li.link') && el.querySelector('a');
      if (!link) return null;
      const range = new Range();
      range.selectNodeContents(link);
      return range;
    };
    const showPos = (n) => { found.querySelector('.found-pos').textContent = at < 0 ? n + ' gevonden' : (at + 1) + ' van ' + n; };
    const goFound = (step) => {
      const term = q.value.trim().toLowerCase();
      const all = term ? results() : [];
      if (!all.length) return;
      at = at < 0 ? (step > 0 ? 0 : all.length - 1) : (at + step + all.length) % all.length;
      const el = all[at];
      const unit = units.find((u) => u.contains(el));
      const hit = firstHit(el, term);
      scrollBy({ top: (hit || el).getBoundingClientRect().top - innerHeight * 0.2, behavior: 'instant' });
      if (canMark) {
        CSS.highlights.delete('zoek-nu');
        if (hit) { const h = new Highlight(hit); h.priority = 1; CSS.highlights.set('zoek-nu', h); }
      }
      setCurrent(unit);
      const row = links.get(unit).getBoundingClientRect();
      const box = days.getBoundingClientRect();
      if (!narrow.matches && (row.top < box.top || row.bottom > box.bottom)) days.scrollTop += row.top - box.top - box.height / 3;
      countEl.textContent = at + 1;
      countLabel.textContent = 'van ' + all.length + ' gevonden';
      showPos(all.length);
    };
    found.addEventListener('click', (ev) => {
      const btn = ev.target.closest('.found-btn');
      if (btn) goFound(Number(btn.dataset.step));
    });
    // Enter in het zoekveld is volgende, Shift + Enter is vorige
    q.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' && !ev.isComposing) { ev.preventDefault(); goFound(ev.shiftKey ? -1 : 1); }
    });

    // Zoeken
    let ready = false;
    q.addEventListener('input', () => {
      const keep = ready && !narrow.matches;
      if (keep) savePlace();
      const term = q.value.trim().toLowerCase();
      let shown = 0;
      list.forEach((e) => {
        let hit;
        if (PAGE === 'links' || e.extern) {
          // Per link of lek zoeken, niet per hele lijst
          const topicHit = term && e.title.toLowerCase().includes(term);
          hit = 0;
          e.el.querySelectorAll(e.extern ? 'li.lek' : 'li.link').forEach((li) => {
            const ok = !term || topicHit || li.textContent.toLowerCase().includes(term);
            li.hidden = !ok;
            if (ok) hit++;
          });
          if (counts.has(e.el)) counts.get(e.el).textContent = hit;
        } else {
          hit = !term || e.el.textContent.toLowerCase().includes(term) ? 1 : 0;
        }
        if (!term) hit = hit || 1; // zonder zoekwoord is alles te zien, ook een lijst die niet geladen is
        e.el.hidden = !hit;
        links.get(e.el).parentElement.hidden = !hit;
        shown += hit;
      });
      nav.querySelectorAll('.week').forEach((g) => { g.hidden = !g.querySelector(':scope > ol > li:not([hidden])'); });
      none.hidden = shown > 0;
      noResults.hidden = shown > 0 || !term || !list.length;
      noResultsTerm.textContent = '“' + q.value.trim() + '”';
      setSummary(shown, term);
      setCount(term ? shown : null);
      at = -1;
      found.hidden = !term || !shown;
      showPos(shown);
      if (canMark) CSS.highlights.delete('zoek-nu');
      entries.querySelectorAll('.feed').forEach((f) => f.classList.toggle('is-searching', !!term));
      // Quizantwoorden met het zoekwoord erin klappen open. Wat zoeken heeft opengeklapt, gaat weer dicht als het woord verandert.
      entries.querySelectorAll('details.vraag').forEach((d) => {
        const hit = !!term && d.querySelector('.vraag-antwoord').textContent.toLowerCase().includes(term);
        if (hit && !d.open) { d.open = true; d.dataset.zoek = ''; }
        else if (!hit && 'zoek' in d.dataset) { d.open = false; delete d.dataset.zoek; }
      });
      mark(term);
      if (keep) restorePlace();
    });
    document.getElementById('clear-search').addEventListener('click', () => {
      q.value = '';
      q.dispatchEvent(new Event('input'));
      q.focus({ preventScroll: !narrow.matches });
    });

    // Zoekwoord onthouden als je de pagina ververst (per pagina, tot je het tabblad sluit)
    const KEY = 'zoek:' + PAGE;
    const store = (fn) => { try { return fn(sessionStorage); } catch { return null; } };
    q.addEventListener('input', () => store((s) => (q.value.trim() ? s.setItem(KEY, q.value) : s.removeItem(KEY))));
    const saved = store((s) => s.getItem(KEY));
    if (saved && !q.value) q.value = saved;
    if (q.value.trim()) q.dispatchEvent(new Event('input'));
    ready = true;

    // Toetsen: k = volgende, j = vorige, / = zoeken
    document.addEventListener('keydown', (e) => {
      if ((e.target instanceof Element && e.target.closest('input, textarea')) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === '/') { e.preventDefault(); q.focus(); return; }
      if (e.key !== 'j' && e.key !== 'k') return;
      const shown = visible();
      const cur = shown.findIndex((el) => links.get(el).getAttribute('aria-current') === 'true');
      const next = shown[Math.max(0, Math.min(shown.length - 1, cur + (e.key === 'k' ? 1 : -1)))];
      if (next) {
        next.scrollIntoView({ block: 'start' });
        history.replaceState(null, '', '#' + next.id);
        setCurrent(next);
      }
    });

    // Op smalle schermen is de lijst een uitklapmenu
    nav.addEventListener('click', (e) => { if (e.target.closest('a') && narrow.matches) days.open = false; });
  };

  /* ---------- dingen die niet van de inhoud afhangen ---------- */

  // Scrollen boven de zijbalk blijft in de zijbalk
  document.querySelector('.aside').addEventListener('wheel', (e) => {
    if (narrow.matches) return;
    const box = e.target.closest('.days');
    if (!(box && box.scrollHeight > box.clientHeight)) e.preventDefault();
  }, { passive: false });

  // Menu rechtsboven: sluit met Escape, met een klik ernaast of als je er met Tab uit gaat
  const menu = document.getElementById('menu');
  document.addEventListener('click', (e) => { if (!menu.contains(e.target)) menu.open = false; });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !menu.open) return;
    menu.open = false;
    menu.querySelector('summary').focus();
  });
  menu.addEventListener('focusout', (e) => { if (e.relatedTarget && !menu.contains(e.relatedTarget)) menu.open = false; });

  // Naar-boven-knop op smalle schermen
  const toTop = document.getElementById('to-top');
  toTop.hidden = false;
  const syncTop = () => toTop.classList.toggle('is-off', !(narrow.matches && scrollY > innerHeight));
  addEventListener('scroll', syncTop, { passive: true });
  narrow.addEventListener('change', syncTop);
  syncTop();
  toTop.addEventListener('click', () => {
    scrollTo({ top: 0 });
    menu.querySelector('summary').focus({ preventScroll: true });
  });

  // Kopieerknop op codeblokken. Bij een terminal of Python shell gaan alleen de commando's mee, zonder $ of >>> en zonder uitvoer.
  const copyText = (code) => {
    const lines = code.split('\n');
    for (const p of [/^\s*\$ ?/, /^>>> ?/]) {
      const cmds = lines.filter((l) => p.test(l));
      if (cmds.length) return cmds.map((l) => l.replace(p, '')).filter((l) => l.trim()).join('\n');
    }
    return code;
  };
  const copy = (text) => (navigator.clipboard && isSecureContext
    ? navigator.clipboard.writeText(text)
    : new Promise((ok, fail) => {
      const ta = Object.assign(document.createElement('textarea'), { value: text });
      ta.style.cssText = 'position:fixed;opacity:0';
      document.body.append(ta);
      ta.select();
      document.execCommand('copy') ? ok() : fail();
      ta.remove();
    }));
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.copy');
    if (!btn) return;
    const code = btn.closest('.codeblock').querySelector('code').textContent;
    copy(copyText(code)).then(
      () => { btn.dataset.label = 'Gekopieerd'; btn.classList.add('is-done'); },
      () => { btn.dataset.label = 'Lukt niet'; },
    ).finally(() => setTimeout(() => { btn.dataset.label = 'Kopieer'; btn.classList.remove('is-done'); }, 1600));
  });

  const syncMenu = () => { days.open = !narrow.matches; };
  syncMenu();
  narrow.addEventListener('change', syncMenu);

  /* ---------- inhoud laden ---------- */

  fetch(SOURCE, { cache: 'no-cache' })
    .then((r) => { if (!r.ok) throw new Error(r.status + ' ' + r.statusText); return r.text(); })
    .then(async (text) => {
      const list = build(PAGE === 'hacks' ? [] : parseFile(text));
      if (PAGE === 'hacks') {
        const feeds = await loadFeeds(text);
        entries.prepend(...feeds.map((f) => f.el));
        list.unshift(...feeds);
      }
      start(list);
    })
    .catch((err) => {
      showMessage('De inhoud kon niet worden geladen',
        location.protocol === 'file:'
          ? 'Open de site via de lokale server (python serve.py, dan http://localhost:5173), niet als los bestand.'
          : 'Het bestand ' + SOURCE + ' is niet gevonden of niet leesbaar (' + err.message + ').');
      countEl.textContent = '0';
    });
})();
