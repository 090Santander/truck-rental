package cl.duoc.camiones.service;

import cl.duoc.camiones.dto.CamionDTO;
import cl.duoc.camiones.exception.NotFoundException;
import cl.duoc.camiones.model.Camion;
import cl.duoc.camiones.repository.CamionRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class CamionService {

    private static final Logger log = LoggerFactory.getLogger(CamionService.class);

    private final CamionRepository camionRepository;
    private final MongoTemplate mongoTemplate;

    /**
     * Catálogo: filtra por campos embebidos sin JOIN, como R1 del informe:
     * db.camiones.find({ "tipo.nombre": "Frigorífico" }).sort({ valor_arriendo_dia: -1 })
     */
    public List<CamionDTO> catalogo(String tipo, String marca, String orden) {
        log.debug("Catálogo tipo={} marca={} orden={}", tipo, marca, orden);

        Query query = new Query();
        if (tieneTexto(tipo)) query.addCriteria(Criteria.where("tipo.nombre").regex(exacto(tipo), "i"));
        if (tieneTexto(marca)) query.addCriteria(Criteria.where("marca").regex(exacto(marca), "i"));

        Sort.Direction dir = "precio_desc".equals(orden) ? Sort.Direction.DESC : Sort.Direction.ASC;
        query.with(Sort.by(dir, "valor_arriendo_dia"));

        return mongoTemplate.find(query, Camion.class).stream()
                .map(this::convertirADTO)
                .toList();
    }

    public CamionDTO buscarPorPatente(String patente) {
        return camionRepository.findById(patente.toUpperCase())
                .map(this::convertirADTO)
                .orElseThrow(() -> new NotFoundException("No existe el camión con patente " + patente));
    }

    public List<String> listarTipos() {
        return mongoTemplate.findDistinct(new Query(), "tipo.nombre", Camion.class, String.class)
                .stream().sorted().toList();
    }

    public List<String> listarMarcas() {
        return mongoTemplate.findDistinct(new Query(), "marca", Camion.class, String.class)
                .stream().sorted().toList();
    }

    private CamionDTO convertirADTO(Camion c) {
        return CamionDTO.builder()
                .id(c.getId())
                .color(c.getColor())
                .motor(c.getMotor())
                .anio(c.getAnio())
                .marca(c.getMarca())
                .tipo(c.getTipo())
                .valorArriendoDia(c.getValorArriendoDia())
                .valorGarantiaDia(c.getValorGarantiaDia())
                .empleadoResponsable(c.getEmpleadoResponsable())
                .imagen(c.getImagen())
                .build();
    }

    private static boolean tieneTexto(String s) {
        return s != null && !s.isBlank();
    }

    private static String exacto(String s) {
        return "^" + Pattern.quote(s.trim()) + "$";
    }
}
