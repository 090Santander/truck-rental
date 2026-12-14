-- =====================================================================
-- TRUCK RENTAL - Pruebas de los objetos PL/SQL (evidencia para el informe)
-- No se ejecuta al crear el contenedor. Correr en SQL Developer como TRUCK,
-- o desde la consola:
--   docker exec -it <contenedor-oracle> sqlplus truck/truck123@//localhost:1521/FREEPDB1 @/ruta/pruebas_plsql.sql
-- =====================================================================
SET SERVEROUTPUT ON
SET LINESIZE 200
SET PAGESIZE 100

PROMPT ===== 1. Funciones usadas en sentencias SQL =====
-- Funcion SIN parametros
SELECT pkg_truck_rental.fn_promedio_arriendos AS promedio_arriendos FROM dual;

-- Funciones CON parametros dentro de un SELECT masivo
SELECT c.nro_patente,
       pkg_truck_rental.fn_valor_camion(c.nro_patente)    AS valor_dia,
       COUNT(a.id_arriendo)                                AS total,
       pkg_truck_rental.fn_clasificar_demanda(COUNT(a.id_arriendo)) AS clasificacion
  FROM camion c
  LEFT JOIN arriendo_camion a ON a.nro_patente = c.nro_patente
 GROUP BY c.nro_patente
 ORDER BY total DESC;

PROMPT ===== 2. Procedimientos (proceso completo, sin parametros) =====
EXEC pkg_truck_rental.sp_procesar_todo

SELECT * FROM demanda_camion ORDER BY total_arriendos DESC;
SELECT * FROM resumen_categoria_cliente ORDER BY renta_promedio DESC;
SELECT * FROM clientes_arriendos_menos_prom ORDER BY total_arriendos;

PROMPT ===== 3. Excepciones =====
-- 3.1 Predefinida NO_DATA_FOUND -> ORA-20001
BEGIN
    DBMS_OUTPUT.PUT_LINE(pkg_truck_rental.fn_valor_camion('ZZ9999'));
EXCEPTION
    WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('3.1 -> ' || SQLERRM);
END;
/

-- 3.2 Definida por el usuario ex_tarifa_invalida -> ORA-20002
BEGIN
    pkg_truck_rental.sp_actualizar_tarifa('AA1001', -500);
EXCEPTION
    WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('3.2 -> ' || SQLERRM);
END;
/

-- 3.3 No predefinida ORA-01438 (PRAGMA EXCEPTION_INIT) -> ORA-20004
BEGIN
    pkg_truck_rental.sp_actualizar_tarifa('AA1001', 60000000);
EXCEPTION
    WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('3.3 -> ' || SQLERRM);
END;
/

-- 3.4 La excepcion publica del package tambien se puede capturar desde afuera
BEGIN
    RAISE pkg_truck_rental.ex_sin_arriendos;
EXCEPTION
    WHEN pkg_truck_rental.ex_sin_arriendos THEN
        DBMS_OUTPUT.PUT_LINE('3.4 -> capturada pkg_truck_rental.ex_sin_arriendos');
END;
/

PROMPT ===== 4. Triggers: fila vs. sentencia =====
-- Un solo UPDATE que modifica todos los frigorificos (tipo 'F')
SELECT COUNT(*) AS frigorificos FROM camion WHERE id_tipo_camion = 'F';

UPDATE camion
   SET valor_arriendo_dia = valor_arriendo_dia + 1000
 WHERE id_tipo_camion = 'F';

-- trg_valida_tarifa (fila): la garantia quedo en el doble
SELECT nro_patente, valor_arriendo_dia, valor_garantia_dia FROM camion WHERE id_tipo_camion = 'F';

-- trg_auditoria_tarifa (fila): UNA fila por cada camion
SELECT nro_patente, valor_anterior, valor_nuevo FROM auditoria_tarifa ORDER BY id_auditoria DESC
FETCH FIRST 10 ROWS ONLY;

-- trg_control_camion (sentencia): UNA sola fila para todo el UPDATE
SELECT proceso, tipo, mensaje, fecha FROM log_proceso WHERE tipo = 'SENTENCIA' ORDER BY id_log DESC
FETCH FIRST 3 ROWS ONLY;

-- Se deshace la prueba para dejar los datos como estaban
ROLLBACK;

PROMPT ===== 5. Log de los procedimientos (procedimiento privado pr_registrar_log) =====
SELECT proceso, tipo, estado, filas, mensaje, fecha
  FROM log_proceso
 ORDER BY id_log DESC
 FETCH FIRST 15 ROWS ONLY;

PROMPT ===== 6. Los elementos privados NO se ven desde afuera =====
-- Debe fallar con PLS-00302: el componente FN_NOMBRE_COMPLETO debe ser declarado
BEGIN
    DBMS_OUTPUT.PUT_LINE(pkg_truck_rental.fn_nombre_completo('A', 'B', 'C'));
END;
/
