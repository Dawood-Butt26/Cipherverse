import java.util.Arrays;
import java.util.Scanner;

/**
 * Columnar Transposition Cipher (console version).
 *
 * Follows the same rules and messages as the website (js/ciphers/columnar.js).
 * The message is written row by row under the key, then the columns are read
 * in the alphabetical order of the key letters. Gaps are padded with '_'.
 *
 * Interactive menu : java ColumnarTranspositionCipher
 * One-shot command : java -cp target/classes ColumnarTranspositionCipher encrypt "Geeks for Geeks" HACK
 */
public class ColumnarTranspositionCipher {

    // Padding character used to fill the last row
    static final char PAD = '_';

    // ---------- Cipher logic ----------

    // Column numbers in reading order: alphabetical by key letter,
    // and by position when two letters are equal.
    static Integer[] getColumnOrder(String key) {
        final char[] letters = new char[key.length()];
        for (int i = 0; i < letters.length; i++) {
            letters[i] = Character.toUpperCase(key.charAt(i));
        }
        Integer[] order = new Integer[letters.length];
        for (int i = 0; i < order.length; i++) {
            order[i] = i;
        }
        Arrays.sort(order, (a, b) -> {
            int cmp = Character.compare(letters[a], letters[b]);
            return cmp != 0 ? cmp : Integer.compare(a, b);
        });
        return order;
    }

    // Trims the key and checks that nothing is empty
    static String prepare(String text, String key) {
        String k = key.trim();
        if (text.isEmpty() || k.isEmpty()) {
            throw new IllegalArgumentException("Text and key must not be empty.");
        }
        return k;
    }

    // Encryption
    static String encryptMessage(String msg, String rawKey) {
        String key = prepare(msg, rawKey);
        int col = key.length();
        int row = (int) Math.ceil((double) msg.length() / col);

        // Write the message into the grid row by row
        char[][] matrix = new char[row][col];
        int k = 0;
        for (int i = 0; i < row; i++) {
            for (int j = 0; j < col; j++) {
                matrix[i][j] = (k < msg.length()) ? msg.charAt(k++) : PAD;
            }
        }

        // Read it out column by column in key order
        StringBuilder cipher = new StringBuilder();
        for (int columnIndex : getColumnOrder(key)) {
            for (int i = 0; i < row; i++) {
                cipher.append(matrix[i][columnIndex]);
            }
        }
        return cipher.toString();
    }

    // Decryption
    static String decryptMessage(String cipher, String rawKey) {
        String key = prepare(cipher, rawKey);
        int col = key.length();

        if (cipher.length() % col != 0) {
            throw new IllegalArgumentException(
                "Cipher text length (" + cipher.length() + ") must be a multiple of the key length (" + col + ").");
        }

        int row = cipher.length() / col;
        char[][] matrix = new char[row][col];

        // Fill the matrix column by column, in the key's sorted order
        int k = 0;
        for (int columnIndex : getColumnOrder(key)) {
            for (int i = 0; i < row; i++) {
                matrix[i][columnIndex] = cipher.charAt(k++);
            }
        }

        // Read row by row
        StringBuilder msg = new StringBuilder();
        for (int i = 0; i < row; i++) {
            for (int j = 0; j < col; j++) {
                msg.append(matrix[i][j]);
            }
        }

        // Remove trailing padding only
        int end = msg.length();
        while (end > 0 && msg.charAt(end - 1) == PAD) {
            end--;
        }
        return msg.substring(0, end);
    }

    // ---------- Console interface ----------

    // Interactive menu. Returns when the user chooses Exit.
    static void run(Scanner sc) {
        while (true) {
            System.out.println("\n=== Columnar Transposition Cipher ===");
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

            System.out.print(encryptMode ? "Enter plain text: " : "Enter cipher text: ");
            String text = sc.nextLine();
            System.out.print("Enter key: ");
            String key = sc.nextLine();

            try {
                if (encryptMode) {
                    System.out.println("Encrypted Message: " + encryptMessage(text, key));
                } else {
                    System.out.println("Decrypted Message: " + decryptMessage(text, key));
                }
            } catch (IllegalArgumentException e) {
                System.out.println("Error: " + e.getMessage());
            }
        }
    }

    // One-shot mode: prints only the result (used for scripts and testing)
    static int runCommand(String[] args) {
        boolean ok = args.length == 3 && (args[0].equals("encrypt") || args[0].equals("decrypt"));
        if (!ok) {
            System.err.println("Usage: java ColumnarTranspositionCipher <encrypt|decrypt> \"text\" <key>");
            return 2;
        }
        try {
            System.out.println(args[0].equals("encrypt")
                ? encryptMessage(args[1], args[2])
                : decryptMessage(args[1], args[2]));
            return 0;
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
