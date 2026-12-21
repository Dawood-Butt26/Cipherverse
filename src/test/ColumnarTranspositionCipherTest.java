import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

public class ColumnarTranspositionCipherTest {
    @Test
    public void encryptsAndDecryptsSingleColumnar() {
        String cipher = ColumnarTranspositionCipher.encryptMessage("Geeks for Geeks", "HACK");
        assertEquals("e  kefGsGsrekoe_", cipher);
        assertEquals("Geeks for Geeks",
            ColumnarTranspositionCipher.decryptMessage(cipher, "HACK"));
    }

    @Test
    public void supportsRepeatedLettersInTheKey() {
        String cipher = ColumnarTranspositionCipher.encryptMessage("HELLO WORLD", "HELLO");
        assertEquals("HELLO WORLD",
            ColumnarTranspositionCipher.decryptMessage(cipher, "HELLO"));
    }
}
