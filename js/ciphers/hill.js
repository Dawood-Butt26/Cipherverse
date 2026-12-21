/* ==========================================================
   Cipherverse — Hill Cipher
   JavaScript port of java/HillCipher.java (2x2 and 3x3 keys).

   Letters are numbers (A=0 … Z=25). The text is cut into blocks of n
   letters and each block is multiplied by the n×n key matrix (mod 26).
   Decryption multiplies by the inverse of the key matrix (mod 26).
   ========================================================== */
(function (root) {
  'use strict';

  var MOD = 26;

  function mod(n, m) {
    return ((n % m) + m) % m;
  }

  // Keep only letters and convert to upper case
  function cleanText(s) {
    return String(s).replace(/[^A-Za-z]/g, '').toUpperCase();
  }

  // ---------- Key handling ----------

  // Build an n×n matrix from n*n key letters
  function getKeyMatrix(values, n) {
    var matrix = [];
    var k = 0;
    for (var i = 0; i < n; i++) {
      matrix.push([]);
      for (var j = 0; j < n; j++) matrix[i].push(values[k++]);
    }
    return matrix;
  }

  // Matrix with one row and one column removed
  function minor(m, row, col) {
    return m
      .filter(function (_, i) { return i !== row; })
      .map(function (r) { return r.filter(function (_, j) { return j !== col; }); });
  }

  // Determinant by cofactor expansion (fine for 2×2 and 3×3)
  function determinant(m) {
    var n = m.length;
    if (n === 1) return m[0][0];
    var det = 0;
    for (var col = 0; col < n; col++) {
      var sign = col % 2 === 0 ? 1 : -1;
      det += sign * m[0][col] * determinant(minor(m, 0, col));
    }
    return det;
  }

  function gcd(a, b) {
    return b === 0 ? a : gcd(b, a % b);
  }

  // Modular inverse of a (mod 26)
  function modInverse(a) {
    a = mod(a, MOD);
    for (var x = 1; x < MOD; x++) {
      if ((a * x) % MOD === 1) return x;
    }
    throw new Error('No modular inverse exists.');
  }

  // A key only works if gcd(det, 26) = 1
  function isInvertible(m) {
    return gcd(mod(determinant(m), MOD), MOD) === 1;
  }

  // Inverse matrix mod 26 = adjugate × inverse of the determinant
  function inverseKey(m) {
    var n = m.length;
    var invDet = modInverse(mod(determinant(m), MOD));
    var inv = [];
    for (var i = 0; i < n; i++) inv.push(new Array(n));
    for (i = 0; i < n; i++) {
      for (var j = 0; j < n; j++) {
        var sign = (i + j) % 2 === 0 ? 1 : -1;
        var cofactor = sign * determinant(minor(m, i, j));
        inv[j][i] = mod(cofactor * invDet, MOD);   // adjugate = transposed cofactors
      }
    }
    return inv;
  }

  // Validate the key letters and return the key matrix
  function parseKeyValues(key, n) {
    var raw = String(key).trim();
    var count = n * n;
    var parts = raw.indexOf(',') >= 0 ? raw.split(',').map(function (v) { return v.trim(); }) : null;
    var values;

    if (parts) {
      if (parts.length !== count) {
        throw new Error('For a ' + n + 'x' + n + ' matrix the key must contain exactly ' + count + ' letters or numeric values.');
      }
      values = parts.map(function (v) {          // each cell: one letter or a whole number
        if (/^[A-Za-z]$/.test(v)) return v.toUpperCase().charCodeAt(0) - 65;
        if (/^-?\d+$/.test(v)) return Number(v);
        return NaN;
      });
    } else if (/^\d+$/.test(raw) && raw.length === count) {
      values = raw.split('').map(function (v) { return Number(v); });
    } else {
      var letters = cleanText(raw);
      if (letters.length !== count) {
        throw new Error('For a ' + n + 'x' + n + ' matrix the key must contain exactly ' + count + ' letters or numeric values.');
      }
      values = letters.split('').map(function (v) { return v.charCodeAt(0) - 65; });
    }

    if (values.some(function (v) { return !Number.isInteger(v); })) {
      throw new Error('Fill every key cell with one letter (A–Z) or a whole number.');
    }
    return values;
  }

  function prepareKey(key, n) {
    var matrix = getKeyMatrix(parseKeyValues(key, n), n);
    if (!isInvertible(matrix)) {
      throw new Error('This key matrix is not invertible mod 26 (its determinant shares a factor with 26). Choose a different key.');
    }
    return matrix;
  }

  // ---------- Encrypt / decrypt ----------

  // Multiply every block of n letters by the matrix (mod 26)
  function transform(text, matrix) {
    var n = matrix.length;
    var out = '';
    for (var start = 0; start < text.length; start += n) {
      for (var i = 0; i < n; i++) {
        var sum = 0;
        for (var j = 0; j < n; j++) sum += matrix[i][j] * (text.charCodeAt(start + j) - 65);
        out += String.fromCharCode(mod(sum, MOD) + 65);
      }
    }
    return out;
  }

  function readSize(options) {
    var n = options && Number(options.size);
    if (n !== 2 && n !== 3) throw new Error('Invalid size. Please enter 2 or 3.');
    return n;
  }

  function describe(keyMatrix, extraMatrix, extraTitle, items) {
    var details = [
      { kind: 'kv', title: 'Settings', items: items },
      {
        kind: 'grid',
        title: 'Key matrix (A=0 … Z=25)',
        rows: keyMatrix
      }
    ];
    if (extraMatrix) details.push({ kind: 'grid', title: extraTitle, rows: extraMatrix });
    return details;
  }

  function encrypt(plain, key, options) {
    var n = readSize(options);
    var keyMatrix = prepareKey(key, n);
    var text = cleanText(plain);
    if (!text) throw new Error('Plain text must contain at least one letter.');

    var padded = text;
    while (padded.length % n !== 0) padded += 'X';       // pad with X

    var det = mod(determinant(keyMatrix), MOD);
    return {
      output: transform(padded, keyMatrix),
      details: describe(keyMatrix, null, '', [
        ['Matrix size', n + ' × ' + n],
        ['Letters used', text],
        ['After padding', padded + (padded !== text ? '  (X added)' : '')],
        ['Determinant mod 26', String(det)]
      ])
    };
  }

  function decrypt(cipher, key, options) {
    var n = readSize(options);
    var keyMatrix = prepareKey(key, n);
    var text = cleanText(cipher);
    if (!text) throw new Error('Cipher text must contain at least one letter.');
    if (text.length % n !== 0) {
      throw new Error('Cipher text length (' + text.length + ' letters) must be a multiple of ' + n + '.');
    }

    var inverse = inverseKey(keyMatrix);
    var det = mod(determinant(keyMatrix), MOD);
    return {
      output: transform(text, inverse),
      details: describe(keyMatrix, inverse, 'Inverse key matrix (mod 26)', [
        ['Matrix size', n + ' × ' + n],
        ['Letters used', text],
        ['Determinant mod 26', String(det)],
        ['Note', 'A final X may be padding added during encryption.']
      ])
    };
  }

  var cipher = {
    id: 'hill',
    name: 'Hill Cipher',
    description: 'Uses matrix multiplication on blocks of letters. Choose a 2×2 or 3×3 key matrix and fill it with letters.',
    keyKind: 'matrix',
    keyLabel: 'Key — matrix of letters',
    keyHelp: 'Enter one letter (A–Z) or any integer per cell. The matrix must be invertible mod 26.',
    placeholders: { encrypt: 'e.g. ACT', decrypt: 'e.g. POH' },
    inputHelp: {
      encrypt: 'Only letters are used (A–Z). The text is padded with X to fill the last block.',
      decrypt: 'Only letters are used. The length must be a multiple of the matrix size.'
    },
    examples: {                                   // one for each matrix size
      2: { text: 'HELP', key: 'DDCF' },
      3: { text: 'ACT', key: 'GYBNQKURP' }
    },
    steps: [
      '1. Convert every key letter to a number (A=0 … Z=25), or enter any integer directly.',
      '2. Split the message into blocks matching the matrix size.',
      '3. Multiply each block by the key matrix.',
      '4. Reduce every result modulo 26 and convert it back to a letter.'
    ],
    encrypt: encrypt,
    decrypt: decrypt
  };

  root.Cipherverse = root.Cipherverse || { ciphers: {} };
  root.Cipherverse.ciphers.hill = cipher;
  if (typeof module !== 'undefined' && module.exports) module.exports = cipher;
})(typeof window !== 'undefined' ? window : globalThis);
