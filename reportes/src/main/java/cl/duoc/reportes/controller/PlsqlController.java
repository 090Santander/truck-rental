package cl.duoc.reportes.controller;

import cl.duoc.reportes.dto.TarifaRequest;
import cl.duoc.reportes.service.PlsqlService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/oracle")
@RequiredArgsConstructor
@Tag(name = "PL/SQL", description = "Ejecuta los objetos del paquete PKG_TRUCK_RENTAL en Oracle")
public class PlsqlController {

    private final PlsqlService plsqlService;

    @GetMapping("/demanda")
    @Operation(summary = "Demanda de la flota", description = "Ejecuta sp_reporte_demanda (RECORD + cursor) y fn_clasificar_demanda (VARRAY)")
    public ResponseEntity<List<Map<String, Object>>> demanda() {
        return ResponseEntity.ok(plsqlService.demanda());
    }

    @GetMapping("/categorias")
    @Operation(summary = "Resumen por categoría de cliente", description = "Ejecuta sp_resumen_categorias (cursores con parámetro y loops anidados)")
    public ResponseEntity<List<Map<String, Object>>> categorias() {
        return ResponseEntity.ok(plsqlService.categorias());
    }

    @GetMapping("/clientes-menos-promedio")
    @Operation(summary = "Clientes con menos arriendos que el promedio", description = "Ejecuta sp_clientes_menos_promedio y lee CLIENTES_ARRIENDOS_MENOS_PROM")
    public ResponseEntity<List<Map<String, Object>>> menosPromedio() {
        return ResponseEntity.ok(plsqlService.clientesMenosPromedio());
    }

    @GetMapping("/camiones/{patente}/valor")
    @Operation(summary = "Valor diario de un camión", description = "Función fn_valor_camion; NO_DATA_FOUND → 404")
    @ApiResponse(responseCode = "404", description = "ORA-20001: la patente no existe")
    public ResponseEntity<Map<String, Object>> valor(@PathVariable String patente) {
        return ResponseEntity.ok(plsqlService.valorCamion(patente));
    }

    @PutMapping("/camiones/{patente}/tarifa")
    @Operation(summary = "Actualizar tarifa (solo ADMIN)", description = "Procedimiento sp_actualizar_tarifa; dispara trg_valida_tarifa, trg_auditoria_tarifa (fila) y trg_control_camion (sentencia)")
    @ApiResponse(responseCode = "400", description = "ORA-20002: ex_tarifa_invalida (valor ≤ 0) · ORA-20004: valor fuera de rango")
    @ApiResponse(responseCode = "404", description = "ORA-20001: la patente no existe")
    public ResponseEntity<Map<String, Object>> tarifa(@PathVariable String patente, @Valid @RequestBody TarifaRequest body) {
        return ResponseEntity.ok(plsqlService.actualizarTarifa(patente, body.getValor()));
    }

    @GetMapping("/promedio-arriendos")
    @Operation(summary = "Promedio de arriendos por cliente", description = "Función sin parámetros fn_promedio_arriendos usada en un SELECT")
    public ResponseEntity<Map<String, Object>> promedio() {
        return ResponseEntity.ok(plsqlService.promedioArriendos());
    }

    @GetMapping("/log")
    @Operation(summary = "Bitácora de procesos", description = "LOG_PROCESO: procedimiento privado pr_registrar_log y trigger de sentencia trg_control_camion")
    public ResponseEntity<List<Map<String, Object>>> log() {
        return ResponseEntity.ok(plsqlService.logProcesos());
    }

    @GetMapping("/auditoria")
    @Operation(summary = "Auditoría de tarifas", description = "Registros insertados por el trigger trg_auditoria_tarifa")
    public ResponseEntity<List<Map<String, Object>>> auditoria() {
        return ResponseEntity.ok(plsqlService.auditoria());
    }
}
