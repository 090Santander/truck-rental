# Truck Rental

MVP de la **Evaluación Parcial 3 de Taller de Base de Datos (BDY1103)**. La base de datos relacional de Truck Rental (17 tablas en Oracle) se migró a un modelo de documentos en **MongoDB**. Sobre ella se construyó una arquitectura de microservicios con Spring Boot, Eureka, API Gateway, Docker y una interfaz web en React.

El sistema permite:

- consultar el **catálogo de camiones**, con filtros por tipo y marca y orden por precio;
- hacer el **CRUD de clientes**: crear, listar, buscar, actualizar y eliminar.

## Arquitectura

```mermaid
flowchart LR
    W["Web React (nginx)"] --> G["API Gateway"]
    P["Postman / Swagger"] --> G
    G --> CL["Clientes"]
    G --> CA["Camiones"]

    CL --> E["Eureka Server"]
    CA --> E
    G --> E

    CL --> M[("MongoDB truck_rental")]
    CA --> M
```

Los dos microservicios comparten la base `truck_rental`, porque en el EP3 el modelo se diseñó como una sola base con 5 colecciones (`clientes`, `camiones`, `empleados`, `arriendos` y `tarifas`). Cada servicio es dueño de su colección. `clientes` además consulta `arriendos` para validar las eliminaciones.

## Tecnologías

| Tecnología | Uso |
|---|---|
| Java 21 | Lenguaje base de los microservicios |
| Spring Boot 4 | APIs REST |
| Spring Data MongoDB | Acceso a las colecciones del EP3 |
| Spring Cloud Gateway | Entrada única a los microservicios |
| Netflix Eureka | Registro y descubrimiento de servicios |
| MongoDB 7 | Base de datos de documentos |
| React + Vite | Interfaz web |
| Docker / Docker Compose | Contenedores y ejecución local |
| Swagger / OpenAPI | Documentación interactiva de endpoints |
| JUnit + Mockito + JaCoCo | Pruebas y cobertura |
| GitHub Actions | Construcción y publicación de imágenes en GHCR |

## Microservicios

| Servicio | Responsabilidad | Puerto local | Ruta principal |
|---|---|---:|---|
| Eureka Server | Registro de microservicios | 8761 | `/` |
| API Gateway | Puerta de entrada y enrutamiento | 8081 | `/api/**` |
| Clientes | CRUD de la colección `clientes` | 8082 | `/api/clientes` |
| Camiones | Catálogo de la colección `camiones` | 8083 | `/api/camiones` |
| Frontend | Interfaz web (nginx) | 3000 | `/` |
| MongoDB | Base `truck_rental` | 27017 | — |

## Endpoints (por API Gateway)

Base: `http://localhost:8081`

| Método | Ruta | Descripción | Respuestas |
|---|---|---|---|
| GET | `/api/camiones?tipo=&marca=&orden=precio_asc\|precio_desc` | Catálogo con filtros | 200 |
| GET | `/api/camiones/{patente}` | Un camión | 200 · 404 |
| GET | `/api/camiones/tipos` | Tipos para filtros | 200 |
| GET | `/api/camiones/marcas` | Marcas para filtros | 200 |
| GET | `/api/clientes?buscar=&categoria=&comuna=` | Listar / buscar clientes | 200 |
| GET | `/api/clientes/{run}` | Un cliente | 200 · 404 |
| POST | `/api/clientes` | Crear cliente | 201 · 400 · 409 |
| PUT | `/api/clientes/{run}` | Actualizar cliente | 200 · 400 · 404 |
| DELETE | `/api/clientes/{run}` | Eliminar cliente sin arriendos | 204 · 404 · 409 |

Ejemplos rápidos:

```bash
curl http://localhost:8081/api/camiones?tipo=Frigorífico&orden=precio_desc
curl http://localhost:8081/api/clientes?categoria=PLATINUM
curl -X DELETE http://localhost:8081/api/clientes/10639521   # 409: tiene arriendos
```

La API usa nombres en camelCase (`apPaterno`, `fechaNacimiento`). En MongoDB los campos se guardan igual que en el EP3 (`ap_paterno`, `fecha_nacimiento`) gracias a `@Field`.

## Equivalencia con el informe EP3

| Operación del informe | Endpoint |
|---|---|
| C1 · `db.clientes.insertOne()` | `POST /api/clientes` |
| R1 · `find({ "tipo.nombre": "Frigorífico" }).sort()` | `GET /api/camiones?tipo=Frigorífico&orden=precio_desc` |
| Filtro por categoría y comuna con `$in` | `GET /api/clientes?categoria=PLATINUM&comuna=La Reina` |
| U · `updateOne()` con `$set` | `PUT /api/clientes/{run}` |
| D2 · `countDocuments()` + `deleteOne()` | `DELETE /api/clientes/{run}` |

## Swagger

Cada microservicio expone su documentación en `/swagger-ui.html`:

| Servicio | Swagger |
|---|---|
| Clientes | http://localhost:8082/swagger-ui.html |
| Camiones | http://localhost:8083/swagger-ui.html |

## Health Check

```bash
curl http://localhost:8081/actuator/health
curl http://localhost:8082/actuator/health
curl http://localhost:8083/actuator/health
```

Respuesta esperada:

```json
{"status":"UP"}
```

## Ejecución local con Docker

Levantar MongoDB, Eureka, Gateway, microservicios y la web:

```bash
docker compose up -d --build
```

La primera vez, MongoDB carga los datos de ejemplo de `docker/mongo/init/01-truck-rental.js`: 8 camiones, 6 clientes y 5 arriendos.

| Qué | URL |
|---|---|
| Web | http://localhost:3000 |
| API Gateway | http://localhost:8081 |
| Eureka | http://localhost:8761 |

Ver servicios activos:

```bash
docker compose ps
```

Ver logs:

```bash
docker compose logs -f clientes
docker compose logs -f apigateway
```

Detener todo:

```bash
docker compose down        # mantiene los datos
docker compose down -v     # borra también la base (vuelve a cargar el seed)
```

### Importar los datos completos del EP3

Si tienes los JSON exportados del EP3 (`clientes.json`, `camiones.json`, `arriendos.json`, etc.):

```bash
docker exec -i mongo-truckrental mongoimport --db truck_rental --collection clientes --drop --jsonArray < clientes.json
docker exec -i mongo-truckrental mongoimport --db truck_rental --collection camiones --drop --jsonArray < camiones.json
docker exec -i mongo-truckrental mongoimport --db truck_rental --collection arriendos --drop --jsonArray < arriendos.json
```

## Ejecución sin Docker (perfil dev)

Requiere MongoDB en `localhost:27017`. Levanta cada servicio en una terminal, en este orden:

```bash
cd eurekaserver && ./mvnw spring-boot:run
cd clientes     && ./mvnw spring-boot:run
cd camiones     && ./mvnw spring-boot:run
cd apigateway   && ./mvnw spring-boot:run
cd frontend     && npm install && npm run dev   # http://localhost:5173
```

## Perfiles de ejecución

| Perfil | Uso |
|---|---|
| `dev` | Desarrollo local con MongoDB en localhost |
| `docker` | Ejecución con Docker Compose |
| `test` | Pruebas automatizadas |
| `prod` | Despliegue; recibe `MONGODB_URI`, `PORT` y `EUREKA_CLIENT_SERVICEURL_DEFAULTZONE` |

## Pruebas y cobertura

```bash
cd clientes
./mvnw test
xdg-open target/site/jacoco/index.html
```

| Servicio | Pruebas |
|---|---|
| Clientes | Servicio (Mockito) y controlador (MockMvc): 200, 201, 204, 400, 404 y 409 |
| Camiones | Servicio (Mockito) y controlador (MockMvc) |

## Probar con Postman

Importa `postman/TruckRental.postman_collection.json`. Trae las peticiones de camiones, el CRUD completo de clientes, los errores esperados (400 y 409) y los health checks. También puedes usar `postman/api.http` con la extensión REST Client de VS Code.

## Flujo recomendado para la demostración

1. Levantar todo con `docker compose up -d --build` y revisar `docker compose ps`.
2. Abrir Eureka (http://localhost:8761) y verificar que aparecen `CLIENTES`, `CAMIONES` y `API-GATEWAY`.
3. Abrir la web (http://localhost:3000) y filtrar el catálogo por **Frigorífico**.
4. Crear un cliente, editarlo y eliminarlo desde la web.
5. Intentar eliminar a Miguel Uval (10639521) y mostrar el **409**: tiene arriendos.
6. Repetir las operaciones desde Postman o Swagger.
7. Ejecutar `./mvnw test` en `clientes` y mostrar el reporte de JaCoCo.

## Documentación

| Archivo | Contenido |
|---|---|
| `docs/Informe_EP3_TRUCK_RENTAL.docx` | Informe del EP3, que incluye la sección 5 sobre el MVP |
| `docs/TRUCK_RENTAL_EP3_Presentacion.pptx` | Presentación con notas del orador |
| `postman/` | Colección de Postman y archivo `.http` |

## Estructura

```
truck-rental/
├── docker-compose.yml
├── docker/mongo/init/        Datos iniciales de truck_rental
├── eurekaserver/             Registro de servicios
├── apigateway/               Enrutamiento /api/**
├── clientes/                 Microservicio CRUD de clientes
│   └── src/main/java/cl/duoc/clientes/
│       ├── controller/ service/ repository/
│       ├── model/ dto/ exception/
├── camiones/                 Microservicio catálogo de camiones
├── frontend/                 React + nginx
├── postman/                  Colección de pruebas
├── docs/                     Informe y presentación
└── .github/workflows/        Publicación de imágenes Docker
```

## Equipo

Renato Santander · Diego Amigo · Jocelin — Sección 002D · Docente Victor Cofre
