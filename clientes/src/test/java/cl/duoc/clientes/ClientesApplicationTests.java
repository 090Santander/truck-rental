package cl.duoc.clientes;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;

class ClientesApplicationTests {

	@Test
	void contextLoads() {
		assertDoesNotThrow(() -> new ClientesApplication());
	}

}
