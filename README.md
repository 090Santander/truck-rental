# Truck Rental

Proyecto semestral de **Taller de Base de Datos (BDY1103)**. Es una aplicación integral que combina:

- **Oracle + PL/SQL:** la base relacional original de Truck Rental, con un paquete de procedimientos y funciones, una excepción propia, un VARRAY, un RECORD, cursores anidados y triggers.
- **MongoDB:** el modelo de documentos al que se migró la base (EP3), manipulado con operaciones CRUD.
- **Aplicación web:** microservicios Spring Boot detrás de un API Gateway, login con roles, dashboards e interfaz React con Tailwind.

## Arquitectura

```mermaid
flowchart LR
    W["Web React + Tailwind (nginx)"] --> G["API Gateway"]
    P["Postman / Swagger"] --> G
    G --> CL["Clientes<br/>CRUD · login · dashboards"]
    G --> CA["Camiones<br/>catálogo"]
    G --> RE["Reportes<br/>PL/SQL"]

    CL --> E["Eureka Server"]
    CA --> E
    RE --> E
    G --> E

    CL --> M[("MongoDB<br/>truck_rental")]
    CA --> M
    RE --> O[("Oracle<br/>PKG_TRUCK_RENTAL")]
```

## Roles y usuarios

La seguridad usa **Spring Security con HTTP Basic** en cada microservicio. La web guarda la sesión en el navegador y envía las credenciales en cada petición.

| Usuario | Contraseña | Rol | Puede |
|---|---|---|---|
| `admin` | `admin123` | ADMIN | Dashboard general, operación, flota, CRUD completo de clientes, Oracle (incluye cambiar tarifas) |
| `empleado` | `empleado123` | EMPLEADO | Dashboard de operación, flota, crear y editar clientes, ver reportes de Oracle |
| `cliente` | `cliente123` | CLIENTE | Solo el catálogo de camiones |

Las reglas también se aplican en la API, no solo en la interfaz:

| Recurso | ADMIN | EMPLEADO | CLIENTE |
|---|:---:|:---:|:---:|
| `GET /api/camiones/**` | ✓ | ✓ | ✓ |
| `GET / POST / PUT /api/clientes/**` | ✓ | ✓ | 403 |
| `DELETE /api/clientes/**` | ✓ | 403 | 403 |
| `GET /api/dashboard/admin` | ✓ | 403 | 403 |
| `GET /api/dashboard/empleado` | ✓ | ✓ | 403 |
| `GET /api/oracle/**` | ✓ | ✓ | 403 |
| `PUT /api/oracle/**` (tarifas) | ✓ | 403 | 403 |

## Objetos PL/SQL (Oracle)

Los scripts están en `docker/oracle/init/` y se ejecutan solos la primera vez que se crea el contenedor de Oracle:

| Script | Contenido |
|---|---|
| `01-esquema.sql` | Las 17 tablas del negocio y 3 tablas de resultados |
| `02-datos.sql` | Los mismos camiones y clientes que MongoDB, y 72 arriendos generados con el mismo algoritmo |
| `03-plsql.sql` | Paquete `PKG_TRUCK_RENTAL` y los triggers |

| Objeto | Tipo | Técnica PL/SQL | Endpoint |
|---|---|---|---|
| `fn_valor_camion` | Función | Excepción predefinida `NO_DATA_FOUND` → `ORA-20001` | `GET /api/oracle/camiones/{patente}/valor` |
| `fn_clasificar_demanda` | Función | `VARRAY` Alta / Media / Baja / Sin Demanda | (usada por el reporte de demanda) |
| `sp_reporte_demanda` | Procedimiento | `RECORD` + cursor explícito | `GET /api/oracle/demanda` |
| `sp_resumen_categorias` | Procedimiento | Cursores con parámetro y loops anidados | `GET /api/oracle/categorias` |
| `sp_clientes_menos_promedio` | Procedimiento | Llena `CLIENTES_ARRIENDOS_MENOS_PROM` | `GET /api/oracle/clientes-menos-promedio` |
| `sp_actualizar_tarifa` | Procedimiento | Excepción propia `ex_tarifa_invalida` → `ORA-20002` | `PUT /api/oracle/camiones/{patente}/tarifa` |
| `trg_valida_tarifa` | Trigger BEFORE | Valida la tarifa y recalcula la garantía | (se dispara al actualizar) |
| `trg_auditoria_tarifa` | Trigger AFTER | Registra cada cambio en `AUDITORIA_TARIFA` | `GET /api/oracle/auditoria` |

Estos objetos adaptan los ejercicios `EXCEPCIONES.sql`, `CURSORES_LOOPS_ANIDADOS.sql` y `RECORD_VARRAY.sql` al modelo de Truck Rental. El microservicio traduce los errores de Oracle a HTTP: `ORA-20001` → 404, `ORA-20002` → 400 y `ORA-20003` → 409.

## Modelo NoSQL (MongoDB)

Los microservicios `clientes` y `camiones` comparten la base `truck_rental`. En el EP3 el modelo se diseñó como una sola base con 5 colecciones (`clientes`, `camiones`, `empleados`, `arriendos` y `tarifas`).

- La API usa nombres en camelCase (`apPaterno`). En MongoDB se guardan como en el EP3 (`ap_paterno`) gracias a `@Field`.
- Al eliminar un cliente se cuentan sus arriendos con `countDocuments` (operación D2 del informe). Si tiene alguno, la API responde **409**.
- Los dashboards usan agregaciones de MongoDB: `$group`, `$lookup` (R3), el promedio de arriendos (R4) y `$dateToString` por mes.

## Microservicios

| Servicio | Responsabilidad | Puerto | Ruta |
|---|---|---:|---|
| Eureka Server | Registro de servicios | 8761 | `/` |
| API Gateway | Entrada única | 8081 | `/api/**` |
| Clientes | CRUD, login (`/api/auth/me`) y dashboards | 8082 | `/api/clientes`, `/api/auth`, `/api/dashboard` |
| Camiones | Catálogo con imágenes | 8083 | `/api/camiones` |
| Reportes | Ejecuta el paquete PL/SQL en Oracle | 8084 | `/api/oracle` |
| Frontend | React + Tailwind (nginx) | 3000 | `/` |
| MongoDB | Base `truck_rental` | 27017 | — |
| Oracle Free 23 | Esquema `TRUCK` en `FREEPDB1` | 1521 | — |

## Interfaz web

- **Login** con usuarios de demostración.
- **Dashboard ADMIN:** indicadores animados, arriendos por mes, clientes por categoría, top de camiones y flota por tipo.
- **Dashboard EMPLEADO (operación):** arriendos activos, últimos arriendos y clientes bajo el promedio.
- **Flota:** catálogo con imágenes por tipo de camión, filtros y ficha de detalle.
- **Clientes:** CRUD con modales y notificaciones. El botón de eliminar solo aparece para ADMIN.
- **Oracle PL/SQL:** resultados de los procedimientos, cambio de tarifa (muestra el error de la excepción propia) y la auditoría que registra el trigger.

Diseño: tema oscuro con efecto de vidrio, fondo animado, transiciones con framer-motion y gráficos con recharts.

## Ejecución con Docker

```bash
docker compose up -d --build
docker compose ps
```

La primera vez, Oracle demora unos minutos en crear la base y ejecutar los scripts. Para seguir el avance:

```bash
docker compose logs -f oracle-truckrental   # espera "DATABASE IS READY TO USE!"
```

| Qué | URL |
|---|---|
| Web | http://localhost:3000 |
| API Gateway | http://localhost:8081 |
| Eureka | http://localhost:8761 |
| Swagger | http://localhost:8082/swagger-ui.html · :8083 · :8084 (botón **Authorize** con usuario y contraseña) |

Para borrar todo y volver a cargar los datos iniciales:

```bash
docker compose down -v
docker compose up -d --build
```

### Conectarse a Oracle desde SQL Developer o DBeaver

| Campo | Valor |
|---|---|
| Host / Puerto | `localhost` / `1521` |
| Servicio | `FREEPDB1` |
| Usuario / Clave | `truck` / `truck123` |

```sql
EXEC pkg_truck_rental.sp_reporte_demanda;
SELECT * FROM demanda_camion;
```

## Probar con Postman

Importa `postman/TruckRental.postman_collection.json`. Cada petición ya trae su usuario configurado e incluye los errores esperados (401, 403, 404, 409 y `ORA-20002`). También puedes usar `postman/api.http` con la extensión REST Client de VS Code.

## Pruebas

```bash
cd clientes && ./mvnw test     # también en camiones y reportes
xdg-open target/site/jacoco/index.html
```

## Flujo recomendado para la demostración

1. Ejecutar `docker compose up -d --build` y revisar en Eureka que aparezcan `CLIENTES`, `CAMIONES`, `REPORTES` y `API-GATEWAY`.
2. Entrar como **cliente**: solo ve la flota.
3. Entrar como **empleado**: dashboard de operación, crear y editar un cliente; no puede eliminar.
4. Entrar como **admin**: dashboard general, eliminar el cliente creado, intentar eliminar a Miguel Uval (409).
5. En **Oracle PL/SQL**: cambiar una tarifa a un valor válido (aparece en la auditoría) y luego a `-5000` (excepción propia `ORA-20002`).
6. Repetir algunas peticiones desde Postman y mostrar Swagger.

## Documentación

| Archivo | Contenido |
|---|---|
| `docs/Informe_EP3_TRUCK_RENTAL.docx` | Informe del EP3 |
| `docs/TRUCK_RENTAL_EFT_Presentacion.pptx` | Presentación con notas del orador |
| `postman/` | Colección de Postman y archivo `.http` |

## Equipo

Renato Santander · Diego Amigo · Roselin Verdu — Sección 002D · Docente Victor Cofre
