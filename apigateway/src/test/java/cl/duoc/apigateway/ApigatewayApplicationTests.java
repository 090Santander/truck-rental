package cl.duoc.apigateway;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;

class ApigatewayApplicationTests {

	@Test
	void contextLoads() {
		assertDoesNotThrow(() -> new ApigatewayApplication());
	}

}
