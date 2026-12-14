-- =====================================================================
-- TRUCK RENTAL - Objetos PL/SQL
-- Adaptacion de los ejercicios EXCEPCIONES, CURSORES_LOOPS_ANIDADOS y
-- RECORD_VARRAY a objetos almacenados que la aplicacion puede ejecutar:
--   * Paquete PKG_TRUCK_RENTAL
--       - Publico : 3 funciones, 5 procedimientos, 2 excepciones propias, tipo VARRAY
--       - Privado : tipo VARRAY de umbrales, 2 funciones y 1 procedimiento de log
--   * Trigger TRG_VALIDA_TARIFA    (fila,      BEFORE) valida y completa datos
--   * Trigger TRG_AUDITORIA_TARIFA (fila,      AFTER)  registra cada fila modificada
--   * Trigger TRG_CONTROL_CAMION   (sentencia, AFTER)  registra cada sentencia DML
-- =====================================================================
CONNECT truck/truck123@//localhost:1521/FREEPDB1
SET DEFINE OFF

-- =====================================================================
-- ESPECIFICACION: todo lo declarado aqui es PUBLICO (lo usan la app,
-- otros programas PL/SQL y las sentencias SQL).
-- =====================================================================
CREATE OR REPLACE PACKAGE pkg_truck_rental AS

    -- Excepciones definidas por el usuario (ejercicio EXCEPCIONES, ejemplo 2)
    ex_tarifa_invalida EXCEPTION;   -- tarifa nula o menor/igual a 0     -> ORA-20002
    ex_sin_arriendos   EXCEPTION;   -- no hay arriendos para promediar   -> ORA-20003

    -- VARRAY con las clasificaciones de demanda (ejercicio RECORD_VARRAY)
    TYPE t_clasificaciones IS VARRAY(4) OF VARCHAR2(20);

    -- ---------------- Funciones ----------------
    -- Con parametro: valor diario de un camion (NO_DATA_FOUND -> ORA-20001)
    FUNCTION fn_valor_camion(p_patente IN camion.nro_patente%TYPE) RETURN NUMBER;

    -- Con parametro: clasifica la demanda recorriendo dos VARRAY
    FUNCTION fn_clasificar_demanda(p_total_arriendos IN NUMBER) RETURN VARCHAR2;

    -- SIN parametros: promedio de arriendos por cliente (usable en SQL)
    FUNCTION fn_promedio_arriendos RETURN NUMBER;

    -- ---------------- Procedimientos ----------------
    -- Sin parametros: llena DEMANDA_CAMION recorriendo la flota con un RECORD
    PROCEDURE sp_reporte_demanda;

    -- Sin parametros: llena RESUMEN_CATEGORIA_CLIENTE con cursores anidados
    PROCEDURE sp_resumen_categorias;

    -- Con parametro: llena CLIENTES_ARRIENDOS_MENOS_PROM para un anno
    PROCEDURE sp_clientes_menos_promedio(p_anno IN NUMBER);

    -- Con parametros: cambia la tarifa de un camion
    PROCEDURE sp_actualizar_tarifa(p_patente IN camion.nro_patente%TYPE, p_valor IN NUMBER);

    -- Sin parametros: ejecuta los tres reportes en orden (reutilizable por un job)
    PROCEDURE sp_procesar_todo;

END pkg_truck_rental;
/
SHOW ERRORS

-- =====================================================================
-- CUERPO: lo que se declara aqui y NO aparece en la especificacion es
-- PRIVADO. Solo puede usarse dentro del paquete.
-- =====================================================================
CREATE OR REPLACE PACKAGE BODY pkg_truck_rental AS

    -- =================================================================
    -- ELEMENTOS PRIVADOS
    -- =================================================================

    -- VARRAY privado con el minimo de arriendos de cada clasificacion
    TYPE t_umbrales IS VARRAY(4) OF NUMBER;

    -- Privada: une los nombres de un cliente en un solo texto
    FUNCTION fn_nombre_completo(p_nombre    IN cliente.pnombre_cli%TYPE,
                                p_ap_pat    IN cliente.appaterno_cli%TYPE,
                                p_ap_mat    IN cliente.apmaterno_cli%TYPE) RETURN VARCHAR2 IS
    BEGIN
        RETURN TRIM(p_nombre || ' ' || p_ap_pat || ' ' || p_ap_mat);
    END fn_nombre_completo;

    -- Privada: regla de negocio de una tarifa valida
    FUNCTION fn_es_tarifa_valida(p_valor IN NUMBER) RETURN BOOLEAN IS
    BEGIN
        RETURN p_valor IS NOT NULL AND p_valor > 0;
    END fn_es_tarifa_valida;

    -- Privado: deja registro de cada ejecucion en LOG_PROCESO.
    -- Es una transaccion autonoma: el registro se guarda aunque el proceso
    -- que lo llama haga ROLLBACK por un error.
    PROCEDURE pr_registrar_log(p_proceso IN VARCHAR2,
                               p_estado  IN VARCHAR2,
                               p_filas   IN NUMBER   DEFAULT NULL,
                               p_mensaje IN VARCHAR2 DEFAULT NULL) IS
        PRAGMA AUTONOMOUS_TRANSACTION;
    BEGIN
        INSERT INTO log_proceso (proceso, tipo, estado, filas, mensaje, usuario_bd, fecha)
        VALUES (p_proceso, 'PROCEDIMIENTO', p_estado, p_filas, SUBSTR(p_mensaje, 1, 400), USER, SYSDATE);
        COMMIT;
    END pr_registrar_log;

    -- =================================================================
    -- FUNCIONES PUBLICAS
    -- =================================================================

    -- Excepcion predefinida NO_DATA_FOUND (ejercicio EXCEPCIONES, ejemplo 1)
    FUNCTION fn_valor_camion(p_patente IN camion.nro_patente%TYPE) RETURN NUMBER IS
        v_valor camion.valor_arriendo_dia%TYPE;
    BEGIN
        SELECT valor_arriendo_dia
          INTO v_valor
          FROM camion
         WHERE nro_patente = UPPER(p_patente);
        RETURN v_valor;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            RAISE_APPLICATION_ERROR(-20001, 'No se encontro el camion con patente ' || UPPER(p_patente));
    END fn_valor_camion;

    -- VARRAY (ejercicio RECORD_VARRAY, bloque 2): se recorren dos VARRAY en paralelo.
    -- Para agregar una clasificacion basta con agregar un elemento a cada uno.
    FUNCTION fn_clasificar_demanda(p_total_arriendos IN NUMBER) RETURN VARCHAR2 IS
        v_umbrales        t_umbrales        := t_umbrales(10, 5, 1, 0);
        v_clasificaciones t_clasificaciones := t_clasificaciones('Alta', 'Media', 'Baja', 'Sin Demanda');
    BEGIN
        FOR i IN 1 .. v_umbrales.COUNT LOOP
            IF NVL(p_total_arriendos, 0) >= v_umbrales(i) THEN
                RETURN v_clasificaciones(i);
            END IF;
        END LOOP;
        RETURN v_clasificaciones(v_clasificaciones.LAST);
    END fn_clasificar_demanda;

    -- Funcion SIN parametros. Se puede usar en SQL:
    --   SELECT pkg_truck_rental.fn_promedio_arriendos FROM dual;
    FUNCTION fn_promedio_arriendos RETURN NUMBER IS
        v_promedio NUMBER;
    BEGIN
        SELECT NVL(AVG(total), 0)
          INTO v_promedio
          FROM (SELECT COUNT(*) AS total
                  FROM arriendo_camion
                 GROUP BY numrun_cli);
        RETURN ROUND(v_promedio, 2);
    END fn_promedio_arriendos;

    -- =================================================================
    -- PROCEDIMIENTOS PUBLICOS
    -- =================================================================

    -- RECORD (ejercicio RECORD_VARRAY, bloque 1) + cursor explicito SIN parametros
    PROCEDURE sp_reporte_demanda IS
        -- Ojo: los campos no pueden llamarse igual que la tabla de su %TYPE (PLS-00320)
        TYPE t_camion IS RECORD (
            patente       camion.nro_patente%TYPE,
            nombre_marca  marca.nombre_marca%TYPE,
            nombre_tipo   tipo_camion.nombre_tipo_camion%TYPE,
            valor_dia     camion.valor_arriendo_dia%TYPE,
            total         NUMBER
        );
        v_camion t_camion;
        v_filas  NUMBER := 0;

        CURSOR cur_flota IS
            SELECT c.nro_patente, m.nombre_marca, t.nombre_tipo_camion, c.valor_arriendo_dia,
                   COUNT(a.id_arriendo)
              FROM camion c
              JOIN marca m        ON m.id_marca = c.id_marca
              JOIN tipo_camion t  ON t.id_tipo_camion = c.id_tipo_camion
              LEFT JOIN arriendo_camion a ON a.nro_patente = c.nro_patente
             GROUP BY c.nro_patente, m.nombre_marca, t.nombre_tipo_camion, c.valor_arriendo_dia;
    BEGIN
        DELETE FROM demanda_camion;
        OPEN cur_flota;
        LOOP
            FETCH cur_flota INTO v_camion;
            EXIT WHEN cur_flota%NOTFOUND;
            INSERT INTO demanda_camion
            VALUES (v_camion.patente, v_camion.nombre_marca, v_camion.nombre_tipo, v_camion.valor_dia,
                    v_camion.total, fn_clasificar_demanda(v_camion.total), SYSDATE);
        END LOOP;
        v_filas := cur_flota%ROWCOUNT;
        CLOSE cur_flota;
        COMMIT;
        pr_registrar_log('SP_REPORTE_DEMANDA', 'OK', v_filas);
    EXCEPTION
        WHEN OTHERS THEN
            IF cur_flota%ISOPEN THEN
                CLOSE cur_flota;
            END IF;
            ROLLBACK;
            pr_registrar_log('SP_REPORTE_DEMANDA', 'ERROR', NULL, SQLERRM);
            RAISE;
    END sp_reporte_demanda;

    -- Cursores explicitos (uno con parametro) y loops anidados
    -- (ejercicio CURSORES_LOOPS_ANIDADOS): por cada categoria se recorren sus clientes.
    PROCEDURE sp_resumen_categorias IS
        CURSOR cur_categoria IS
            SELECT id_categoria_cli, nombre_categoria
              FROM categoria_cliente
             ORDER BY id_categoria_cli;

        CURSOR cur_clientes (p_id_categoria NUMBER) IS
            SELECT c.pnombre_cli, c.appaterno_cli, c.apmaterno_cli, c.renta
              FROM cliente c
             WHERE c.id_categoria_cli = p_id_categoria
             ORDER BY c.appaterno_cli;

        -- RECORD que acumula los totales de la categoria que se esta recorriendo
        TYPE t_resumen IS RECORD (
            total       NUMBER,
            suma        NUMBER,
            max_renta   NUMBER,
            max_nombre  VARCHAR2(100)
        );
        v_res      t_resumen;
        v_promedio NUMBER;
        v_filas    NUMBER := 0;
    BEGIN
        DELETE FROM resumen_categoria_cliente;

        FOR cat IN cur_categoria LOOP                              -- loop externo
            v_res.total := 0; v_res.suma := 0; v_res.max_renta := 0; v_res.max_nombre := NULL;

            FOR cli IN cur_clientes(cat.id_categoria_cli) LOOP    -- loop interno
                v_res.total := v_res.total + 1;
                v_res.suma  := v_res.suma + NVL(cli.renta, 0);
                IF cli.renta > v_res.max_renta THEN
                    v_res.max_renta  := cli.renta;
                    v_res.max_nombre := fn_nombre_completo(cli.pnombre_cli, cli.appaterno_cli, cli.apmaterno_cli);
                END IF;
            END LOOP;

            -- Excepcion predefinida ZERO_DIVIDE: una categoria sin clientes
            BEGIN
                v_promedio := ROUND(v_res.suma / v_res.total);
            EXCEPTION
                WHEN ZERO_DIVIDE THEN
                    v_promedio := 0;
            END;

            INSERT INTO resumen_categoria_cliente
            VALUES (cat.nombre_categoria, v_res.total, v_promedio,
                    v_res.max_nombre, v_res.max_renta, SYSDATE);
            v_filas := v_filas + 1;
        END LOOP;

        COMMIT;
        pr_registrar_log('SP_RESUMEN_CATEGORIAS', 'OK', v_filas);
    EXCEPTION
        WHEN OTHERS THEN
            ROLLBACK;
            pr_registrar_log('SP_RESUMEN_CATEGORIAS', 'ERROR', NULL, SQLERRM);
            RAISE;
    END sp_resumen_categorias;

    -- Reporte original del negocio CLIENTES_ARRIENDOS_MENOS_PROM
    PROCEDURE sp_clientes_menos_promedio(p_anno IN NUMBER) IS
        v_promedio NUMBER;
        v_filas    NUMBER;
    BEGIN
        v_promedio := fn_promedio_arriendos;
        IF v_promedio = 0 THEN
            RAISE ex_sin_arriendos;
        END IF;

        DELETE FROM clientes_arriendos_menos_prom WHERE anno_proceso = p_anno;

        INSERT INTO clientes_arriendos_menos_prom
        SELECT p_anno, c.numrun_cli,
               c.pnombre_cli || ' ' || c.appaterno_cli || ' ' || c.apmaterno_cli,
               COUNT(a.id_arriendo), v_promedio
          FROM cliente c
          JOIN arriendo_camion a ON a.numrun_cli = c.numrun_cli
         GROUP BY c.numrun_cli, c.pnombre_cli, c.appaterno_cli, c.apmaterno_cli
        HAVING COUNT(a.id_arriendo) < v_promedio;

        v_filas := SQL%ROWCOUNT;
        COMMIT;
        pr_registrar_log('SP_CLIENTES_MENOS_PROMEDIO', 'OK', v_filas);
    EXCEPTION
        WHEN ex_sin_arriendos THEN
            ROLLBACK;
            pr_registrar_log('SP_CLIENTES_MENOS_PROMEDIO', 'ERROR', NULL, 'Sin arriendos');
            RAISE_APPLICATION_ERROR(-20003, 'No hay arriendos para calcular el promedio');
        WHEN OTHERS THEN
            ROLLBACK;
            pr_registrar_log('SP_CLIENTES_MENOS_PROMEDIO', 'ERROR', NULL, SQLERRM);
            RAISE;
    END sp_clientes_menos_promedio;

    -- Cuatro tipos de excepciones en un mismo procedimiento:
    --   * definida por el usuario : ex_tarifa_invalida            -> ORA-20002
    --   * no predefinida          : ORA-01438 con PRAGMA EXCEPTION_INIT -> ORA-20004
    --   * predefinida             : VALUE_ERROR (ORA-06502)       -> ORA-20004
    --   * error de negocio        : patente inexistente           -> ORA-20001
    PROCEDURE sp_actualizar_tarifa(p_patente IN camion.nro_patente%TYPE, p_valor IN NUMBER) IS
        -- ORA-01438: el valor no cabe en NUMBER(8). Oracle no le da nombre, se lo damos nosotros.
        ex_valor_fuera_rango EXCEPTION;
        PRAGMA EXCEPTION_INIT(ex_valor_fuera_rango, -1438);
    BEGIN
        IF NOT fn_es_tarifa_valida(p_valor) THEN
            RAISE ex_tarifa_invalida;
        END IF;

        UPDATE camion
           SET valor_arriendo_dia = p_valor
         WHERE nro_patente = UPPER(p_patente);

        IF SQL%ROWCOUNT = 0 THEN
            RAISE_APPLICATION_ERROR(-20001, 'No se encontro el camion con patente ' || UPPER(p_patente));
        END IF;

        COMMIT;
    EXCEPTION
        WHEN ex_tarifa_invalida THEN
            RAISE_APPLICATION_ERROR(-20002, 'La tarifa debe ser mayor a 0');
        -- El valor no cabe en la columna (ORA-01438) o en :NEW dentro del trigger (ORA-06502)
        WHEN ex_valor_fuera_rango OR VALUE_ERROR THEN
            ROLLBACK;
            RAISE_APPLICATION_ERROR(-20004, 'La tarifa excede el maximo permitido (la garantia es el doble y debe caber en 8 digitos)');
    END sp_actualizar_tarifa;

    -- Orquesta los reportes: un DBMS_SCHEDULER u otra aplicacion puede llamarlo
    PROCEDURE sp_procesar_todo IS
    BEGIN
        sp_reporte_demanda;
        sp_resumen_categorias;
        sp_clientes_menos_promedio(EXTRACT(YEAR FROM SYSDATE));
    END sp_procesar_todo;

END pkg_truck_rental;
/
SHOW ERRORS

-- ---------------------------------------------------------------------
-- Trigger 1 (nivel de FILA, BEFORE): valida la tarifa y completa la garantia
-- ---------------------------------------------------------------------
CREATE OR REPLACE TRIGGER trg_valida_tarifa
BEFORE INSERT OR UPDATE OF valor_arriendo_dia ON camion
FOR EACH ROW
BEGIN
    IF :NEW.valor_arriendo_dia IS NULL OR :NEW.valor_arriendo_dia <= 0 THEN
        RAISE_APPLICATION_ERROR(-20002, 'La tarifa debe ser mayor a 0');
    END IF;
    -- la garantia diaria se mantiene como el doble del valor diario
    :NEW.valor_garantia_dia := :NEW.valor_arriendo_dia * 2;
END;
/
SHOW ERRORS

-- ---------------------------------------------------------------------
-- Trigger 2 (nivel de FILA, AFTER): una fila de auditoria por cada camion modificado
-- ---------------------------------------------------------------------
CREATE OR REPLACE TRIGGER trg_auditoria_tarifa
AFTER UPDATE OF valor_arriendo_dia ON camion
FOR EACH ROW
WHEN (OLD.valor_arriendo_dia <> NEW.valor_arriendo_dia)
BEGIN
    INSERT INTO auditoria_tarifa (nro_patente, valor_anterior, valor_nuevo, usuario_bd, fecha_cambio)
    VALUES (:NEW.nro_patente, :OLD.valor_arriendo_dia, :NEW.valor_arriendo_dia, USER, SYSDATE);
END;
/
SHOW ERRORS

-- ---------------------------------------------------------------------
-- Trigger 3 (nivel de SENTENCIA, AFTER): se dispara UNA sola vez por sentencia,
-- aunque la sentencia modifique muchas filas. No tiene FOR EACH ROW, por eso
-- no puede usar :OLD ni :NEW; usa INSERTING / UPDATING / DELETING.
-- Ejemplo: un UPDATE que sube 5% a 3 camiones deja 3 filas en AUDITORIA_TARIFA
-- (trigger de fila) y 1 fila en LOG_PROCESO (este trigger).
-- ---------------------------------------------------------------------
CREATE OR REPLACE TRIGGER trg_control_camion
AFTER INSERT OR UPDATE OR DELETE ON camion
DECLARE
    v_operacion VARCHAR2(10);
BEGIN
    IF INSERTING THEN
        v_operacion := 'INSERT';
    ELSIF UPDATING THEN
        v_operacion := 'UPDATE';
    ELSE
        v_operacion := 'DELETE';
    END IF;
    INSERT INTO log_proceso (proceso, tipo, estado, filas, mensaje, usuario_bd, fecha)
    VALUES ('TRG_CONTROL_CAMION', 'SENTENCIA', 'OK', NULL,
            'Sentencia ' || v_operacion || ' ejecutada sobre CAMION', USER, SYSDATE);
END;
/
SHOW ERRORS

-- Primera ejecucion de los procesos para que la app tenga datos
BEGIN
    pkg_truck_rental.sp_procesar_todo;
END;
/
