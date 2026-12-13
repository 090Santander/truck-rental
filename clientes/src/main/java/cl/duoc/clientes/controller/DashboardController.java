package cl.duoc.clientes.controller;

import cl.duoc.clientes.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@Tag(name = "Dashboard", description = "Indicadores calculados con agregaciones de MongoDB")
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/admin")
    @Operation(summary = "Dashboard del administrador", description = "KPIs, clientes por categoría, flota por tipo, arriendos por mes y camiones más arrendados. Solo ADMIN.")
    @ApiResponse(responseCode = "200", description = "Indicadores")
    @ApiResponse(responseCode = "403", description = "El rol no es ADMIN")
    public ResponseEntity<Map<String, Object>> admin() {
        return ResponseEntity.ok(dashboardService.admin());
    }

    @GetMapping("/empleado")
    @Operation(summary = "Dashboard del empleado", description = "Arriendos activos, últimos arriendos y clientes bajo el promedio. ADMIN y EMPLEADO.")
    @ApiResponse(responseCode = "200", description = "Indicadores")
    public ResponseEntity<Map<String, Object>> empleado() {
        return ResponseEntity.ok(dashboardService.empleado());
    }
}
