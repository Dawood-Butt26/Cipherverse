import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class XOREncryptionTest {
    @Test
    void encryptsAndDecryptsUtf8Text() {
        String cipher = XOREncryption.encrypt("Hello Cipherverse", "Pass9");
        assertEquals("Hello Cipherverse", XOREncryption.decrypt(cipher, "Pass9"));
    }
}
