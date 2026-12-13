package cl.duoc.camiones.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

/**
 * Documento de la colección "camiones" del EP3.
 * Marca y tipo van embebidos; el responsable es una copia del empleado.
 */
@Document(collection = "camiones")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Camion {

    @Id
    private String id;               // _id = patente

    private String color;
    private String motor;
    private Integer anio;
    private String marca;
    private Tipo tipo;

    @Field("valor_arriendo_dia")
    private Double valorArriendoDia;

    @Field("valor_garantia_dia")
    private Double valorGarantiaDia;

    @Field("empleado_responsable")
    private Responsable empleadoResponsable;

    /** Ruta de la imagen del camión (opcional; si falta, la web usa una por tipo). */
    private String imagen;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Tipo {
        private String codigo;
        private String nombre;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Responsable {
        private Long numrun;
        private String nombre;
    }
}
