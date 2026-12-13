-- =====================================================================
-- TRUCK RENTAL - Datos de ejemplo (los mismos camiones y clientes que MongoDB)
-- Nota: los textos van sin tildes para evitar problemas de codificacion en sqlplus.
-- =====================================================================
CONNECT truck/truck123@//localhost:1521/FREEPDB1
SET DEFINE OFF

INSERT INTO comuna VALUES (1, 'La Reina');
INSERT INTO comuna VALUES (2, 'Las Condes');
INSERT INTO comuna VALUES (3, 'Providencia');
INSERT INTO comuna VALUES (4, 'Maipu');
INSERT INTO comuna VALUES (5, 'Nunoa');
INSERT INTO comuna VALUES (6, 'San Miguel');
INSERT INTO comuna VALUES (7, 'Puente Alto');
INSERT INTO comuna VALUES (8, 'Vitacura');

INSERT INTO estado_civil VALUES (1, 'SOLTERO');
INSERT INTO estado_civil VALUES (2, 'CASADO');
INSERT INTO estado_civil VALUES (3, 'VIUDO');
INSERT INTO estado_civil VALUES (4, 'DIVORCIADO');

INSERT INTO categoria_cliente VALUES (1, 'BRONCE');
INSERT INTO categoria_cliente VALUES (2, 'PLATA');
INSERT INTO categoria_cliente VALUES (3, 'GOLD');
INSERT INTO categoria_cliente VALUES (4, 'PLATINUM');

INSERT INTO marca VALUES (1, 'Toyota');
INSERT INTO marca VALUES (2, 'Ford');
INSERT INTO marca VALUES (3, 'Mercedes Benz');
INSERT INTO marca VALUES (4, 'Lada');
INSERT INTO marca VALUES (5, 'Kia');
INSERT INTO marca VALUES (6, 'Nissan');
INSERT INTO marca VALUES (7, 'Volvo');
INSERT INTO marca VALUES (8, 'Hyundai');

INSERT INTO tipo_camion VALUES ('A', 'Tradicional 6 Toneladas');
INSERT INTO tipo_camion VALUES ('B', 'Camion 3/4');
INSERT INTO tipo_camion VALUES ('D', 'Trailer');
INSERT INTO tipo_camion VALUES ('E', 'Tolva');
INSERT INTO tipo_camion VALUES ('F', 'Frigorifico');

INSERT INTO tipo_salud VALUES (1, 'Fonasa', 7);
INSERT INTO tipo_salud VALUES (2, 'Isapre', 8.3);

INSERT INTO categoria_empleado VALUES (1, 'Encargado Arriendo');
INSERT INTO categoria_empleado VALUES (2, 'Administrativo');

INSERT INTO empleado VALUES (11745244, '3', 'KARINA', 'SOFIA', 'VENEGAS', 'SOTO', 1439042, DATE '1993-08-14', 5, 1, 2, 1);
INSERT INTO empleado VALUES (13512877, '6', 'PEDRO', NULL, 'LAGOS', 'MENA', 980000, DATE '2015-03-02', 3, 2, 1, 1);

-- Camiones: patente, anio, color, motor, valor dia, garantia, tipo, marca, responsable
INSERT INTO camion VALUES ('AA1001', 2016, 'Rojo',     '2.6', 23000, 46000,  'D', 1, 11745244);
INSERT INTO camion VALUES ('AXDD23', 2020, 'Blanco',   '3.0', 60000, 120000, 'F', 2, 11745244);
INSERT INTO camion VALUES ('FFDD23', 2021, 'Gris',     '3.0', 60000, 120000, 'F', 3, 13512877);
INSERT INTO camion VALUES ('BC1002', 2018, 'Blanco',   '2.8', 24000, 48000,  'F', 1, 13512877);
INSERT INTO camion VALUES ('TY1003', 2015, 'Azul',     '2.4', 21000, 42000,  'A', 4, 11745244);
INSERT INTO camion VALUES ('AHEW11', 2019, 'Negro',    '2.9', 35000, 70000,  'D', 5, 11745244);
INSERT INTO camion VALUES ('VR1003', 2017, 'Blanco',   '2.6', 27000, 54000,  'A', 3, 13512877);
INSERT INTO camion VALUES ('BT1002', 2019, 'Plata',    '2.5', 19000, 38000,  'B', 6, 13512877);
INSERT INTO camion VALUES ('KJ2201', 2022, 'Amarillo', '3.2', 52000, 104000, 'E', 7, 11745244);
INSERT INTO camion VALUES ('NM3307', 2021, 'Blanco',   '2.5', 21000, 42000,  'B', 8, 13512877);

-- Clientes: run, dv, nombres, apellidos, direccion, comuna, fijo, celular, renta, nacimiento, categoria, estado civil
INSERT INTO cliente VALUES (10639521, '0', 'MIGUEL',    'ANGEL',   'UVAL',      'RIQUELME', NULL, 1, NULL, 910639521, 300000,  DATE '1971-12-20', 4, 3);
INSERT INTO cliente VALUES (12459100, '4', 'SERGIO',    NULL,      'POBLETE',   'ROJAS',    NULL, 2, NULL, 912459100, 850000,  DATE '1980-04-02', 4, 2);
INSERT INTO cliente VALUES (14234526, 'K', 'ERIC',      NULL,      'MARTINEZ',  'SOTO',     NULL, 1, NULL, 914234526, 620000,  DATE '1988-07-15', 3, 1);
INSERT INTO cliente VALUES (9798844,  '1', 'JUAN',      'PABLO',   'MALTRAIN',  'DIAZ',     NULL, 2, NULL, 909798844, 1100000, DATE '1965-01-30', 4, 2);
INSERT INTO cliente VALUES (15112903, '6', 'PAULA',     'ANDREA',  'CASTRO',    'LEIVA',    NULL, 3, NULL, 915112903, 780000,  DATE '1984-11-03', 3, 2);
INSERT INTO cliente VALUES (13877410, '3', 'RODRIGO',   NULL,      'SEPULVEDA', 'ARAYA',    NULL, 4, NULL, 913877410, 560000,  DATE '1979-06-18', 2, 2);
INSERT INTO cliente VALUES (17654221, '9', 'DANIELA',   'IGNACIA', 'MORALES',   'PIZARRO',  NULL, 5, NULL, 917654221, 610000,  DATE '1992-02-27', 2, 1);
INSERT INTO cliente VALUES (11908732, '5', 'FRANCISCO', NULL,      'VERGARA',   'TORO',     NULL, 6, NULL, 911908732, 480000,  DATE '1975-08-09', 1, 4);
INSERT INTO cliente VALUES (16788210, '2', 'CAMILA',    NULL,      'FUENTES',   'DIAZ',     NULL, 4, NULL, 916788210, 450000,  DATE '1995-09-09', 1, 1);
INSERT INTO cliente VALUES (18220331, '7', 'VALENTINA', 'PAZ',     'ROJAS',     'MUNOZ',    NULL, 5, NULL, 918220331, 520000,  DATE '1998-03-21', 2, 1);
INSERT INTO cliente VALUES (19003114, '8', 'TOMAS',     NULL,      'HERRERA',   'GALLARDO', NULL, 7, NULL, 919003114, 400000,  DATE '2000-05-14', 1, 1);
INSERT INTO cliente VALUES (12765098, '1', 'CAROLINA',  NULL,      'NAVARRO',   'SOTO',     NULL, 8, NULL, 912765098, 930000,  DATE '1982-10-22', 3, 2);

INSERT INTO monto_multas VALUES (1, 5, 30000);
INSERT INTO monto_multas VALUES (6, 10, 40000);
INSERT INTO monto_multas VALUES (11, 15, 50000);
INSERT INTO monto_multas VALUES (16, 20, 60000);
INSERT INTO monto_multas VALUES (21, 50, 100000);

INSERT INTO comision VALUES (1, 0,       500000,   15000);
INSERT INTO comision VALUES (2, 500001,  1000000,  35000);
INSERT INTO comision VALUES (3, 1000001, 99999999, 60000);

-- ---------------------------------------------------------------------
-- 72 arriendos de los ultimos 12 meses. Usa el MISMO generador
-- pseudoaleatorio que el script de MongoDB, asi ambas bases quedan iguales.
-- ---------------------------------------------------------------------
DECLARE
    TYPE t_runs     IS VARRAY(19) OF NUMBER;
    TYPE t_patentes IS VARRAY(10) OF VARCHAR2(6);
    -- clientes repetidos segun su "peso" (Miguel arrienda mas que el resto)
    v_pool t_runs := t_runs(
        10639521, 10639521, 10639521, 10639521, 10639521, 10639521,
        12459100, 12459100, 12459100, 14234526, 14234526, 14234526,
        9798844, 9798844, 15112903, 15112903, 13877410, 17654221, 11908732);
    v_pat t_patentes := t_patentes('AA1001','AXDD23','FFDD23','BC1002','TY1003','AHEW11','VR1003','BT1002','KJ2201','NM3307');
    v_seed    NUMBER := 7;
    v_run     NUMBER;
    v_patente VARCHAR2(6);
    v_atras   NUMBER;
    v_dias    NUMBER;
    v_inicio  DATE;
    v_devol   DATE;

    FUNCTION rnd(n NUMBER) RETURN NUMBER IS
    BEGIN
        v_seed := MOD(v_seed * 9301 + 49297, 233280);
        RETURN FLOOR(v_seed / 233280 * n);
    END;
BEGIN
    FOR n IN 1 .. 72 LOOP
        v_run := v_pool(rnd(v_pool.COUNT) + 1);
        IF MOD(n, 7) = 0 THEN
            v_patente := 'TY1003';
        ELSE
            v_patente := v_pat(rnd(v_pat.COUNT) + 1);
        END IF;
        v_atras  := FLOOR((72 - n) * 5.1) + rnd(4);
        v_inicio := TRUNC(SYSDATE) - v_atras;
        v_dias   := 1 + rnd(7);
        v_devol  := NULL;
        IF v_atras > v_dias + 16 THEN
            v_devol := v_inicio + v_dias + rnd(3);
        END IF;
        INSERT INTO arriendo_camion VALUES (seq_arriendo.NEXTVAL, v_inicio, v_dias, v_devol, v_patente, v_run);
    END LOOP;
END;
/

COMMIT;
