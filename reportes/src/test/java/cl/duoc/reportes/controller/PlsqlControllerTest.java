package cl.duoc.reportes.controller;

import cl.duoc.reportes.service.PlsqlService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.sql.SQLException;
import java.util.List;
import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ActiveProfiles("test")
@WebMvcTest(PlsqlController.class)
@AutoConfigureMockMvc(addFilters = false) // sin filtros de seguridad: aquí se prueba solo el controlador
class PlsqlControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private PlsqlService plsqlService;

    @Test
    @DisplayName("GET /api/oracle/demanda retorna la clasificación del VARRAY")
    void demanda() throws Exception {
        Mockito.when(plsqlService.demanda()).thenReturn(List.of(Map.of("patente", "TY1003", "clasificacion", "Alta")));

        mockMvc.perform(get("/api/oracle/demanda"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].clasificacion").value("Alta"));
    }

    @Test
    @DisplayName("PUT tarifa con valor inválido: ORA-20002 se traduce a 400")
    void tarifaInvalida() throws Exception {
        SQLException ora = new SQLException("ORA-20002: La tarifa debe ser mayor a 0\nORA-06512: ...", "72000", 20002);
        Mockito.when(plsqlService.actualizarTarifa("AA1001", -5L))
                .thenThrow(new DataIntegrityViolationException("call", ora));

        mockMvc.perform(put("/api/oracle/camiones/AA1001/tarifa")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{ \"valor\": -5 }"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("La tarifa debe ser mayor a 0"));
    }

    @Test
    @DisplayName("Valor de camión inexistente: ORA-20001 se traduce a 404")
    void valorNoExiste() throws Exception {
        SQLException ora = new SQLException("ORA-20001: No se encontro el camion con patente ZZ9999", "72000", 20001);
        Mockito.when(plsqlService.valorCamion("ZZ9999")).thenThrow(new DataIntegrityViolationException("select", ora));

        mockMvc.perform(get("/api/oracle/camiones/ZZ9999/valor"))
                .andExpect(status().isNotFound());
    }
}
