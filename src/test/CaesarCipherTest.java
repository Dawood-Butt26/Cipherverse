import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class CaesarCipherTest {
    @Test
    void encryptsAndDecrypts() {
        assertEquals("EXXEGOEXSRGI", CaesarCipher.encrypt("ATTACKATONCE", 4));
        assertEquals("ATTACKATONCE", CaesarCipher.decrypt("EXXEGOEXSRGI", 4));
    }

    @Test
    void keepsSymbolsAndWrapsNegativeShifts() {
        assertEquals("Ebiil, Tloia 123!", CaesarCipher.encrypt("Hello, World 123!", -3));
    }
}
