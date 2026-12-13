package cl.duoc.camiones.dto;

import cl.duoc.camiones.model.Camion;
import com.fasterxml.jackson.annotation.JsonInclude;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class CamionDTO {

    @Schema(description = "Patente", example = "AA1001")
    private String id;
    private String color;
    private String motor;
    private Integer anio;
    @Schema(example = "Toyota")
    private String marca;
    private Camion.Tipo tipo;
    @Schema(example = "23000")
    private Double valorArriendoDia;
    private Double valorGarantiaDia;
    private Camion.Responsable empleadoResponsable;
    @Schema(example = "/img/camiones/trailer.png")
    private String imagen;
}
