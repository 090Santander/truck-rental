package cl.duoc.reportes.service;

import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.CallableStatementCallback;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.time.Year;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Ejecuta los objetos del paquete PKG_TRUCK_RENTAL en Oracle y lee las tablas que estos llenan.
 */
@Service
@RequiredArgsConstructor
public class PlsqlService {

    private static final Logger log = LoggerFactory.getLogger(PlsqlService.class);
    private final JdbcTemplate jdbc;

    /** sp_reporte_demanda (RECORD + cursor) y fn_clasificar_demanda (VARRAY). */
    public List<Map<String, Object>> demanda() {
        llamar("{call pkg_truck_rental.sp_reporte_demanda}");
        return jdbc.query("""
                SELECT nro_patente, marca, tipo, valor_dia, total_arriendos, clasificacion
                  FROM demanda_camion
                 ORDER BY total_arriendos DESC, nro_patente""",
                (rs, i) -> fila(
                        "patente", rs.getString("nro_patente"),
                        "marca", rs.getString("marca"),
                        "tipo", rs.getString("tipo"),
                        "valorDia", rs.getLong("valor_dia"),
                        "totalArriendos", rs.getInt("total_arriendos"),
                        "clasificacion", rs.getString("clasificacion")));
    }

    /** sp_resumen_categorias (cursores con parámetro y loops anidados). */
    public List<Map<String, Object>> categorias() {
        llamar("{call pkg_truck_rental.sp_resumen_categorias}");
        return jdbc.query("""
                SELECT categoria, total_clientes, renta_promedio, cliente_mayor_renta, renta_maxima
                  FROM resumen_categoria_cliente
                 ORDER BY renta_promedio DESC""",
                (rs, i) -> fila(
                        "categoria", rs.getString("categoria"),
                        "totalClientes", rs.getInt("total_clientes"),
                        "rentaPromedio", rs.getLong("renta_promedio"),
                        "clienteMayorRenta", rs.getString("cliente_mayor_renta"),
                        "rentaMaxima", rs.getLong("renta_maxima")));
    }

    /** sp_clientes_menos_promedio: llena la tabla original CLIENTES_ARRIENDOS_MENOS_PROM. */
    public List<Map<String, Object>> clientesMenosPromedio() {
        int anno = Year.now().getValue();
        llamar("{call pkg_truck_rental.sp_clientes_menos_promedio(?)}", anno);
        return jdbc.query("""
                SELECT numrun_cli, nombre_cliente, total_arriendos, promedio
                  FROM clientes_arriendos_menos_prom
                 WHERE anno_proceso = ?
                 ORDER BY total_arriendos, nombre_cliente""",
                (rs, i) -> fila(
                        "numrunCli", rs.getLong("numrun_cli"),
                        "nombre", rs.getString("nombre_cliente"),
                        "totalArriendos", rs.getInt("total_arriendos"),
                        "promedio", rs.getDouble("promedio")), anno);
    }

    /** fn_valor_camion: lanza ORA-20001 si la patente no existe (NO_DATA_FOUND). */
    public Map<String, Object> valorCamion(String patente) {
        Long valor = jdbc.queryForObject("SELECT pkg_truck_rental.fn_valor_camion(?) FROM dual", Long.class, patente);
        return fila("patente", patente.toUpperCase(), "valorDia", valor);
    }

    /** sp_actualizar_tarifa: excepción propia ex_tarifa_invalida → ORA-20002. Dispara los dos triggers. */
    public Map<String, Object> actualizarTarifa(String patente, Long valor) {
        log.info("Actualizando tarifa de {} a {}", patente, valor);
        llamar("{call pkg_truck_rental.sp_actualizar_tarifa(?, ?)}", patente, valor);
        return valorCamion(patente);
    }

    /** fn_promedio_arriendos: función SIN parámetros llamada desde una sentencia SQL. */
    public Map<String, Object> promedioArriendos() {
        Double promedio = jdbc.queryForObject("SELECT pkg_truck_rental.fn_promedio_arriendos FROM dual", Double.class);
        return fila("promedioArriendos", promedio);
    }

    /** Bitácora LOG_PROCESO: pr_registrar_log (privado) y trigger de sentencia trg_control_camion. */
    public List<Map<String, Object>> logProcesos() {
        return jdbc.query("""
                SELECT proceso, tipo, estado, filas, mensaje, usuario_bd, fecha
                  FROM log_proceso
                 ORDER BY id_log DESC
                 FETCH FIRST 30 ROWS ONLY""",
                (rs, i) -> fila(
                        "proceso", rs.getString("proceso"),
                        "tipo", rs.getString("tipo"),
                        "estado", rs.getString("estado"),
                        "filas", rs.getObject("filas") == null ? null : rs.getInt("filas"),
                        "mensaje", rs.getString("mensaje"),
                        "usuario", rs.getString("usuario_bd"),
                        "fecha", rs.getTimestamp("fecha")));
    }

    /** Registros que deja el trigger trg_auditoria_tarifa. */
    public List<Map<String, Object>> auditoria() {
        return jdbc.query("""
                SELECT nro_patente, valor_anterior, valor_nuevo, usuario_bd, fecha_cambio
                  FROM auditoria_tarifa
                 ORDER BY id_auditoria DESC
                 FETCH FIRST 20 ROWS ONLY""",
                (rs, i) -> fila(
                        "patente", rs.getString("nro_patente"),
                        "valorAnterior", rs.getLong("valor_anterior"),
                        "valorNuevo", rs.getLong("valor_nuevo"),
                        "usuario", rs.getString("usuario_bd"),
                        "fecha", rs.getTimestamp("fecha_cambio")));
    }

    private void llamar(String sql, Object... params) {
        jdbc.execute(sql, (CallableStatementCallback<Void>) cs -> {
            for (int i = 0; i < params.length; i++) cs.setObject(i + 1, params[i]);
            cs.execute();
            return null;
        });
    }

    private static Map<String, Object> fila(Object... kv) {
        Map<String, Object> m = new LinkedHashMap<>();
        for (int i = 0; i < kv.length; i += 2) m.put((String) kv[i], kv[i + 1]);
        return m;
    }
}
