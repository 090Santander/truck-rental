-- =====================================================================
-- TRUCK RENTAL - Prueba de los triggers y de las excepciones
-- Ejecutar con:
--   docker exec -i oracle-truckrental sqlplus -s /nolog < docker/oracle/pruebas/pruebas_triggers.sql
-- Al final se restaura la tarifa original de TY1003 (21000).
-- =====================================================================
CONNECT truck/truck123@//localhost:1521/FREEPDB1
SET SERVEROUTPUT ON
SET FEEDBACK OFF
COLUMN nro_patente FORMAT A10

PROMPT === Antes ===
SELECT nro_patente, valor_arriendo_dia, valor_garantia_dia FROM camion WHERE nro_patente = 'TY1003';

PROMPT === Caso 1: tarifa valida (25000) ===
EXEC pkg_truck_rental.sp_actualizar_tarifa('TY1003', 25000);
SELECT nro_patente, valor_arriendo_dia, valor_garantia_dia FROM camion WHERE nro_patente = 'TY1003';
SELECT nro_patente, valor_anterior, valor_nuevo, usuario_bd
  FROM auditoria_tarifa ORDER BY id_auditoria DESC FETCH FIRST 1 ROWS ONLY;

PROMPT === Caso 2: tarifa negativa por el paquete (excepcion propia) ===
BEGIN
    pkg_truck_rental.sp_actualizar_tarifa('TY1003', -5000);
EXCEPTION
    WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE(SQLERRM);
END;
/

PROMPT === Caso 3: UPDATE directo sin pasar por el paquete (trigger) ===
BEGIN
    UPDATE camion SET valor_arriendo_dia = -5000 WHERE nro_patente = 'TY1003';
EXCEPTION
    WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE(SQLERRM);
END;
/

PROMPT === Caso 4: patente inexistente (NO_DATA_FOUND) ===
DECLARE
    v NUMBER;
BEGIN
    v := pkg_truck_rental.fn_valor_camion('ZZ9999');
EXCEPTION
    WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE(SQLERRM);
END;
/

PROMPT === Restaurar tarifa original ===
EXEC pkg_truck_rental.sp_actualizar_tarifa('TY1003', 21000);
SELECT nro_patente, valor_arriendo_dia, valor_garantia_dia FROM camion WHERE nro_patente = 'TY1003';
