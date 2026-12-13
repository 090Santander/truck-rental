package cl.duoc.reportes.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Nueva tarifa diaria. A propósito NO se valida que sea positiva aquí:
 * esa regla la aplican la excepción ex_tarifa_invalida del paquete y el trigger trg_valida_tarifa.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class TarifaRequest {

    @Schema(example = "25000")
    @NotNull(message = "El valor es obligatorio")
    private Long valor;
}
