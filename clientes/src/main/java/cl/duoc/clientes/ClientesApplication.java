package cl.duoc.clientes;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import java.util.TimeZone;

@SpringBootApplication
public class ClientesApplication {

	public static void main(String[] args) {
		// Las fechas del EP3 se guardaron en UTC; así no se corren un día en Chile
		TimeZone.setDefault(TimeZone.getTimeZone("UTC"));
		SpringApplication.run(ClientesApplication.class, args);
	}

}
