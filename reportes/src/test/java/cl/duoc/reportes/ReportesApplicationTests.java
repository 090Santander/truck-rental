package cl.duoc.reportes;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;

class ReportesApplicationTests {

	@Test
	void contextLoads() {
		assertDoesNotThrow(() -> new ReportesApplication());
	}

}
