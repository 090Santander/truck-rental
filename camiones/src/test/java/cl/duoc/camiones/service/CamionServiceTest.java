package cl.duoc.camiones.service;

import cl.duoc.camiones.dto.CamionDTO;
import cl.duoc.camiones.exception.NotFoundException;
import cl.duoc.camiones.model.Camion;
import cl.duoc.camiones.repository.CamionRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Query;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CamionServiceTest {

    @Mock
    private CamionRepository camionRepository;

    @Mock
    private MongoTemplate mongoTemplate;

    @InjectMocks
    private CamionService camionService;

    private Camion camion() {
        return Camion.builder()
                .id("AA1001")
                .marca("Toyota")
                .tipo(new Camion.Tipo("D", "Trailer"))
                .valorArriendoDia(23000.0)
                .build();
    }

    @Test
    void catalogoRetornaDtos() {
        when(mongoTemplate.find(any(Query.class), eq(Camion.class))).thenReturn(List.of(camion()));

        List<CamionDTO> resultado = camionService.catalogo("Trailer", null, "precio_desc");

        assertEquals(1, resultado.size());
        assertEquals("Trailer", resultado.get(0).getTipo().getNombre());
    }

    @Test
    void buscarPorPatenteNormalizaMayusculas() {
        when(camionRepository.findById("AA1001")).thenReturn(Optional.of(camion()));

        CamionDTO resultado = camionService.buscarPorPatente("aa1001");

        assertEquals("Toyota", resultado.getMarca());
    }

    @Test
    void buscarPorPatenteLanzaErrorSiNoExiste() {
        when(camionRepository.findById("ZZ9999")).thenReturn(Optional.empty());

        assertThrows(NotFoundException.class, () -> camionService.buscarPorPatente("ZZ9999"));
    }

    @Test
    void listarTiposRetornaOrdenados() {
        when(mongoTemplate.findDistinct(any(Query.class), eq("tipo.nombre"), eq(Camion.class), eq(String.class)))
                .thenReturn(List.of("Trailer", "Frigorífico"));

        assertEquals(List.of("Frigorífico", "Trailer"), camionService.listarTipos());
    }

    @Test
    void listarMarcasRetornaOrdenadas() {
        when(mongoTemplate.findDistinct(any(Query.class), eq("marca"), eq(Camion.class), eq(String.class)))
                .thenReturn(List.of("Toyota", "Kia"));

        assertEquals(List.of("Kia", "Toyota"), camionService.listarMarcas());
    }
}
