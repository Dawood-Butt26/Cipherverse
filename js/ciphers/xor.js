/* ==========================================================
   Cipherverse — XOR Cipher
   JavaScript port of java/XOREncryption.java.

   Every byte of the text (UTF-8) is XOR-ed with the matching byte of the
   key; the key repeats if it is shorter. XOR output is often unprintable,
   so cipher text is shown and entered as hexadecimal.
   The same operation encrypts and decrypts.
   ========================================================== */
(function (root) {
  'use strict';

  var encoder = new TextEncoder();
  var decoder = new TextDecoder('utf-8');   // bad bytes become "�", like Java's new String(...)
  var MAX_PREVIEW = 10;                      // bytes shown in the "how it worked" table

  // XOR data with the (repeating) key
  function xor(data, key) {
    var out = new Uint8Array(data.length);
    for (var i = 0; i < data.length; i++) out[i] = data[i] ^ key[i % key.length];
    return out;
  }

  function toHex(bytes) {
    var hex = '';
    for (var i = 0; i < bytes.length; i++) hex += bytes[i].toString(16).padStart(2, '0');
    return hex;
  }

  function fromHex(hex) {
    var clean = String(hex).replace(/\s+/g, '');
    if (clean.length % 2 !== 0 || !/^[0-9a-fA-F]*$/.test(clean)) {
      throw new Error('Cipher text must be an even-length hexadecimal string (0-9, a-f).');
    }
    var bytes = new Uint8Array(clean.length / 2);
    for (var i = 0; i < bytes.length; i++) bytes[i] = parseInt(clean.substr(2 * i, 2), 16);
    return bytes;
  }

  function hex2(n) {
    return n.toString(16).padStart(2, '0');
  }

  // Byte-by-byte table for the "how it worked" panel
  function describe(input, keyBytes, output, inputLabel, outputLabel) {
    var shown = Math.min(input.length, MAX_PREVIEW);
    var cols = [];
    var rowIn = [], rowKey = [], rowOut = [];
    for (var i = 0; i < shown; i++) {
      cols.push('#' + (i + 1));
      rowIn.push(hex2(input[i]));
      rowKey.push(hex2(keyBytes[i % keyBytes.length]));
      rowOut.push(hex2(output[i]));
    }
    return [
      {
        kind: 'kv',
        title: 'Settings',
        items: [
          ['Text bytes', String(input.length)],
          ['Key bytes', String(keyBytes.length)],
          ['Key repeats', input.length > keyBytes.length ? 'yes' : 'no']
        ]
      },
      {
        kind: 'grid',
        title: 'Byte-by-byte (hex)',
        columns: cols,
        rowLabels: [inputLabel, 'Key', outputLabel],
        rows: [rowIn, rowKey, rowOut],
        caption: input.length > shown ? 'Showing the first ' + shown + ' of ' + input.length + ' bytes.' : ''
      }
    ];
  }

  function check(text, key) {
    if (!text || !key) throw new Error('Text and key must not be empty.');
  }

  function encrypt(plain, key) {
    check(plain, key);
    var data = encoder.encode(plain);
    var keyBytes = encoder.encode(key);
    var out = xor(data, keyBytes);
    return { output: toHex(out), details: describe(data, keyBytes, out, 'Text', 'Cipher') };
  }

  function decrypt(hexCipher, key) {
    check(hexCipher, key);
    var data = fromHex(hexCipher);
    var keyBytes = encoder.encode(key);
    var out = xor(data, keyBytes);
    return { output: decoder.decode(out), details: describe(data, keyBytes, out, 'Cipher', 'Text') };
  }

  var cipher = {
    id: 'xor',
    name: 'XOR Cipher',
    description: 'Combines each byte of the text with a byte of the key using XOR. The key repeats, and the same operation both encrypts and decrypts.',
    keyKind: 'text',
    keyLabel: 'Key — secret word',
    keyHelp: 'Any text. A longer key is harder to guess; spaces count as part of the key.',
    placeholders: { encrypt: 'e.g. Hello Cipherverse', decrypt: 'e.g. 170416184a36…' },
    inputHelp: {
      encrypt: 'Works with letters, digits, symbols and any language. The result is shown in hex.',
      decrypt: 'Paste the hex produced by encryption (spaces are ignored).'
    },
    example: { text: 'Hello Cipherverse', key: 'Pass9' },
    steps: [
      '1. Convert the text and key to UTF-8 bytes.',
      '2. Repeat the key until it matches the text length.',
      '3. XOR each text byte with the matching key byte.',
      '4. Display the result as hexadecimal.'
    ],
    encrypt: encrypt,
    decrypt: decrypt
  };

  root.Cipherverse = root.Cipherverse || { ciphers: {} };
  root.Cipherverse.ciphers.xor = cipher;
  if (typeof module !== 'undefined' && module.exports) module.exports = cipher;
})(typeof window !== 'undefined' ? window : globalThis);
