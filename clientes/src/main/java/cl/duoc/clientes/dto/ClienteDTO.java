package cl.duoc.clientes.dto;

import cl.duoc.clientes.model.Cliente;
import com.fasterxml.jackson.annotation.JsonInclude;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ClienteDTO {

    @Schema(description = "RUN sin dígito verificador", example = "20111222")
    @Positive(message = "El RUN debe ser positivo")
    private Long id;

    @Schema(example = "3")
    private String dv;

    @Valid
    @NotNull(message = "El nombre es obligatorio")
    private Cliente.Nombre nombre;

    @Schema(example = "AV. PAJARITOS 1234")
    private String direccion;

    @Schema(example = "Maipú")
    @NotBlank(message = "La comuna es obligatoria")
    private String comuna;

    private Cliente.Telefonos telefonos;

    @Schema(example = "500000")
    private Long renta;

    @Schema(example = "1995-05-10")
    private LocalDate fechaNacimiento;

    @Schema(example = "BRONCE")
    @NotBlank(message = "La categoría es obligatoria")
    private String categoria;

    @Schema(example = "SOLTERO")
    private String estadoCivil;
}
