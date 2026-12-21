# Cipherverse

A single-page, browser-based lab for Caesar, Columnar Transposition, Hill and XOR ciphers.

## Run the website

Open `html/Cipherverse.html` for the home page, or click **Go Live** in VS Code.
The root `index.html` redirects Live Server to `html/Cipherverse.html`.
The Cipher Lab opens from `html/cipher.html`.

## Run the Java programs

The Java programs are individual console applications. Compile them with Maven:

```bash
mvn compile
```

Run one program at a time:

```bash
java -cp target/classes CaesarCipher
java -cp target/classes ColumnarTranspositionCipher
java -cp target/classes HillCipher
java -cp target/classes XOREncryption
```

One-shot examples:

```bash
java -cp target/classes CaesarCipher encrypt "ATTACKATONCE" 4
java -cp target/classes ColumnarTranspositionCipher encrypt "Geeks for Geeks" HACK
java -cp target/classes HillCipher encrypt ACT GYBNQKURP 3
java -cp target/classes XOREncryption encrypt "Hello Cipherverse" Pass9
```

## Unit tests

JUnit 5 tests live in `src/test`.

```bash
mvn test
```

## Project structure

```text
html/
  Cipherverse.html      Home page
  cipher.html           Separate Cipher Lab page
index.html              Live Server redirect to html/Cipherverse.html
css/style.css           Shared styling
js/
  script.js             Navigation and page animations
  lab.js                Cipher Lab interface
  ciphers/              Browser cipher engines
src/main/               Individual Java console programs
src/test/               JUnit 5 unit tests
pom.xml                 Maven and JUnit configuration
```

## Notes

- Hill keys accept letters (`A`–`Z`) or numeric values (`0`–`25`). A 2×2 key can be entered as `3,3,2,5`.
- Columnar has single and double modes in the browser.
- These are classical teaching ciphers and are not secure for real secrets.
