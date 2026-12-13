package cl.duoc.camiones.controller;

import cl.duoc.camiones.dto.CamionDTO;
import cl.duoc.camiones.service.CamionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/camiones")
@RequiredArgsConstructor
@Tag(name = "Camiones", description = "Catálogo de la flota (colección camiones)")
public class CamionController {

    private final CamionService camionService;

    @GetMapping
    @Operation(summary = "Catálogo de camiones", description = "Filtros opcionales por tipo y marca; orden por valor diario")
    @ApiResponse(responseCode = "200", description = "Listado de camiones")
    public ResponseEntity<List<CamionDTO>> getCatalogo(
            @Parameter(example = "Frigorífico") @RequestParam(required = false) String tipo,
            @Parameter(example = "Toyota") @RequestParam(required = false) String marca,
            @Parameter(description = "precio_asc o precio_desc") @RequestParam(defaultValue = "precio_asc") String orden) {
        return ResponseEntity.ok(camionService.catalogo(tipo, marca, orden));
    }

    @GetMapping("/tipos")
    @Operation(summary = "Tipos de camión disponibles")
    public ResponseEntity<List<String>> getTipos() {
        return ResponseEntity.ok(camionService.listarTipos());
    }

    @GetMapping("/marcas")
    @Operation(summary = "Marcas disponibles")
    public ResponseEntity<List<String>> getMarcas() {
        return ResponseEntity.ok(camionService.listarMarcas());
    }

    @GetMapping("/{patente}")
    @Operation(summary = "Buscar un camión por patente")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Camión encontrado"),
            @ApiResponse(responseCode = "404", description = "El camión no existe")
    })
    public ResponseEntity<CamionDTO> getCamion(
            @Parameter(example = "AA1001") @PathVariable String patente) {
        return ResponseEntity.ok(camionService.buscarPorPatente(patente));
    }
}
