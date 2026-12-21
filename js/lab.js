/* ==========================================================
   Cipherverse — lab.js
   Interactivity for the Cipher Lab.

   How it fits together:
     • js/ciphers/*.js  do the maths. Each cipher object has
         encrypt(text, key, options) and decrypt(text, key, options)
       which return { output, details } or throw an Error.
     • This file reads the form, calls the right cipher, and shows
       the result, the errors and the "How it worked" breakdown.
   ========================================================== */
(function () {
  'use strict';

  var ciphers = (window.Cipherverse && window.Cipherverse.ciphers) || {};

  /* ---------- Page elements ---------- */
  function $(id) { return document.getElementById(id); }

  var el = {
    chips: document.querySelectorAll('[data-cipher]'),
    modeButtons: document.querySelectorAll('[data-mode]'),
    sizeButtons: document.querySelectorAll('[data-size]'),
    columnarButtons: document.querySelectorAll('[data-columnar]'),
    description: $('cipherDescription'),
    inputLabel: $('inputLabel'),
    input: $('inputText'),
    inputHelp: $('inputHelp'),
    keyLabel: $('keyLabel'),
    keyHelp: $('keyHelp'),
    showKey: $('showKeyBtn'),
    keyNumber: $('keyNumber'),
    keyNumberInput: $('keyNumberInput'),
    keyText: $('keyText'),
    keyTextInput: $('keyTextInput'),
    keyTextSecond: $('keyTextSecond'),
    keyTextSecondInput: $('keyTextSecondInput'),
    columnarVariant: $('columnarVariant'),
    keyMatrix: $('keyMatrix'),
    matrixGrid: $('matrixGrid'),
    run: $('runBtn'),
    example: $('exampleBtn'),
    clear: $('clearBtn'),
    output: $('output'),
    status: $('status'),
    copy: $('copyBtn'),
    howItWorks: $('howItWorksBtn'),
    detailsWrap: $('detailsWrap'),
    detailsBody: $('detailsBody'),
    toast: $('toast')
  };

  /* ---------- Current state ---------- */
  var state = {
    cipherId: 'caesar',
    mode: 'encrypt',     // 'encrypt' | 'decrypt'
    hillSize: 3,         // 2 or 3
    columnarVariant: 'single',
    showKey: false,      // keys stay hidden until Show is clicked
    lastOutput: '',      // last successful result (used by Copy)
    lastDetails: null
  };

  function currentCipher() { return ciphers[state.cipherId]; }


  /* ==========================================================
     Drawing the form
     ========================================================== */

  // Update every label, hint and visible key field for the chosen cipher + mode
  function render() {
    var c = currentCipher();
    var encrypting = state.mode === 'encrypt';

    el.chips.forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.cipher === state.cipherId));
    });
    el.modeButtons.forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.mode === state.mode));
    });
    el.sizeButtons.forEach(function (b) {
      b.setAttribute('aria-pressed', String(Number(b.dataset.size) === state.hillSize));
    });
    el.columnarButtons.forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.columnar === state.columnarVariant));
    });

    el.description.textContent = c.description;
    el.inputLabel.textContent = encrypting ? 'Plain text' : 'Cipher text';
    el.input.placeholder = c.placeholders[state.mode];
    el.inputHelp.textContent = c.inputHelp[state.mode];
    el.keyLabel.textContent = c.keyLabel;
    el.keyHelp.textContent = c.keyHelp;
    el.run.textContent = encrypting ? 'Encrypt' : 'Decrypt';

    // Show only the key field this cipher needs
    el.keyNumber.hidden = c.keyKind !== 'number';
    el.keyText.hidden = c.keyKind !== 'text';
    el.keyMatrix.hidden = c.keyKind !== 'matrix';
    el.columnarVariant.hidden = state.cipherId !== 'columnar';
    el.keyTextSecond.hidden = state.cipherId !== 'columnar' || state.columnarVariant !== 'double';

    // The same text field is used for plain text and cipher text, so
    // give the XOR / matrix keys a sensible keyboard hint
    el.keyTextInput.placeholder = state.cipherId === 'columnar' ? 'e.g. HACK' : 'e.g. Pass9';

    resetResult();
  }

  // Empty the result panel
  function resetResult() {
    state.lastOutput = '';
    el.output.textContent = 'Your result will appear here.';
    el.output.className = 'output output--empty';
    el.status.textContent = '';
    el.copy.disabled = true;
    el.detailsWrap.hidden = true;
    el.howItWorks.setAttribute('aria-expanded', 'false');
    state.lastDetails = null;
    el.detailsBody.replaceChildren();
  }


  // Show or hide every key box (all ciphers)
  function setKeyVisible(visible) {
    state.showKey = visible;
    var fields = [el.keyNumberInput, el.keyTextInput, el.keyTextSecondInput].concat(matrixCells());
    fields.forEach(function (f) { f.type = visible ? 'text' : 'password'; });
    el.showKey.textContent = visible ? 'Hide' : 'Show';
    el.showKey.setAttribute('aria-pressed', String(visible));
  }


  /* ==========================================================
     Hill key matrix (grid of single-letter boxes)
     ========================================================== */

  // Read the current letters so they survive a 2×2 ↔ 3×3 switch
  function readMatrixValues() {
    var values = {};
    el.matrixGrid.querySelectorAll('input').forEach(function (inp) {
      values[inp.dataset.r + ',' + inp.dataset.c] = inp.value;
    });
    return values;
  }

  function buildMatrix() {
    var old = readMatrixValues();
    var n = state.hillSize;
    el.matrixGrid.className = 'matrix matrix--' + n;
    el.matrixGrid.replaceChildren();

    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        var cell = document.createElement('input');
        cell.type = state.showKey ? 'text' : 'password';
        cell.className = 'matrix__cell';
        cell.autocomplete = 'new-password';
        cell.spellcheck = false;
        cell.dataset.r = r;
        cell.dataset.c = c;
        cell.setAttribute('aria-label', 'Row ' + (r + 1) + ', column ' + (c + 1));
        cell.value = old[r + ',' + c] || '';
        el.matrixGrid.appendChild(cell);
      }
    }
  }

  function matrixCells() {
    return Array.prototype.slice.call(el.matrixGrid.querySelectorAll('input'));
  }

  // Put letters into the matrix starting at `start` (used for typing and pasting)
  function fillMatrix(letters, start) {
    var cells = matrixCells();
    for (var i = 0; i < letters.length && start + i < cells.length; i++) {
      cells[start + i].value = letters[i];
    }
    var next = Math.min(start + letters.length, cells.length - 1);
    cells[next].focus();
  }

  function getMatrixKey() {
    return matrixCells().map(function (c) { return c.value; }).join(',');
  }

  function setMatrixKey(key) {
    var values = key.indexOf(',') >= 0
      ? key.split(',')
      : key.toUpperCase().split('');
    matrixCells().forEach(function (cell, i) { cell.value = values[i] || ''; });
  }

  function onMatrixInput(e) {
    var cell = e.target;
    if (!cell.classList.contains('matrix__cell')) return;
    var value = cell.value.toUpperCase();
    var letters = value.match(/[A-Z]/g);
    if (letters) {
      cell.value = letters[letters.length - 1];   // keep the newest letter
    } else if (value === '-' || /^-?\d+$/.test(value)) {
      cell.value = value;
    } else {
      cell.value = '';
    }
    if (/^[A-Z]$/.test(cell.value)) {
      var cells = matrixCells();
      var i = cells.indexOf(cell);
      if (i < cells.length - 1) cells[i + 1].focus();
    }
  }

  function onMatrixKeydown(e) {
    var cell = e.target;
    if (!cell.classList.contains('matrix__cell')) return;
    var cells = matrixCells();
    var i = cells.indexOf(cell);
    if (e.key === 'Backspace' && !cell.value && i > 0) { cells[i - 1].focus(); }
    if (e.key === 'ArrowLeft' && i > 0) { e.preventDefault(); cells[i - 1].focus(); }
    if (e.key === 'ArrowRight' && i < cells.length - 1) { e.preventDefault(); cells[i + 1].focus(); }
    if (e.key === 'Enter') { run(); }
  }

  // Pasting a whole key (e.g. GYBNQKURP) fills the grid
  function onMatrixPaste(e) {
    var cell = e.target;
    if (!cell.classList.contains('matrix__cell')) return;
    var text = (e.clipboardData || window.clipboardData).getData('text').trim();
    var values = text.indexOf(',') >= 0
      ? text.split(',').map(function (v) { return v.trim(); })
      : text.replace(/[^A-Za-z0-9]/g, '').toUpperCase().split('');
    if (values.length > 1) {
      e.preventDefault();
      fillMatrix(values, matrixCells().indexOf(cell));
    }
  }


  /* ==========================================================
     Reading the key
     ========================================================== */
  function getKey() {
    var kind = currentCipher().keyKind;
    if (kind === 'number') return el.keyNumberInput.value;
    if (kind === 'text') return el.keyTextInput.value;
    return getMatrixKey();
  }

  function setKey(key) {
    var kind = currentCipher().keyKind;
    if (kind === 'number') el.keyNumberInput.value = key;
    else if (kind === 'text') el.keyTextInput.value = key;
    else setMatrixKey(key);
  }


  /* ==========================================================
     Running the cipher
     ========================================================== */
  function run() {
    var c = currentCipher();
    try {
      var result = c[state.mode](el.input.value, getKey(), {
        size: state.hillSize,
        variant: state.columnarVariant,
        secondKey: el.keyTextSecondInput.value
      });
      showResult(result);
    } catch (err) {
      showError(err.message);
    }
  }

  function showResult(result) {
    state.lastOutput = result.output;
    el.output.textContent = result.output;
    el.output.className = 'output output--ok';
    el.status.textContent = (state.mode === 'encrypt' ? 'Encrypted' : 'Decrypted') +
      ' successfully · ' + result.output.length + ' character' + (result.output.length === 1 ? '' : 's');
    el.copy.disabled = false;
    state.lastDetails = result.details;
    el.detailsWrap.hidden = true;
    el.howItWorks.setAttribute('aria-expanded', 'false');
  }

  function showError(message) {
    state.lastOutput = '';
    state.lastDetails = null;
    el.output.textContent = message;
    el.output.className = 'output output--error';
    el.status.textContent = 'Please check your input and try again.';
    el.copy.disabled = true;
    el.detailsWrap.hidden = true;
    el.howItWorks.setAttribute('aria-expanded', 'false');
    el.detailsBody.replaceChildren();
  }


  /* ==========================================================
     "How it worked" panel
     Built with createElement/textContent so user text can never
     be treated as HTML.
     ========================================================== */
  function make(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // Show spaces as a visible dot inside the grids
  function showCell(value) {
    return value === ' ' ? '·' : String(value);
  }

  function renderDetails(details) {
    el.detailsBody.replaceChildren();
    if (!details || !details.length) { el.detailsWrap.hidden = true; return; }

    details.forEach(function (block) {
      var wrap = make('div', 'viz');
      wrap.appendChild(make('div', 'viz__title', block.title));

      if (block.kind === 'kv') wrap.appendChild(renderKeyValues(block));
      else if (block.kind === 'mono') wrap.appendChild(make('div', 'mono-block', block.lines.join('\n')));
      else if (block.kind === 'grid') renderGrid(wrap, block);

      el.detailsBody.appendChild(wrap);
    });
    el.detailsWrap.hidden = false;
    el.howItWorks.setAttribute('aria-expanded', 'true');
  }

  function showHowItWorks() {
    if (!el.detailsWrap.hidden) {
      el.detailsWrap.hidden = true;
      el.howItWorks.setAttribute('aria-expanded', 'false');
      return;
    }
    var details = state.lastDetails;
    if (!details) {
      var c = currentCipher();
      details = [{
        kind: 'mono',
        title: 'Conversion steps',
        lines: c.steps || ['Choose a cipher.', 'Enter text and a key.', 'Run the conversion.']
      }];
    }
    renderDetails(details);
  }

  function renderKeyValues(block) {
    var dl = make('dl', 'kv');
    block.items.forEach(function (pair) {
      dl.appendChild(make('dt', '', pair[0]));
      dl.appendChild(make('dd', '', pair[1]));
    });
    return dl;
  }

  function renderGrid(wrap, block) {
    var scroll = make('div', 'viz__scroll');
    var table = make('table', 'viz-table');
    var hasRowLabels = !!block.rowLabels;

    if (block.columns) {                            // header row (key letters + read order)
      var thead = make('thead');
      var tr = make('tr');
      if (hasRowLabels) tr.appendChild(make('th'));
      block.columns.forEach(function (name, i) {
        var th = make('th', '', showCell(name));
        if (block.badges) th.appendChild(make('small', '', String(block.badges[i])));
        tr.appendChild(th);
      });
      thead.appendChild(tr);
      table.appendChild(thead);
    }

    var tbody = make('tbody');
    block.rows.forEach(function (row, r) {
      var tr = make('tr');
      if (hasRowLabels) {
        var label = make('th', 'row-label', block.rowLabels[r]);
        label.scope = 'row';
        tr.appendChild(label);
      }
      row.forEach(function (value) { tr.appendChild(make('td', '', showCell(value))); });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);

    scroll.appendChild(table);
    wrap.appendChild(scroll);
    if (block.caption) wrap.appendChild(make('p', 'viz__caption', block.caption));
  }


  /* ==========================================================
     Buttons: example, clear, copy
     ========================================================== */
  function loadExample() {
    var c = currentCipher();
    state.mode = 'encrypt';
    // Hill has one example per matrix size; use the size that is selected
    var example = c.examples ? c.examples[state.hillSize] : c.example;
    render();
    el.input.value = example.text;
    setKey(example.key);
  }

  function clearAll() {
    el.input.value = '';
    el.keyNumberInput.value = '';
    el.keyTextInput.value = '';
    el.keyTextSecondInput.value = '';
    setMatrixKey('');
    setKeyVisible(false);
    resetResult();
    el.input.focus();
  }

  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.add('is-visible');
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(function () {
      el.toast.classList.remove('is-visible');
    }, 1800);
  }

  function copyResult() {
    var text = state.lastOutput;
    if (!text) return;

    function fallback() {                           // for old browsers / file:// pages
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try { document.execCommand('copy'); showToast('Copied to clipboard'); }
      catch (e) { showToast('Press Ctrl+C to copy'); }
      document.body.removeChild(area);
    }

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(
        function () { showToast('Copied to clipboard'); },
        fallback
      );
    } else {
      fallback();
    }
  }

  /* ==========================================================
     Wire everything up
     ========================================================== */
  function init() {
    if (!el.run || !Object.keys(ciphers).length) return;

    el.chips.forEach(function (b) {
      b.addEventListener('click', function () {
        state.cipherId = b.dataset.cipher;
        setKeyVisible(false);
        render();
      });
    });
    el.modeButtons.forEach(function (b) {
      b.addEventListener('click', function () {
        state.mode = b.dataset.mode;
        render();
      });
    });
    el.sizeButtons.forEach(function (b) {
      b.addEventListener('click', function () {
        state.hillSize = Number(b.dataset.size);
        buildMatrix();
        render();
      });
    });

    // Selecting the letter on focus means typing replaces it (boxes hold one letter only)
    el.matrixGrid.addEventListener('focusin', function (e) {
      if (e.target.classList.contains('matrix__cell')) e.target.select();
    });
    el.matrixGrid.addEventListener('input', onMatrixInput);
    el.matrixGrid.addEventListener('keydown', onMatrixKeydown);
    el.matrixGrid.addEventListener('paste', onMatrixPaste);

    // Ctrl/Cmd + Enter runs the cipher from the text boxes
    [el.input, el.keyNumberInput, el.keyTextInput].forEach(function (field) {
      field.addEventListener('keydown', function (e) {
        var isTextarea = field === el.input;
        if (e.key === 'Enter' && (!isTextarea || e.ctrlKey || e.metaKey)) {
          e.preventDefault();
          run();
        }
      });
    });

    el.run.addEventListener('click', run);
    el.showKey.addEventListener('click', function () { setKeyVisible(!state.showKey); });
    el.example.addEventListener('click', loadExample);
    el.clear.addEventListener('click', clearAll);
    el.copy.addEventListener('click', copyResult);
    el.howItWorks.addEventListener('click', showHowItWorks);
    el.columnarButtons.forEach(function (b) {
      b.addEventListener('click', function () {
        state.columnarVariant = b.dataset.columnar;
        render();
      });
    });

    buildMatrix();
    render();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
