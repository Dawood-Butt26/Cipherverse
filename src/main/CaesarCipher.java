import java.util.Scanner;

/**
 * Caesar Cipher (console version).
 *
 * Follows the same rules and messages as the website (js/ciphers/caesar.js):
 * letters are shifted, case is kept, digits/spaces/symbols stay unchanged.
 *
 * Interactive menu : java CaesarCipher
 * One-shot command : java -cp target/classes CaesarCipher encrypt "ATTACKATONCE" 4
 */
public class CaesarCipher {

    // ---------- Cipher logic ----------

    // Shifts every letter by s positions (negative s shifts backwards)
    static String shiftText(String text, int s) {
        StringBuilder result = new StringBuilder();
        int shift = Math.floorMod(s, 26);

        for (int i = 0; i < text.length(); i++) {
            char c = text.charAt(i);
            if (c >= 'A' && c <= 'Z') {
                result.append((char) ((c - 'A' + shift) % 26 + 'A'));
            } else if (c >= 'a' && c <= 'z') {
                result.append((char) ((c - 'a' + shift) % 26 + 'a'));
            } else {
                result.append(c);
            }
        }
        return result.toString();
    }

    // Turns the key text into an int, or throws a friendly error
    static int parseShift(String key) {
        try {
            return Integer.parseInt(key.trim());
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException("The key must be a whole number, e.g. 4 or -3.");
        }
    }

    static String encrypt(String text, int s) {
        requireText(text);
        return shiftText(text, s);
    }

    // Decryption = shift in the opposite direction
    static String decrypt(String text, int s) {
        requireText(text);
        return shiftText(text, -s);
    }

    static void requireText(String text) {
        if (text.isEmpty()) {
            throw new IllegalArgumentException("Text must not be empty.");
        }
    }

    // ---------- Console interface ----------

    // Interactive menu. Returns when the user chooses Exit.
    static void run(Scanner sc) {
        while (true) {
            System.out.println("\n=== Caesar Cipher ===");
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
            System.out.print("Enter key (shift, a whole number): ");
            String key = sc.nextLine();

            try {
                int shift = parseShift(key);
                if (encryptMode) {
                    System.out.println("Encrypted Message: " + encrypt(text, shift));
                } else {
                    System.out.println("Decrypted Message: " + decrypt(text, shift));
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
            System.err.println("Usage: java CaesarCipher <encrypt|decrypt> \"text\" <shift>");
            return 2;
        }
        try {
            int shift = parseShift(args[2]);
            System.out.println(args[0].equals("encrypt") ? encrypt(args[1], shift) : decrypt(args[1], shift));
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
