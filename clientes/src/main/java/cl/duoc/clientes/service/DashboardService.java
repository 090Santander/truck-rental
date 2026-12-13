package cl.duoc.clientes.service;

import lombok.RequiredArgsConstructor;
import org.bson.Document;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.*;

/**
 * Indicadores para los dashboards. Usa agregaciones de MongoDB ($group, $lookup, $match)
 * sobre las colecciones clientes, camiones y arriendos de la base truck_rental.
 */
@Service
@RequiredArgsConstructor
public class DashboardService {

    private final MongoTemplate mongoTemplate;

    /** Dashboard del rol ADMIN: visión general del negocio. */
    public Map<String, Object> admin() {
        Map<String, Object> kpis = new LinkedHashMap<>();
        kpis.put("clientes", count("clientes"));
        kpis.put("camiones", count("camiones"));
        kpis.put("arriendos", count("arriendos"));
        kpis.put("ingresos", ingresosEstimados());

        Map<String, Object> r = new LinkedHashMap<>();
        r.put("kpis", kpis);
        r.put("clientesPorCategoria", contarPor("clientes", "$categoria"));
        r.put("flotaPorTipo", contarPor("camiones", "$tipo.nombre"));
        r.put("arriendosPorMes", arriendosPorMes(12));
        r.put("topCamiones", topCamiones(5));
        return r;
    }

    /** Dashboard del rol EMPLEADO: operación del día a día. */
    public Map<String, Object> empleado() {
        LocalDate hoy = LocalDate.now(ZoneOffset.UTC);
        Date inicioMes = Date.from(hoy.withDayOfMonth(1).atStartOfDay().toInstant(ZoneOffset.UTC));

        Map<String, Object> kpis = new LinkedHashMap<>();
        kpis.put("activos", mongoTemplate.getCollection("arriendos")
                .countDocuments(new Document("fecha_devolucion", new Document("$exists", false))));
        kpis.put("arriendosMes", mongoTemplate.getCollection("arriendos")
                .countDocuments(new Document("fecha_inicio", new Document("$gte", inicioMes))));
        kpis.put("clientes", count("clientes"));
        kpis.put("camiones", count("camiones"));

        Map<String, Object> r = new LinkedHashMap<>();
        r.put("kpis", kpis);
        r.put("activos", arriendos(new Document("fecha_devolucion", new Document("$exists", false)), 8));
        r.put("ultimos", arriendos(new Document(), 8));
        r.put("bajoPromedio", clientesBajoPromedio(6));
        return r;
    }

    // ---------------------------------------------------------------- consultas

    private long count(String coleccion) {
        return mongoTemplate.getCollection(coleccion).countDocuments();
    }

    /** Suma de valor_arriendo_dia × dias_solicitados de todos los arriendos. */
    private double ingresosEstimados() {
        List<Document> pipeline = List.of(
                new Document("$group", new Document("_id", null).append("total", new Document("$sum",
                        new Document("$multiply", List.of(
                                new Document("$ifNull", List.of("$valor_arriendo_dia", 0)),
                                new Document("$ifNull", List.of("$dias_solicitados", 1))))))));
        Document d = mongoTemplate.getCollection("arriendos").aggregate(pipeline).first();
        return d == null ? 0 : num(d.get("total"));
    }

    private List<Map<String, Object>> contarPor(String coleccion, String campo) {
        List<Document> pipeline = List.of(
                new Document("$group", new Document("_id", campo).append("value", new Document("$sum", 1))),
                new Document("$sort", new Document("value", -1)));
        List<Map<String, Object>> out = new ArrayList<>();
        for (Document d : mongoTemplate.getCollection(coleccion).aggregate(pipeline)) {
            out.add(Map.of("label", String.valueOf(d.get("_id")), "value", num(d.get("value"))));
        }
        return out;
    }

    private List<Map<String, Object>> arriendosPorMes(int meses) {
        LocalDate desde = LocalDate.now(ZoneOffset.UTC).withDayOfMonth(1).minusMonths(meses - 1L);
        Date inicio = Date.from(desde.atStartOfDay().toInstant(ZoneOffset.UTC));
        List<Document> pipeline = List.of(
                new Document("$match", new Document("fecha_inicio", new Document("$gte", inicio))),
                new Document("$group", new Document("_id",
                        new Document("$dateToString", new Document("format", "%Y-%m").append("date", "$fecha_inicio")))
                        .append("total", new Document("$sum", 1))),
                new Document("$sort", new Document("_id", 1)));
        Map<String, Double> porMes = new HashMap<>();
        for (Document d : mongoTemplate.getCollection("arriendos").aggregate(pipeline)) {
            porMes.put(String.valueOf(d.get("_id")), num(d.get("total")));
        }
        // se rellenan los meses sin arriendos para que el gráfico sea continuo
        List<Map<String, Object>> out = new ArrayList<>();
        for (int i = 0; i < meses; i++) {
            String mes = desde.plusMonths(i).toString().substring(0, 7);
            out.add(Map.of("mes", mes, "total", porMes.getOrDefault(mes, 0.0)));
        }
        return out;
    }

    /** Equivale a R3 del informe: $group + $sort + $limit + $lookup a camiones. */
    private List<Map<String, Object>> topCamiones(int n) {
        List<Document> pipeline = List.of(
                new Document("$group", new Document("_id", "$nro_patente").append("total", new Document("$sum", 1))),
                new Document("$sort", new Document("total", -1)),
                new Document("$limit", n),
                new Document("$lookup", new Document("from", "camiones").append("localField", "_id")
                        .append("foreignField", "_id").append("as", "camion")),
                new Document("$unwind", new Document("path", "$camion").append("preserveNullAndEmptyArrays", true)));
        List<Map<String, Object>> out = new ArrayList<>();
        for (Document d : mongoTemplate.getCollection("arriendos").aggregate(pipeline)) {
            Document c = d.get("camion", Document.class);
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("patente", String.valueOf(d.get("_id")));
            m.put("marca", c == null ? "" : c.getString("marca"));
            Document tipo = c == null ? null : c.get("tipo", Document.class);
            m.put("tipo", tipo == null ? "" : tipo.getString("nombre"));
            m.put("total", num(d.get("total")));
            out.add(m);
        }
        return out;
    }

    private List<Map<String, Object>> arriendos(Document filtro, int n) {
        List<Map<String, Object>> out = new ArrayList<>();
        for (Document d : mongoTemplate.getCollection("arriendos").find(filtro)
                .sort(new Document("fecha_inicio", -1)).limit(n)) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", d.get("_id"));
            m.put("cliente", d.getString("cliente_nombre"));
            m.put("numrunCli", d.get("numrun_cli"));
            m.put("patente", d.getString("nro_patente"));
            m.put("valorDia", num(d.get("valor_arriendo_dia")));
            m.put("dias", num(d.get("dias_solicitados")));
            m.put("fechaInicio", d.getDate("fecha_inicio"));
            m.put("devuelto", d.containsKey("fecha_devolucion"));
            out.add(m);
        }
        return out;
    }

    /** Equivale a R4 del informe: clientes con menos arriendos que el promedio. */
    private Map<String, Object> clientesBajoPromedio(int n) {
        List<Document> pipeline = List.of(
                new Document("$group", new Document("_id", "$numrun_cli")
                        .append("nombre", new Document("$first", "$cliente_nombre"))
                        .append("total", new Document("$sum", 1))),
                new Document("$group", new Document("_id", null)
                        .append("promedio", new Document("$avg", "$total"))
                        .append("clientes", new Document("$push", "$$ROOT"))),
                new Document("$unwind", "$clientes"),
                new Document("$match", new Document("$expr", new Document("$lt", List.of("$clientes.total", "$promedio")))),
                new Document("$sort", new Document("clientes.total", 1)));
        double promedio = 0;
        List<Map<String, Object>> lista = new ArrayList<>();
        for (Document d : mongoTemplate.getCollection("arriendos").aggregate(pipeline)) {
            promedio = num(d.get("promedio"));
            Document c = d.get("clientes", Document.class);
            lista.add(Map.of("nombre", String.valueOf(c.get("nombre")), "total", num(c.get("total"))));
        }
        Map<String, Object> r = new LinkedHashMap<>();
        r.put("promedio", Math.round(promedio * 100) / 100.0);
        r.put("total", lista.size());
        r.put("clientes", lista.subList(0, Math.min(n, lista.size())));
        return r;
    }

    private static double num(Object o) {
        return o instanceof Number x ? x.doubleValue() : 0;
    }
}
