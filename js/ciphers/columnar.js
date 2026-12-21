/* ==========================================================
   Cipherverse — Columnar Transposition Cipher
   JavaScript port of java/ColumnarTranspositionCipher.java.

   The message is written row by row under the key, then the
   columns are read out in the alphabetical order of the key letters.
   Empty cells at the end are padded with "_".
   ========================================================== */
(function (root) {
  'use strict';

  var PAD = '_';

  // Upper-case one character, but never change its length (same as Java)
  function upperChar(ch) {
    var u = ch.toUpperCase();
    return u.length === 1 ? u : ch;
  }

  // Column numbers in the order they are read: alphabetical by key letter,
  // and by position when two letters are equal (e.g. the two L's in "HELLO").
  function columnOrder(key) {
    var letters = key.split('').map(upperChar);
    return letters
      .map(function (_, i) { return i; })
      .sort(function (a, b) {
        if (letters[a] < letters[b]) return -1;
        if (letters[a] > letters[b]) return 1;
        return a - b;
      });
  }

  // Check the inputs the same way the Java version does
  function prepare(text, key) {
    var k = String(key).trim();
    if (!text || !k) throw new Error('Text and key must not be empty.');
    return k;
  }

  // Build the visual grid for the "how it worked" panel
  function describe(key, order, rows, extra) {
    var rank = new Array(key.length);
    order.forEach(function (colIndex, position) { rank[colIndex] = position + 1; });
    return [
      {
        kind: 'grid',
        title: extra.title,
        columns: key.split('').map(upperChar),
        badges: rank,
        rows: rows,
        caption: 'Small numbers show the order the columns are read in. “·” is a space.'
      },
      {
        kind: 'kv',
        title: 'Settings',
        items: [
          ['Key', key],
          ['Columns × rows', key.length + ' × ' + rows.length],
          ['Read order', rank.join(' → ')]
        ]
      }
    ];
  }

  function encryptPass(msg, rawKey) {
    var key = prepare(msg, rawKey);
    var col = key.length;
    var row = Math.ceil(msg.length / col);

    // Write the message into the grid row by row
    var matrix = [];
    var k = 0;
    for (var i = 0; i < row; i++) {
      matrix.push([]);
      for (var j = 0; j < col; j++) {
        matrix[i].push(k < msg.length ? msg.charAt(k++) : PAD);
      }
    }

    // Read it out column by column in key order
    var order = columnOrder(key);
    var cipher = '';
    order.forEach(function (c) {
      for (var r = 0; r < row; r++) cipher += matrix[r][c];
    });

    return { output: cipher, details: describe(key, order, matrix, { title: 'Message written into the grid' }) };
  }

  function decryptPass(cipher, rawKey, removePadding) {
    var key = prepare(cipher, rawKey);
    var col = key.length;

    if (cipher.length % col !== 0) {
      throw new Error('Cipher text length (' + cipher.length +
        ') must be a multiple of the key length (' + col + ').');
    }

    var row = cipher.length / col;
    var matrix = [];
    for (var i = 0; i < row; i++) matrix.push(new Array(col));

    // Fill the grid column by column, in the key's sorted order
    var order = columnOrder(key);
    var k = 0;
    order.forEach(function (c) {
      for (var r = 0; r < row; r++) matrix[r][c] = cipher.charAt(k++);
    });

    // Read the grid row by row
    var msg = matrix.map(function (r) { return r.join(''); }).join('');

    // Remove only the trailing padding
    var end = msg.length;
    if (removePadding !== false) {
      while (end > 0 && msg.charAt(end - 1) === PAD) end--;
    }

    return { output: msg.slice(0, end), details: describe(key, order, matrix, { title: 'Cipher text rebuilt in the grid' }) };
  }

  function describeDouble(key1, key2) {
    return [
      {
        kind: 'kv',
        title: 'Settings',
        items: [
          ['Variant', 'Double columnar'],
          ['Key 1', key1],
          ['Key 2', key2]
        ]
      },
      {
        kind: 'mono',
        title: 'Conversion passes',
        lines: [
          'Pass 1: arrange the text under key 1 and read columns.',
          'Pass 2: arrange pass 1 under key 2 and read columns.'
        ]
      }
    ];
  }

  function encrypt(msg, rawKey, options) {
    var opts = options || {};
    if (opts.variant !== 'double') return encryptPass(msg, rawKey);

    var key1 = prepare(msg, rawKey);
    var key2 = prepare(msg, opts.secondKey);
    var first = encryptPass(msg, key1);
    var second = encryptPass(first.output, key2);
    return { output: second.output, details: describeDouble(key1, key2) };
  }

  function decrypt(cipher, rawKey, options) {
    var opts = options || {};
    if (opts.variant !== 'double') return decryptPass(cipher, rawKey, true);

    var key1 = prepare(cipher, rawKey);
    var key2 = prepare(cipher, opts.secondKey);
    var first = decryptPass(cipher, key2, false);
    var second = decryptPass(first.output, key1, true);
    return { output: second.output, details: describeDouble(key1, key2) };
  }

  var cipher = {
    id: 'columnar',
    name: 'Columnar Transposition',
    description: 'Writes the message in rows under a keyword, then reads the columns in alphabetical order of the keyword. Letters are rearranged, not replaced.',
    keyKind: 'text',
    keyLabel: 'Key — keyword',
    keyHelp: 'Use one keyword for single columnar, or two keywords for double columnar.',
    placeholders: { encrypt: 'e.g. Geeks for Geeks', decrypt: 'e.g. e  kefGsGsrekoe_' },
    inputHelp: {
      encrypt: 'Every character is kept, including spaces and digits. Short rows are padded with “_”.',
      decrypt: 'The length must be a multiple of the key length. Padding “_” at the end is removed.'
    },
    example: { text: 'Geeks for Geeks', key: 'HACK' },
    steps: [
      '1. Write the message row by row under the key.',
      '2. Rank the key letters in alphabetical order.',
      '3. Read each column in that rank order.',
      '4. For double columnar, repeat the same process with a second key.'
    ],
    encrypt: encrypt,
    decrypt: decrypt
  };

  root.Cipherverse = root.Cipherverse || { ciphers: {} };
  root.Cipherverse.ciphers.columnar = cipher;
  if (typeof module !== 'undefined' && module.exports) module.exports = cipher;
})(typeof window !== 'undefined' ? window : globalThis);
