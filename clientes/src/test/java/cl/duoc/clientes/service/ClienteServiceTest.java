package cl.duoc.clientes.service;

import cl.duoc.clientes.dto.ClienteDTO;
import cl.duoc.clientes.exception.ConflictException;
import cl.duoc.clientes.exception.NotFoundException;
import cl.duoc.clientes.exception.RequestException;
import cl.duoc.clientes.model.Cliente;
import cl.duoc.clientes.repository.ClienteRepository;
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
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ClienteServiceTest {

    @Mock
    private ClienteRepository clienteRepository;

    @Mock
    private MongoTemplate mongoTemplate;

    @InjectMocks
    private ClienteService clienteService;

    private Cliente cliente() {
        return Cliente.builder()
                .id(20111222L)
                .dv("3")
                .nombre(Cliente.Nombre.builder().primer("JUAN").apPaterno("PEREZ").apMaterno("SOTO").build())
                .comuna("Maipú")
                .categoria("BRONCE")
                .renta(500000L)
                .build();
    }

    private ClienteDTO dto() {
        return ClienteDTO.builder()
                .id(20111222L)
                .nombre(Cliente.Nombre.builder().primer("JUAN").apPaterno("PEREZ").build())
                .comuna("Maipú")
                .categoria("bronce")
                .build();
    }

    @Test
    void listarClientesRetornaDtos() {
        when(mongoTemplate.find(any(Query.class), eq(Cliente.class))).thenReturn(List.of(cliente()));

        List<ClienteDTO> resultado = clienteService.listarClientes(null, null, null);

        assertEquals(1, resultado.size());
        assertEquals("JUAN", resultado.get(0).getNombre().getPrimer());
    }

    @Test
    void listarClientesConFiltrosConsultaMongo() {
        when(mongoTemplate.find(any(Query.class), eq(Cliente.class))).thenReturn(List.of());

        List<ClienteDTO> resultado = clienteService.listarClientes("perez", "PLATINUM", "La Reina");

        assertTrue(resultado.isEmpty());
        verify(mongoTemplate).find(any(Query.class), eq(Cliente.class));
    }

    @Test
    void buscarPorIdRetornaClienteExistente() {
        when(clienteRepository.findById(20111222L)).thenReturn(Optional.of(cliente()));

        ClienteDTO resultado = clienteService.buscarPorId(20111222L);

        assertEquals("Maipú", resultado.getComuna());
    }

    @Test
    void buscarPorIdLanzaErrorSiNoExiste() {
        when(clienteRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(NotFoundException.class, () -> clienteService.buscarPorId(99L));
    }

    @Test
    void crearClienteGuardaYNormalizaCategoria() {
        when(clienteRepository.existsById(20111222L)).thenReturn(false);
        when(clienteRepository.insert(any(Cliente.class))).thenAnswer(inv -> inv.getArgument(0));

        ClienteDTO resultado = clienteService.crearCliente(dto());

        assertEquals("BRONCE", resultado.getCategoria());
        verify(clienteRepository).insert(any(Cliente.class));
    }

    @Test
    void crearClienteSinRunLanzaError() {
        ClienteDTO sinRun = dto();
        sinRun.setId(null);

        assertThrows(RequestException.class, () -> clienteService.crearCliente(sinRun));
    }

    @Test
    void crearClienteDuplicadoLanzaConflicto() {
        when(clienteRepository.existsById(20111222L)).thenReturn(true);

        assertThrows(ConflictException.class, () -> clienteService.crearCliente(dto()));
        verify(clienteRepository, never()).insert(any(Cliente.class));
    }

    @Test
    void actualizarClienteMantieneElRun() {
        when(clienteRepository.findById(20111222L)).thenReturn(Optional.of(cliente()));
        when(clienteRepository.save(any(Cliente.class))).thenAnswer(inv -> inv.getArgument(0));
        ClienteDTO cambios = dto();
        cambios.setId(null);
        cambios.setComuna("Ñuñoa");

        ClienteDTO resultado = clienteService.actualizarCliente(20111222L, cambios);

        assertEquals(20111222L, resultado.getId());
        assertEquals("Ñuñoa", resultado.getComuna());
    }

    @Test
    void actualizarClienteLanzaErrorSiNoExiste() {
        when(clienteRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(NotFoundException.class, () -> clienteService.actualizarCliente(99L, dto()));
    }

    @Test
    void eliminarClienteSinArriendosLoBorra() {
        when(clienteRepository.findById(20111222L)).thenReturn(Optional.of(cliente()));
        when(mongoTemplate.count(any(Query.class), eq("arriendos"))).thenReturn(0L);

        clienteService.eliminarCliente(20111222L);

        verify(clienteRepository).deleteById(20111222L);
    }

    @Test
    void eliminarClienteConArriendosLanzaConflicto() {
        when(clienteRepository.findById(10639521L)).thenReturn(Optional.of(cliente()));
        when(mongoTemplate.count(any(Query.class), eq("arriendos"))).thenReturn(6L);

        assertThrows(ConflictException.class, () -> clienteService.eliminarCliente(10639521L));
        verify(clienteRepository, never()).deleteById(any());
    }
}
