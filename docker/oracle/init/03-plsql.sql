-- =====================================================================
-- TRUCK RENTAL - Objetos PL/SQL
-- Adaptacion de los ejercicios EXCEPCIONES, CURSORES_LOOPS_ANIDADOS y
-- RECORD_VARRAY a objetos almacenados que la aplicacion puede ejecutar:
--   * Paquete PKG_TRUCK_RENTAL (funciones, procedimientos, excepcion propia, VARRAY, RECORD, cursores)
--   * Trigger TRG_VALIDA_TARIFA   (valida y completa datos antes de guardar)
--   * Trigger TRG_AUDITORIA_TARIFA (registra cada cambio de tarifa)
-- =====================================================================
CONNECT truck/truck123@//localhost:1521/FREEPDB1
SET DEFINE OFF

CREATE OR REPLACE PACKAGE pkg_truck_rental AS

    -- Excepcion definida por el usuario (ejercicio EXCEPCIONES, ejemplo 2)
    ex_tarifa_invalida EXCEPTION;

    -- VARRAY con las clasificaciones de demanda (ejercicio RECORD_VARRAY)
    TYPE t_clasificaciones IS VARRAY(4) OF VARCHAR2(20);

    -- Devuelve el valor diario de un camion (NO_DATA_FOUND -> ORA-20001)
    FUNCTION fn_valor_camion(p_patente IN camion.nro_patente%TYPE) RETURN NUMBER;

    -- Clasifica la demanda segun la cantidad de arriendos
    FUNCTION fn_clasificar_demanda(p_total_arriendos IN NUMBER) RETURN VARCHAR2;

    -- Llena DEMANDA_CAMION recorriendo la flota con un RECORD
    PROCEDURE sp_reporte_demanda;

    -- Llena RESUMEN_CATEGORIA_CLIENTE con cursores anidados (categoria -> clientes)
    PROCEDURE sp_resumen_categorias;

    -- Llena CLIENTES_ARRIENDOS_MENOS_PROM (reporte original del negocio)
    PROCEDURE sp_clientes_menos_promedio(p_anno IN NUMBER);

    -- Cambia la tarifa de un camion validando con la excepcion propia
    PROCEDURE sp_actualizar_tarifa(p_patente IN camion.nro_patente%TYPE, p_valor IN NUMBER);

END pkg_truck_rental;
/
SHOW ERRORS

CREATE OR REPLACE PACKAGE BODY pkg_truck_rental AS

    -- -----------------------------------------------------------------
    -- Excepcion predefinida (ejercicio EXCEPCIONES, ejemplo 1)
    -- -----------------------------------------------------------------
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

    -- -----------------------------------------------------------------
    -- VARRAY (ejercicio RECORD_VARRAY, bloque 2)
    -- -----------------------------------------------------------------
    FUNCTION fn_clasificar_demanda(p_total_arriendos IN NUMBER) RETURN VARCHAR2 IS
        v_clasificaciones t_clasificaciones := t_clasificaciones('Alta', 'Media', 'Baja', 'Sin Demanda');
    BEGIN
        IF p_total_arriendos >= 10 THEN
            RETURN v_clasificaciones(1);
        ELSIF p_total_arriendos >= 5 THEN
            RETURN v_clasificaciones(2);
        ELSIF p_total_arriendos >= 1 THEN
            RETURN v_clasificaciones(3);
        ELSE
            RETURN v_clasificaciones(4);
        END IF;
    END fn_clasificar_demanda;

    -- -----------------------------------------------------------------
    -- RECORD (ejercicio RECORD_VARRAY, bloque 1) + cursor explicito
    -- -----------------------------------------------------------------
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
        CLOSE cur_flota;
        COMMIT;
    END sp_reporte_demanda;

    -- -----------------------------------------------------------------
    -- Cursores con parametro y loops anidados (ejercicio CURSORES_LOOPS_ANIDADOS)
    -- -----------------------------------------------------------------
    PROCEDURE sp_resumen_categorias IS
        CURSOR cur_categoria IS
            SELECT id_categoria_cli, nombre_categoria
              FROM categoria_cliente
             ORDER BY id_categoria_cli;

        CURSOR cur_clientes (p_id_categoria NUMBER) IS
            SELECT c.pnombre_cli || ' ' || c.appaterno_cli || ' ' || c.apmaterno_cli AS nombre_completo,
                   c.renta
              FROM cliente c
             WHERE c.id_categoria_cli = p_id_categoria
             ORDER BY c.appaterno_cli;

        v_total       NUMBER;
        v_suma        NUMBER;
        v_max_renta   NUMBER;
        v_max_nombre  VARCHAR2(100);
    BEGIN
        DELETE FROM resumen_categoria_cliente;
        FOR cat IN cur_categoria LOOP
            v_total := 0; v_suma := 0; v_max_renta := 0; v_max_nombre := NULL;
            FOR cli IN cur_clientes(cat.id_categoria_cli) LOOP
                v_total := v_total + 1;
                v_suma  := v_suma + cli.renta;
                IF cli.renta > v_max_renta THEN
                    v_max_renta  := cli.renta;
                    v_max_nombre := cli.nombre_completo;
                END IF;
            END LOOP;
            INSERT INTO resumen_categoria_cliente
            VALUES (cat.nombre_categoria, v_total,
                    CASE WHEN v_total > 0 THEN ROUND(v_suma / v_total) ELSE 0 END,
                    v_max_nombre, v_max_renta, SYSDATE);
        END LOOP;
        COMMIT;
    END sp_resumen_categorias;

    -- -----------------------------------------------------------------
    -- Reporte CLIENTES_ARRIENDOS_MENOS_PROM
    -- -----------------------------------------------------------------
    PROCEDURE sp_clientes_menos_promedio(p_anno IN NUMBER) IS
        v_promedio NUMBER;
    BEGIN
        SELECT AVG(total)
          INTO v_promedio
          FROM (SELECT COUNT(*) AS total FROM arriendo_camion GROUP BY numrun_cli);

        DELETE FROM clientes_arriendos_menos_prom WHERE anno_proceso = p_anno;

        INSERT INTO clientes_arriendos_menos_prom
        SELECT p_anno, c.numrun_cli,
               c.pnombre_cli || ' ' || c.appaterno_cli || ' ' || c.apmaterno_cli,
               COUNT(a.id_arriendo), ROUND(v_promedio, 2)
          FROM cliente c
          JOIN arriendo_camion a ON a.numrun_cli = c.numrun_cli
         GROUP BY c.numrun_cli, c.pnombre_cli, c.appaterno_cli, c.apmaterno_cli
        HAVING COUNT(a.id_arriendo) < v_promedio;

        COMMIT;
    EXCEPTION
        WHEN ZERO_DIVIDE OR NO_DATA_FOUND THEN
            ROLLBACK;
            RAISE_APPLICATION_ERROR(-20003, 'No hay arriendos para calcular el promedio');
    END sp_clientes_menos_promedio;

    -- -----------------------------------------------------------------
    -- Excepcion definida por el usuario (ejercicio EXCEPCIONES, ejemplo 2)
    -- -----------------------------------------------------------------
    PROCEDURE sp_actualizar_tarifa(p_patente IN camion.nro_patente%TYPE, p_valor IN NUMBER) IS
    BEGIN
        IF p_valor IS NULL OR p_valor <= 0 THEN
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
    END sp_actualizar_tarifa;

END pkg_truck_rental;
/
SHOW ERRORS

-- ---------------------------------------------------------------------
-- Trigger 1: valida la tarifa y completa la garantia antes de guardar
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
-- Trigger 2: deja registro de cada cambio de tarifa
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

-- Primera ejecucion de los procesos para que la app tenga datos
BEGIN
    pkg_truck_rental.sp_reporte_demanda;
    pkg_truck_rental.sp_resumen_categorias;
    pkg_truck_rental.sp_clientes_menos_promedio(EXTRACT(YEAR FROM SYSDATE));
END;
/
