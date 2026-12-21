# Cipherverse

Cipherverse is a simple website for learning four classic ciphers:

- Caesar
- Columnar Transposition
- Hill
- XOR

You can enter text, choose a key, and encrypt or decrypt it in your browser. The project also includes Java console versions of the same ciphers.

## Try the Website

1. Open the project in VS Code.
2. Install the **Live Server** extension.
3. Open `index.html`.
4. Click **Go Live**.

The website will open in your browser.

You can also open `html/Cipherverse.html` directly.

## How to Use the Cipher Lab

1. Open the **Cipher Lab** from the website.
2. Choose a cipher.
3. Select **Encrypt** or **Decrypt**.
4. Enter your text and key.
5. Click the button to see the result.

The page also shows the steps used to create the result.

## Run the Java Programs

Make sure Java and Maven are installed.

Compile the Java files:

```bash
mvn compile
```

Run a program:

```bash
java -cp target/classes CaesarCipher
java -cp target/classes ColumnarTranspositionCipher
java -cp target/classes HillCipher
java -cp target/classes XOREncryption
```

Each program opens a simple menu where you can choose encrypt, decrypt, or exit.

## Run the Tests

In VS Code, open the **Testing** view from the left sidebar. You can also open a test file and click **Run Test** above a test method or test class.

The Test Results panel will show which tests passed or failed.

You can also run every test from the terminal:

```bash
mvn test
```

## Project Files

```text
index.html             Opens the website
html/                  Website pages
css/                   Website styling
js/                    Website behavior and cipher logic
src/main/              Java console programs
src/test/              Java tests
pom.xml                Maven settings
```

## Important Note

These ciphers are made for learning. They are not secure enough for passwords, private messages, or real-world secrets.
