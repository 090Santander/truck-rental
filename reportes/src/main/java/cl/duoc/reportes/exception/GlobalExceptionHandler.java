package cl.duoc.reportes.exception;

import cl.duoc.reportes.dto.ErrorResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.sql.SQLException;
import java.time.LocalDateTime;

/** Traduce los errores de Oracle (RAISE_APPLICATION_ERROR) a respuestas HTTP. */
@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(DataAccessException.class)
    public ResponseEntity<ErrorResponse> handleOracle(DataAccessException ex) {
        SQLException sql = OracleErrors.sqlException(ex);
        int codigo = sql == null ? 0 : sql.getErrorCode();
        String mensaje = OracleErrors.limpiar(sql == null ? ex.getMessage() : sql.getMessage());

        HttpStatus status = switch (codigo) {
            case OracleErrors.NO_EXISTE -> HttpStatus.NOT_FOUND;
            case OracleErrors.TARIFA_INVALIDA, OracleErrors.FUERA_DE_RANGO -> HttpStatus.BAD_REQUEST;
            case OracleErrors.SIN_DATOS -> HttpStatus.CONFLICT;
            default -> HttpStatus.INTERNAL_SERVER_ERROR;
        };
        if (status == HttpStatus.INTERNAL_SERVER_ERROR) log.error("Error en Oracle", ex);
        return build(status, mensaje);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleValidation(MethodArgumentNotValidException ex) {
        return build(HttpStatus.BAD_REQUEST, "El valor es obligatorio");
    }

    private ResponseEntity<ErrorResponse> build(HttpStatus status, String mensaje) {
        return new ResponseEntity<>(ErrorResponse.builder()
                .status(status.value()).message(mensaje).timestamp(LocalDateTime.now()).build(), status);
    }
}
