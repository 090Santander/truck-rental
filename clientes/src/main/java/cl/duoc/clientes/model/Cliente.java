package cl.duoc.clientes.model;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.LocalDate;

/**
 * Documento de la colección "clientes" del EP3.
 * Los catálogos (comuna, categoría y estado civil) van embebidos como texto.
 */
@Document(collection = "clientes")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Cliente {

    @Id
    private Long id;                 // _id = RUN sin dígito verificador

    private String dv;
    private Nombre nombre;
    private String direccion;
    private String comuna;
    private Telefonos telefonos;
    private Long renta;

    @Field("fecha_nacimiento")
    private LocalDate fechaNacimiento;

    private String categoria;

    @Field("estado_civil")
    private String estadoCivil;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Nombre {
        @NotBlank(message = "El primer nombre es obligatorio")
        private String primer;

        private String segundo;

        @NotBlank(message = "El apellido paterno es obligatorio")
        @Field("ap_paterno")
        private String apPaterno;

        @Field("ap_materno")
        private String apMaterno;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Telefonos {
        private Long celular;
        private Long fijo;
    }
}
