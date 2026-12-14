-- =====================================================================
-- TRUCK RENTAL · Esquema relacional (Oracle) · 17 tablas del negocio
-- + 4 tablas de resultados y control que llenan los objetos PL/SQL
-- Se ejecuta automáticamente la primera vez que se crea el contenedor.
-- =====================================================================
CONNECT truck/truck123@//localhost:1521/FREEPDB1

-- ---------- Catálogos ----------
CREATE TABLE comuna (
    id_comuna      NUMBER(3)     CONSTRAINT pk_comuna PRIMARY KEY,
    nombre_comuna  VARCHAR2(40)  NOT NULL
);

CREATE TABLE estado_civil (
    id_estado_civil    NUMBER(2)    CONSTRAINT pk_estado_civil PRIMARY KEY,
    desc_estado_civil  VARCHAR2(20) NOT NULL
);

CREATE TABLE categoria_cliente (
    id_categoria_cli  NUMBER(2)    CONSTRAINT pk_categoria_cliente PRIMARY KEY,
    nombre_categoria  VARCHAR2(20) NOT NULL
);

CREATE TABLE marca (
    id_marca      NUMBER(3)    CONSTRAINT pk_marca PRIMARY KEY,
    nombre_marca  VARCHAR2(30) NOT NULL
);

CREATE TABLE tipo_camion (
    id_tipo_camion      VARCHAR2(1)  CONSTRAINT pk_tipo_camion PRIMARY KEY,
    nombre_tipo_camion  VARCHAR2(40) NOT NULL
);

CREATE TABLE tipo_salud (
    id_salud       NUMBER(2)    CONSTRAINT pk_tipo_salud PRIMARY KEY,
    nombre_salud   VARCHAR2(20) NOT NULL,
    pct_descuento  NUMBER(4,2)  NOT NULL
);

CREATE TABLE categoria_empleado (
    id_categoria_emp    NUMBER(2)    CONSTRAINT pk_categoria_empleado PRIMARY KEY,
    desc_categoria_emp  VARCHAR2(30) NOT NULL
);

-- ---------- Personas ----------
CREATE TABLE cliente (
    numrun_cli        NUMBER(10)    CONSTRAINT pk_cliente PRIMARY KEY,
    dvrun_cli         VARCHAR2(1)   NOT NULL,
    pnombre_cli       VARCHAR2(30)  NOT NULL,
    snombre_cli       VARCHAR2(30),
    appaterno_cli     VARCHAR2(30)  NOT NULL,
    apmaterno_cli     VARCHAR2(30),
    direccion         VARCHAR2(60),
    id_comuna         NUMBER(3)     CONSTRAINT fk_cliente_comuna REFERENCES comuna,
    fono_fijo         NUMBER(10),
    celular           NUMBER(10),
    renta             NUMBER(10)    NOT NULL,
    fecha_nac         DATE,
    id_categoria_cli  NUMBER(2)     CONSTRAINT fk_cliente_categoria REFERENCES categoria_cliente,
    id_estado_civil   NUMBER(2)     CONSTRAINT fk_cliente_estado REFERENCES estado_civil
);

CREATE TABLE empleado (
    numrun_emp        NUMBER(10)    CONSTRAINT pk_empleado PRIMARY KEY,
    dvrun_emp         VARCHAR2(1)   NOT NULL,
    pnombre_emp       VARCHAR2(30)  NOT NULL,
    snombre_emp       VARCHAR2(30),
    appaterno_emp     VARCHAR2(30)  NOT NULL,
    apmaterno_emp     VARCHAR2(30),
    sueldo_base       NUMBER(10)    NOT NULL,
    fecha_contrato    DATE          NOT NULL,
    id_comuna         NUMBER(3)     CONSTRAINT fk_empleado_comuna REFERENCES comuna,
    id_estado_civil   NUMBER(2)     CONSTRAINT fk_empleado_estado REFERENCES estado_civil,
    id_salud          NUMBER(2)     CONSTRAINT fk_empleado_salud REFERENCES tipo_salud,
    id_categoria_emp  NUMBER(2)     CONSTRAINT fk_empleado_categoria REFERENCES categoria_empleado
);

CREATE TABLE informacion_sii (
    anno_tributario  NUMBER(4),
    numrun_emp       NUMBER(10) CONSTRAINT fk_sii_empleado REFERENCES empleado,
    renta_anual      NUMBER(12),
    CONSTRAINT pk_informacion_sii PRIMARY KEY (anno_tributario, numrun_emp)
);

-- ---------- Flota ----------
CREATE TABLE camion (
    nro_patente         VARCHAR2(6)   CONSTRAINT pk_camion PRIMARY KEY,
    anio                NUMBER(4)     NOT NULL,
    color               VARCHAR2(20),
    motor               VARCHAR2(5),
    valor_arriendo_dia  NUMBER(8)     NOT NULL,
    valor_garantia_dia  NUMBER(8),
    id_tipo_camion      VARCHAR2(1)   CONSTRAINT fk_camion_tipo REFERENCES tipo_camion,
    id_marca            NUMBER(3)     CONSTRAINT fk_camion_marca REFERENCES marca,
    numrun_emp          NUMBER(10)    CONSTRAINT fk_camion_empleado REFERENCES empleado
);

CREATE TABLE hist_arriendo_anual_camion (
    anno_proceso           NUMBER(4),
    nro_patente            VARCHAR2(6) CONSTRAINT fk_hist_camion REFERENCES camion,
    total_veces_arrendado  NUMBER(5),
    CONSTRAINT pk_hist_arriendo PRIMARY KEY (anno_proceso, nro_patente)
);

-- ---------- Operación ----------
CREATE SEQUENCE seq_arriendo START WITH 1 INCREMENT BY 1;

CREATE TABLE arriendo_camion (
    id_arriendo         NUMBER(8)    CONSTRAINT pk_arriendo PRIMARY KEY,
    fecha_ini_arriendo  DATE         NOT NULL,
    dias_solicitados    NUMBER(3)    NOT NULL,
    fecha_devolucion    DATE,
    nro_patente         VARCHAR2(6)  CONSTRAINT fk_arriendo_camion REFERENCES camion,
    numrun_cli          NUMBER(10)   CONSTRAINT fk_arriendo_cliente REFERENCES cliente
);

CREATE TABLE bonif_arriendos_mensual (
    anno_mes_proceso    NUMBER(6),
    numrun_emp          NUMBER(10) CONSTRAINT fk_bonif_empleado REFERENCES empleado,
    total_arriendos     NUMBER(5),
    monto_bonificacion  NUMBER(10),
    CONSTRAINT pk_bonif PRIMARY KEY (anno_mes_proceso, numrun_emp)
);

-- ---------- Tarifas ----------
CREATE TABLE comision (
    id_tramo        NUMBER(2)  CONSTRAINT pk_comision PRIMARY KEY,
    monto_inferior  NUMBER(10) NOT NULL,
    monto_superior  NUMBER(10) NOT NULL,
    valor_comision  NUMBER(8)  NOT NULL
);

CREATE TABLE monto_multas (
    dia_ini_atraso  NUMBER(3) CONSTRAINT pk_monto_multas PRIMARY KEY,
    dia_fin_atraso  NUMBER(3) NOT NULL,
    monto           NUMBER(8) NOT NULL
);

-- ---------- Reporte original del negocio ----------
CREATE TABLE clientes_arriendos_menos_prom (
    anno_proceso     NUMBER(4),
    numrun_cli       NUMBER(10),
    nombre_cliente   VARCHAR2(100),
    total_arriendos  NUMBER(5),
    promedio         NUMBER(6,2),
    CONSTRAINT pk_cli_menos_prom PRIMARY KEY (anno_proceso, numrun_cli)
);

-- =====================================================================
-- Tablas de resultados de los objetos PL/SQL (las lee el microservicio)
-- =====================================================================
CREATE TABLE demanda_camion (
    nro_patente      VARCHAR2(6) CONSTRAINT pk_demanda PRIMARY KEY,
    marca            VARCHAR2(30),
    tipo             VARCHAR2(40),
    valor_dia        NUMBER(8),
    total_arriendos  NUMBER(5),
    clasificacion    VARCHAR2(20),
    fecha_proceso    DATE
);

CREATE TABLE resumen_categoria_cliente (
    categoria            VARCHAR2(20) CONSTRAINT pk_resumen_cat PRIMARY KEY,
    total_clientes       NUMBER(5),
    renta_promedio       NUMBER(12),
    cliente_mayor_renta  VARCHAR2(100),
    renta_maxima         NUMBER(10),
    fecha_proceso        DATE
);

CREATE TABLE auditoria_tarifa (
    id_auditoria    NUMBER GENERATED ALWAYS AS IDENTITY CONSTRAINT pk_auditoria PRIMARY KEY,
    nro_patente     VARCHAR2(6),
    valor_anterior  NUMBER(8),
    valor_nuevo     NUMBER(8),
    usuario_bd      VARCHAR2(30),
    fecha_cambio    DATE
);

-- Bitacora: la llenan el procedimiento privado pr_registrar_log (tipo PROCEDIMIENTO)
-- y el trigger de sentencia trg_control_camion (tipo SENTENCIA)
CREATE TABLE log_proceso (
    id_log      NUMBER GENERATED ALWAYS AS IDENTITY CONSTRAINT pk_log_proceso PRIMARY KEY,
    proceso     VARCHAR2(40)  NOT NULL,
    tipo        VARCHAR2(15)  NOT NULL,
    estado      VARCHAR2(10)  NOT NULL,
    filas       NUMBER(6),
    mensaje     VARCHAR2(400),
    usuario_bd  VARCHAR2(30),
    fecha       DATE
);
