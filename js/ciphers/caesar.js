/* ==========================================================
   Cipherverse — Caesar Cipher
   JavaScript port of java/CaesarCipher.java (same rules, same messages).

   Every letter is moved `shift` places along the alphabet.
   Case is kept; digits, spaces and symbols are left unchanged.
   ========================================================== */
(function (root) {
  'use strict';

  var INT_MAX = 2147483647;   // same limits as Java's int
  var INT_MIN = -2147483648;
  var KEY_ERROR = 'The key must be a whole number, e.g. 4 or -3.';

  // Always-positive modulo (JavaScript's % can return negatives)
  function mod(n, m) {
    return ((n % m) + m) % m;
  }

  // Turn the key field into an integer (or throw a friendly error)
  function parseShift(key) {
    var text = String(key).trim();
    if (!/^[+-]?\d+$/.test(text)) throw new Error(KEY_ERROR);
    var n = Number(text);
    if (n > INT_MAX || n < INT_MIN) throw new Error(KEY_ERROR);
    return n;
  }

  // Shift every letter by `s` places (negative = backwards)
  function shiftText(text, s) {
    var shift = mod(s, 26);
    var result = '';
    for (var i = 0; i < text.length; i++) {
      var code = text.charCodeAt(i);
      if (code >= 65 && code <= 90) {            // A-Z
        result += String.fromCharCode(((code - 65 + shift) % 26) + 65);
      } else if (code >= 97 && code <= 122) {    // a-z
        result += String.fromCharCode(((code - 97 + shift) % 26) + 97);
      } else {                                   // everything else stays
        result += text.charAt(i);
      }
    }
    return result;
  }

  // Build the "how it worked" panel: the alphabet and its shifted copy
  function describe(effectiveShift, s) {
    var plain = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    var shifted = plain.slice(effectiveShift) + plain.slice(0, effectiveShift);
    return [
      {
        kind: 'kv',
        title: 'Settings',
        items: [
          ['Key (shift)', String(s)],
          ['Effective shift', effectiveShift + ' place' + (effectiveShift === 1 ? '' : 's') + ' forward']
        ]
      },
      {
        kind: 'mono',
        title: 'Alphabet mapping',
        lines: ['Input   ' + plain, 'Output  ' + shifted]
      }
    ];
  }

  function run(text, key, direction) {
    if (!text) throw new Error('Text must not be empty.');
    var s = parseShift(key);
    var used = direction === 'encrypt' ? s : -s;
    var effective = mod(used, 26);
    return { output: shiftText(text, used), details: describe(effective, used) };
  }

  var cipher = {
    id: 'caesar',
    name: 'Caesar Cipher',
    description: 'Shifts every letter a fixed number of places along the alphabet. The key is the shift amount.',
    keyKind: 'number',
    keyLabel: 'Key — shift amount',
    keyHelp: 'Any whole number. Negative numbers shift backwards.',
    placeholders: { encrypt: 'e.g. ATTACKATONCE', decrypt: 'e.g. EXXEGOEXSRGI' },
    inputHelp: {
      encrypt: 'Letters are shifted; digits, spaces and symbols stay as they are.',
      decrypt: 'Paste the cipher text and use the same shift that encrypted it.'
    },
    example: { text: 'ATTACKATONCE', key: '4' },
    steps: [
      '1. Convert the shift key to a whole number.',
      '2. Move each letter forward for encryption or backward for decryption.',
      '3. Wrap past Z to A and past A to Z.',
      '4. Keep spaces, digits and symbols unchanged.'
    ],
    encrypt: function (text, key) { return run(text, key, 'encrypt'); },
    decrypt: function (text, key) { return run(text, key, 'decrypt'); }
  };

  root.Cipherverse = root.Cipherverse || { ciphers: {} };
  root.Cipherverse.ciphers.caesar = cipher;
  if (typeof module !== 'undefined' && module.exports) module.exports = cipher;
})(typeof window !== 'undefined' ? window : globalThis);
