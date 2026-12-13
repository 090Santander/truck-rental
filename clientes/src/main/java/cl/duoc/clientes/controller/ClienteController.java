package cl.duoc.clientes.controller;

import cl.duoc.clientes.dto.ClienteDTO;
import cl.duoc.clientes.service.ClienteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/clientes")
@RequiredArgsConstructor
@Tag(name = "Clientes", description = "CRUD sobre la colección clientes")
public class ClienteController {

    private final ClienteService clienteService;

    @GetMapping
    @Operation(summary = "Listar clientes", description = "Filtros opcionales por nombre/apellido, categoría y comuna")
    @ApiResponse(responseCode = "200", description = "Listado de clientes")
    public ResponseEntity<List<ClienteDTO>> getClientes(
            @Parameter(example = "uval") @RequestParam(required = false) String buscar,
            @Parameter(example = "PLATINUM") @RequestParam(required = false) String categoria,
            @Parameter(example = "La Reina") @RequestParam(required = false) String comuna) {
        return ResponseEntity.ok(clienteService.listarClientes(buscar, categoria, comuna));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Buscar un cliente por RUN")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Cliente encontrado"),
            @ApiResponse(responseCode = "404", description = "El cliente no existe")
    })
    public ResponseEntity<ClienteDTO> getCliente(
            @Parameter(description = "RUN sin DV", example = "10639521") @PathVariable Long id) {
        return ResponseEntity.ok(clienteService.buscarPorId(id));
    }

    @PostMapping
    @Operation(summary = "Registrar un cliente", description = "Equivale a db.clientes.insertOne()")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Cliente creado"),
            @ApiResponse(responseCode = "400", description = "Datos inválidos"),
            @ApiResponse(responseCode = "409", description = "Ya existe un cliente con ese RUN")
    })
    public ResponseEntity<ClienteDTO> createCliente(@Valid @RequestBody ClienteDTO cliente) {
        return ResponseEntity.status(HttpStatus.CREATED).body(clienteService.crearCliente(cliente));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Actualizar un cliente", description = "Reemplaza los datos del cliente; el RUN no cambia")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Cliente actualizado"),
            @ApiResponse(responseCode = "400", description = "Datos inválidos"),
            @ApiResponse(responseCode = "404", description = "El cliente no existe")
    })
    public ResponseEntity<ClienteDTO> updateCliente(@PathVariable Long id, @Valid @RequestBody ClienteDTO cliente) {
        return ResponseEntity.ok(clienteService.actualizarCliente(id, cliente));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Eliminar un cliente", description = "Solo si no tiene arriendos (validación con countDocuments)")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Cliente eliminado"),
            @ApiResponse(responseCode = "404", description = "El cliente no existe"),
            @ApiResponse(responseCode = "409", description = "El cliente tiene arriendos registrados")
    })
    public ResponseEntity<Void> deleteCliente(@PathVariable Long id) {
        clienteService.eliminarCliente(id);
        return ResponseEntity.noContent().build();
    }
}
