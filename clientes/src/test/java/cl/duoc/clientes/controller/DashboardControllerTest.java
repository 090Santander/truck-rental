package cl.duoc.clientes.controller;

import cl.duoc.clientes.service.DashboardService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ActiveProfiles("test")
@WebMvcTest(DashboardController.class)
@AutoConfigureMockMvc(addFilters = false)
class DashboardControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private DashboardService dashboardService;

    @Test
    @DisplayName("GET /api/dashboard/admin retorna los KPIs")
    void adminRetornaKpis() throws Exception {
        Mockito.when(dashboardService.admin()).thenReturn(Map.of("kpis", Map.of("clientes", 6)));

        mockMvc.perform(get("/api/dashboard/admin"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.kpis.clientes").value(6));
    }

    @Test
    @DisplayName("GET /api/dashboard/empleado retorna los KPIs")
    void empleadoRetornaKpis() throws Exception {
        Mockito.when(dashboardService.empleado()).thenReturn(Map.of("kpis", Map.of("activos", 3)));

        mockMvc.perform(get("/api/dashboard/empleado"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.kpis.activos").value(3));
    }
}
