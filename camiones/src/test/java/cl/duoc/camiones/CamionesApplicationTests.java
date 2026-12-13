package cl.duoc.camiones;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;

class CamionesApplicationTests {

	@Test
	void contextLoads() {
		assertDoesNotThrow(() -> new CamionesApplication());
	}

}
