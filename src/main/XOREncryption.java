import java.nio.charset.StandardCharsets;
import java.util.Scanner;

/**
 * XOR Cipher (console version).
 *
 * Follows the same rules and messages as the website (js/ciphers/xor.js).
 * Every UTF-8 byte of the text is XOR-ed with the (repeating) key.
 * Cipher text is shown and entered as hexadecimal.
 *
 * Interactive menu : java XOREncryption
 * One-shot command : java -cp target/classes XOREncryption encrypt "Hello Cipherverse" Pass9
 */
public class XOREncryption {

    // ---------- Cipher logic ----------

    // XOR every byte of the data with the key (key repeats if shorter than data).
    // The same operation is used to encrypt and decrypt.
    static byte[] xor(byte[] data, byte[] key) {
        byte[] out = new byte[data.length];
        for (int i = 0; i < data.length; i++) {
            out[i] = (byte) (data[i] ^ key[i % key.length]);
        }
        return out;
    }

    static void check(String text, String key) {
        if (text.isEmpty() || key.isEmpty()) {
            throw new IllegalArgumentException("Text and key must not be empty.");
        }
    }

    // Encryption: plain text -> hex string
    static String encrypt(String plainText, String key) {
        check(plainText, key);
        byte[] result = xor(plainText.getBytes(StandardCharsets.UTF_8),
                            key.getBytes(StandardCharsets.UTF_8));
        return toHex(result);
    }

    // Decryption: hex string -> plain text
    static String decrypt(String hexCipher, String key) {
        check(hexCipher, key);
        byte[] result = xor(fromHex(hexCipher),
                            key.getBytes(StandardCharsets.UTF_8));
        return new String(result, StandardCharsets.UTF_8);
    }

    // XOR output often contains unprintable characters, so it is shown as hex
    static String toHex(byte[] bytes) {
        StringBuilder sb = new StringBuilder();
        for (byte b : bytes) {
            sb.append(String.format("%02x", b));
        }
        return sb.toString();
    }

    static byte[] fromHex(String hex) {
        hex = hex.replaceAll("\\s+", "");
        if (hex.length() % 2 != 0 || !hex.matches("[0-9a-fA-F]*")) {
            throw new IllegalArgumentException(
                "Cipher text must be an even-length hexadecimal string (0-9, a-f).");
        }
        byte[] bytes = new byte[hex.length() / 2];
        for (int i = 0; i < bytes.length; i++) {
            bytes[i] = (byte) Integer.parseInt(hex.substring(2 * i, 2 * i + 2), 16);
        }
        return bytes;
    }

    // ---------- Console interface ----------

    // Interactive menu. Returns when the user chooses Exit.
    static void run(Scanner sc) {
        while (true) {
            System.out.println("\n=== XOR Encryption ===");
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

            System.out.print(encryptMode ? "Enter plain text: " : "Enter cipher text (hex): ");
            String text = sc.nextLine();
            System.out.print("Enter key: ");
            String key = sc.nextLine();

            try {
                if (encryptMode) {
                    System.out.println("Encrypted Message (hex): " + encrypt(text, key));
                } else {
                    System.out.println("Decrypted Message: " + decrypt(text, key));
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
            System.err.println("Usage: java XOREncryption <encrypt|decrypt> \"text or hex\" <key>");
            return 2;
        }
        try {
            System.out.println(args[0].equals("encrypt")
                ? encrypt(args[1], args[2])
                : decrypt(args[1], args[2]));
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
