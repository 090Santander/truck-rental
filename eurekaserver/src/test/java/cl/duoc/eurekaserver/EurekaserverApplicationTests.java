package cl.duoc.eurekaserver;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;

class EurekaserverApplicationTests {

	@Test
	void contextLoads() {
		assertDoesNotThrow(() -> new EurekaserverApplication());
	}

}
