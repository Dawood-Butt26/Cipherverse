import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

public class HillCipherTest {
    @Test
    public void encryptsAndDecryptsA2x2LetterKey() {
        assertEquals("HIAT", HillCipher.encrypt("HELP", "DDCF", 2));
        assertEquals("HELP", HillCipher.decrypt("HIAT", "DDCF", 2));
    }

    @Test
    public void acceptsNumericValuesForA2x2Key() {
        assertEquals("TC", HillCipher.encrypt("HI", "3,3,2,5", 2));
        assertEquals("HI", HillCipher.decrypt("TC", "3,3,2,5", 2));
    }

    @Test
    public void acceptsSignedAndGreaterThan25NumericValues() {
        assertEquals("PI", HillCipher.encrypt("HI", "27,-25,0,1", 2));
        assertEquals("HI", HillCipher.decrypt("PI", "27,-25,0,1", 2));
    }

    @Test
    public void rejectsAnInvertibilityProblem() {
        assertThrows(IllegalArgumentException.class,
            () -> HillCipher.encrypt("HI", "AAAA", 2));
    }
}
