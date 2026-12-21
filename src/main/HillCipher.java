import java.math.BigInteger;
import java.util.Scanner;

/**
 * Hill Cipher (console version, 2x2 or 3x3 key).
 *
 * Follows the same rules and messages as the website (js/ciphers/hill.js).
 * Letters are numbers (A=0 ... Z=25); blocks of n letters are multiplied by
 * the key matrix (mod 26). Decryption uses the inverse key matrix.
 *
 * Interactive menu : java HillCipher
 * One-shot command : java -cp target/classes HillCipher encrypt ACT GYBNQKURP 3
 */
public class HillCipher {

    static final int MOD = 26;

    // ---------- Key handling ----------

    // Build an n x n key matrix from n*n letter or numeric values
    static int[][] getKeyMatrix(int[] values, int n) {
        int[][] matrix = new int[n][n];
        int k = 0;
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                matrix[i][j] = values[k++];
            }
        }
        return matrix;
    }

    // Determinant by cofactor expansion (fine for the small sizes used here)
    static int determinant(int[][] m) {
        return determinantBig(m).intValueExact();
    }

    static BigInteger determinantBig(int[][] m) {
        int n = m.length;
        if (n == 1) {
            return BigInteger.valueOf(m[0][0]);
        }
        BigInteger det = BigInteger.ZERO;
        for (int col = 0; col < n; col++) {
            BigInteger term = BigInteger.valueOf(m[0][col])
                .multiply(determinantBig(minor(m, 0, col)));
            det = (col % 2 == 0) ? det.add(term) : det.subtract(term);
        }
        return det;
    }

    // Matrix with the given row and column removed
    static int[][] minor(int[][] m, int row, int col) {
        int n = m.length;
        int[][] result = new int[n - 1][n - 1];
        for (int i = 0, r = 0; i < n; i++) {
            if (i == row) continue;
            for (int j = 0, c = 0; j < n; j++) {
                if (j == col) continue;
                result[r][c++] = m[i][j];
            }
            r++;
        }
        return result;
    }

    // Modular multiplicative inverse of a (mod 26)
    static int modInverse(int a) {
        a = Math.floorMod(a, MOD);
        for (int x = 1; x < MOD; x++) {
            if ((a * x) % MOD == 1) {
                return x;
            }
        }
        throw new IllegalArgumentException("No modular inverse exists.");
    }

    // The key is usable only if gcd(det, 26) = 1, otherwise it cannot be decrypted
    static boolean isInvertible(int[][] m) {
        BigInteger det = determinantBig(m).mod(BigInteger.valueOf(MOD));
        return det.gcd(BigInteger.valueOf(MOD)).equals(BigInteger.ONE);
    }

    // Inverse of the key matrix modulo 26 (adjugate x inverse of determinant)
    static int[][] inverseKey(int[][] m) {
        int n = m.length;
        int det = determinantBig(m).mod(BigInteger.valueOf(MOD)).intValue();
        int invDet = modInverse(det);

        int[][] inv = new int[n][n];
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                int sign = ((i + j) % 2 == 0) ? 1 : -1;
                BigInteger cofactor = determinantBig(minor(m, i, j));
                if (sign < 0) cofactor = cofactor.negate();
                // adjugate is the transpose of the cofactor matrix
                inv[j][i] = cofactor.multiply(BigInteger.valueOf(invDet))
                    .mod(BigInteger.valueOf(MOD)).intValue();
            }
        }
        return inv;
    }

    // Validate the key and return its matrix
    static int[] parseKeyValues(String key, int n) {
        String raw = key.trim();
        int count = n * n;
        int[] values;

        if (raw.contains(",")) {
            String[] parts = raw.split(",");
            if (parts.length != count) {
                throw new IllegalArgumentException(
                    "For a " + n + "x" + n + " matrix the key must contain exactly " + count + " letters or numeric values.");
            }
            values = new int[count];
            for (int i = 0; i < count; i++) {
                try {
                    values[i] = Integer.parseInt(parts[i].trim());
                } catch (NumberFormatException e) {
                    throw new IllegalArgumentException(
                        "Numeric key values must be whole numbers.");
                }
            }
        } else if (raw.matches("\\d+") && raw.length() == count) {
            values = new int[count];
            for (int i = 0; i < count; i++) values[i] = raw.charAt(i) - '0';
        } else {
            String letters = cleanText(raw);
            if (letters.length() != count) {
                throw new IllegalArgumentException(
                    "For a " + n + "x" + n + " matrix the key must contain exactly " + count + " letters or numeric values.");
            }
            values = new int[count];
            for (int i = 0; i < count; i++) values[i] = letters.charAt(i) - 'A';
        }

        return values;
    }

    static int[][] prepareKey(String key, int n) {
        int[][] matrix = getKeyMatrix(parseKeyValues(key, n), n);
        if (!isInvertible(matrix)) {
            throw new IllegalArgumentException(
                "This key matrix is not invertible mod 26 (its determinant shares a factor with 26). Choose a different key.");
        }
        return matrix;
    }

    // ---------- Encryption / Decryption ----------

    // Multiply each block of n letters by the matrix (mod 26)
    static String transform(String text, int[][] matrix) {
        int n = matrix.length;
        StringBuilder out = new StringBuilder();
        for (int start = 0; start < text.length(); start += n) {
            for (int i = 0; i < n; i++) {
                BigInteger sum = BigInteger.ZERO;
                for (int j = 0; j < n; j++) {
                    sum = sum.add(BigInteger.valueOf(matrix[i][j])
                        .multiply(BigInteger.valueOf(text.charAt(start + j) - 'A')));
                }
                out.append((char) (sum.mod(BigInteger.valueOf(MOD)).intValue() + 'A'));
            }
        }
        return out.toString();
    }

    static String encrypt(String plainText, String key, int n) {
        checkSize(n);
        int[][] keyMatrix = prepareKey(key, n);
        String text = cleanText(plainText);
        if (text.isEmpty()) {
            throw new IllegalArgumentException("Plain text must contain at least one letter.");
        }
        // Pad with 'X' so the length is a multiple of n
        StringBuilder sb = new StringBuilder(text);
        while (sb.length() % n != 0) {
            sb.append('X');
        }
        return transform(sb.toString(), keyMatrix);
    }

    static String decrypt(String cipherText, String key, int n) {
        checkSize(n);
        int[][] keyMatrix = prepareKey(key, n);
        String text = cleanText(cipherText);
        if (text.isEmpty()) {
            throw new IllegalArgumentException("Cipher text must contain at least one letter.");
        }
        if (text.length() % n != 0) {
            throw new IllegalArgumentException(
                "Cipher text length (" + text.length() + " letters) must be a multiple of " + n + ".");
        }
        return transform(text, inverseKey(keyMatrix));
    }

    // ---------- Helpers ----------

    static void checkSize(int n) {
        if (n != 2 && n != 3) {
            throw new IllegalArgumentException("Invalid size. Please enter 2 or 3.");
        }
    }

    // Keep only letters and convert to upper case
    static String cleanText(String s) {
        return s.replaceAll("[^A-Za-z]", "").toUpperCase();
    }

    // ---------- Console interface ----------

    static int readSize(Scanner sc) {
        while (true) {
            System.out.print("Enter key matrix size (2 for 2x2, 3 for 3x3): ");
            String line = sc.nextLine().trim();
            if (line.equals("2") || line.equals("3")) {
                return Integer.parseInt(line);
            }
            System.out.println("Invalid size. Please enter 2 or 3.");
        }
    }

    // Interactive menu. Returns when the user chooses Exit.
    static void run(Scanner sc) {
        while (true) {
            System.out.println("\n=== Hill Cipher ===");
            System.out.println("1. Encrypt");
            System.out.println("2. Decrypt");
            System.out.println("3. Exit");
            System.out.print("Choose an option (1-3): ");
            String choice = sc.nextLine().trim();

            if (choice.equals("3")) {
                System.out.println("Goodbye!");
                return;
            }
            if (!choice.equals("1") && !choice.equals("2")) {
                System.out.println("Invalid option. Please enter 1, 2 or 3.");
                continue;
            }

            boolean encryptMode = choice.equals("1");
            int n = readSize(sc);

            System.out.print(encryptMode ? "Enter plain text: " : "Enter cipher text: ");
            String text = sc.nextLine();
            System.out.print("Enter key (" + (n * n) + " letters or numeric values): ");
            String key = sc.nextLine();

            try {
                if (encryptMode) {
                    System.out.println("Ciphertext: " + encrypt(text, key, n));
                } else {
                    System.out.println("Decrypted Text: " + decrypt(text, key, n));
                }
            } catch (IllegalArgumentException e) {
                System.out.println("Error: " + e.getMessage());
            }
        }
    }

    // One-shot mode: prints only the result (used for scripts and testing)
    static int runCommand(String[] args) {
        boolean ok = args.length == 4 && (args[0].equals("encrypt") || args[0].equals("decrypt"));
        if (!ok) {
            System.err.println("Usage: java -cp target/classes HillCipher <encrypt|decrypt> \"text\" <key letters or integer values> <2|3>");
            return 2;
        }
        try {
            int n = Integer.parseInt(args[3].trim());
            System.out.println(args[0].equals("encrypt")
                ? encrypt(args[1], args[2], n)
                : decrypt(args[1], args[2], n));
            return 0;
        } catch (NumberFormatException e) {
            System.err.println("Error: Invalid size. Please enter 2 or 3.");
            return 1;
        } catch (IllegalArgumentException e) {
            System.err.println("Error: " + e.getMessage());
            return 1;
        }
    }

    public static void main(String[] args) {
        if (args.length > 0) {
            System.exit(runCommand(args));
        }
        Scanner sc = new Scanner(System.in);
        run(sc);
        sc.close();
    }
}
