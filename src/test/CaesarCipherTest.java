import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

public class CaesarCipherTest {
    @Test
    public void encryptsAndDecrypts() {
        assertEquals("EXXEGOEXSRGI", CaesarCipher.encrypt("ATTACKATONCE", 4));
        assertEquals("ATTACKATONCE", CaesarCipher.decrypt("EXXEGOEXSRGI", 4));
    }

    @Test
    public void keepsSymbolsAndWrapsNegativeShifts() {
        assertEquals("Ebiil, Tloia 123!", CaesarCipher.encrypt("Hello, World 123!", -3));
    }
}
