package cl.duoc.camiones;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import java.util.TimeZone;

@SpringBootApplication
public class CamionesApplication {

	public static void main(String[] args) {
		// Las fechas del EP3 se guardaron en UTC; así no se corren un día en Chile
		TimeZone.setDefault(TimeZone.getTimeZone("UTC"));
		SpringApplication.run(CamionesApplication.class, args);
	}

}
