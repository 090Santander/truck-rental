package cl.duoc.reportes.exception;

import java.sql.SQLException;

/** Utilidades para leer los errores RAISE_APPLICATION_ERROR que lanza el paquete PL/SQL. */
public final class OracleErrors {

    public static final int NO_EXISTE = 20001;        // fn_valor_camion / sp_actualizar_tarifa
    public static final int TARIFA_INVALIDA = 20002;  // ex_tarifa_invalida / trg_valida_tarifa
    public static final int SIN_DATOS = 20003;        // ex_sin_arriendos en sp_clientes_menos_promedio
    public static final int FUERA_DE_RANGO = 20004;   // ORA-01438 / VALUE_ERROR en sp_actualizar_tarifa

    private OracleErrors() {
    }

    /** Busca la SQLException original dentro de la cadena de causas. */
    public static SQLException sqlException(Throwable t) {
        while (t != null) {
            if (t instanceof SQLException s) return s;
            t = t.getCause();
        }
        return null;
    }

    /** "ORA-20002: La tarifa debe ser mayor a 0\nORA-06512: ..." → "La tarifa debe ser mayor a 0" */
    public static String limpiar(String mensaje) {
        if (mensaje == null) return "Error en la base de datos Oracle";
        String primera = mensaje.split("\\R", 2)[0];
        return primera.replaceFirst("^ORA-\\d+:\\s*", "").trim();
    }
}
