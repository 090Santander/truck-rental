package cl.duoc.reportes.exception;

import org.junit.jupiter.api.Test;

import java.sql.SQLException;

import static org.junit.jupiter.api.Assertions.*;

class OracleErrorsTest {

    @Test
    void limpiarQuitaCodigoYPilaDeOracle() {
        String msg = "ORA-20002: La tarifa debe ser mayor a 0\nORA-06512: en \"TRUCK.PKG_TRUCK_RENTAL\", línea 120";
        assertEquals("La tarifa debe ser mayor a 0", OracleErrors.limpiar(msg));
    }

    @Test
    void limpiarConMensajeNulo() {
        assertEquals("Error en la base de datos Oracle", OracleErrors.limpiar(null));
    }

    @Test
    void encuentraSqlExceptionEnLaCadenaDeCausas() {
        SQLException sql = new SQLException("ORA-20001: No se encontro", "72000", 20001);
        RuntimeException envuelta = new RuntimeException(new IllegalStateException(sql));
        assertSame(sql, OracleErrors.sqlException(envuelta));
        assertEquals(OracleErrors.NO_EXISTE, OracleErrors.sqlException(envuelta).getErrorCode());
    }
}
