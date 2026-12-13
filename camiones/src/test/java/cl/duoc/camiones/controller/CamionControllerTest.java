package cl.duoc.camiones.controller;

import cl.duoc.camiones.dto.CamionDTO;
import cl.duoc.camiones.exception.NotFoundException;
import cl.duoc.camiones.service.CamionService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ActiveProfiles("test")
@WebMvcTest(CamionController.class)
@AutoConfigureMockMvc(addFilters = false) // sin filtros de seguridad: aquí se prueba solo el controlador
class CamionControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private CamionService camionService;

    @Test
    @DisplayName("GET /api/camiones retorna 200")
    void debeRetornar200AlListar() throws Exception {
        CamionDTO dto = CamionDTO.builder().id("AA1001").marca("Toyota").valorArriendoDia(23000.0).build();
        Mockito.when(camionService.catalogo(any(), any(), any())).thenReturn(List.of(dto));

        mockMvc.perform(get("/api/camiones").param("orden", "precio_desc"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value("AA1001"));
    }

    @Test
    @DisplayName("GET /api/camiones/tipos retorna 200")
    void debeRetornar200AlListarTipos() throws Exception {
        Mockito.when(camionService.listarTipos()).thenReturn(List.of("Frigorífico", "Trailer"));

        mockMvc.perform(get("/api/camiones/tipos"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[1]").value("Trailer"));
    }

    @Test
    @DisplayName("GET /api/camiones/{patente} retorna 404 si no existe")
    void debeRetornar404SiNoExiste() throws Exception {
        Mockito.when(camionService.buscarPorPatente("ZZ9999")).thenThrow(new NotFoundException("No existe"));

        mockMvc.perform(get("/api/camiones/ZZ9999"))
                .andExpect(status().isNotFound());
    }
}
