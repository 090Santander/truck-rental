package cl.duoc.clientes.controller;

import cl.duoc.clientes.dto.ClienteDTO;
import cl.duoc.clientes.exception.ConflictException;
import cl.duoc.clientes.exception.NotFoundException;
import cl.duoc.clientes.model.Cliente;
import cl.duoc.clientes.service.ClienteService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ActiveProfiles("test")
@WebMvcTest(ClienteController.class)
@AutoConfigureMockMvc(addFilters = false) // sin filtros de seguridad: aquí se prueba solo el controlador
class ClienteControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ClienteService clienteService;

    private static final String JSON_CLIENTE = """
            {
              "id": 20111222,
              "nombre": { "primer": "JUAN", "apPaterno": "PEREZ" },
              "comuna": "Maipú",
              "categoria": "BRONCE"
            }
            """;

    private ClienteDTO dto() {
        return ClienteDTO.builder()
                .id(20111222L)
                .nombre(Cliente.Nombre.builder().primer("JUAN").apPaterno("PEREZ").build())
                .comuna("Maipú")
                .categoria("BRONCE")
                .build();
    }

    @Test
    @DisplayName("GET /api/clientes retorna 200")
    void debeRetornar200AlListar() throws Exception {
        Mockito.when(clienteService.listarClientes(any(), any(), any())).thenReturn(List.of(dto()));

        mockMvc.perform(get("/api/clientes"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].nombre.primer").value("JUAN"));
    }

    @Test
    @DisplayName("GET /api/clientes/{id} retorna 404 si no existe")
    void debeRetornar404SiNoExiste() throws Exception {
        Mockito.when(clienteService.buscarPorId(99L)).thenThrow(new NotFoundException("No existe"));

        mockMvc.perform(get("/api/clientes/99"))
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("POST /api/clientes retorna 201")
    void debeRetornar201AlCrear() throws Exception {
        Mockito.when(clienteService.crearCliente(any(ClienteDTO.class))).thenReturn(dto());

        mockMvc.perform(post("/api/clientes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(JSON_CLIENTE))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(20111222));
    }

    @Test
    @DisplayName("POST /api/clientes retorna 400 si faltan datos")
    void debeRetornar400SiFaltanDatos() throws Exception {
        mockMvc.perform(post("/api/clientes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{ \"id\": 1, \"nombre\": { \"primer\": \"\" } }"))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("PUT /api/clientes/{id} retorna 200")
    void debeRetornar200AlActualizar() throws Exception {
        Mockito.when(clienteService.actualizarCliente(eq(20111222L), any(ClienteDTO.class))).thenReturn(dto());

        mockMvc.perform(put("/api/clientes/20111222")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(JSON_CLIENTE))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("DELETE /api/clientes/{id} retorna 204")
    void debeRetornar204AlEliminar() throws Exception {
        mockMvc.perform(delete("/api/clientes/20111222"))
                .andExpect(status().isNoContent());
    }

    @Test
    @DisplayName("DELETE /api/clientes/{id} retorna 409 si tiene arriendos")
    void debeRetornar409SiTieneArriendos() throws Exception {
        Mockito.doThrow(new ConflictException("Tiene arriendos"))
                .when(clienteService).eliminarCliente(10639521L);

        mockMvc.perform(delete("/api/clientes/10639521"))
                .andExpect(status().isConflict());
    }
}
