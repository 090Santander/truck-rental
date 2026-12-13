package cl.duoc.clientes.service;

import cl.duoc.clientes.dto.ClienteDTO;
import cl.duoc.clientes.exception.ConflictException;
import cl.duoc.clientes.exception.NotFoundException;
import cl.duoc.clientes.exception.RequestException;
import cl.duoc.clientes.model.Cliente;
import cl.duoc.clientes.repository.ClienteRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class ClienteService {

    private static final Logger log = LoggerFactory.getLogger(ClienteService.class);

    private final ClienteRepository clienteRepository;
    private final MongoTemplate mongoTemplate;

    /** READ con filtros opcionales: equivale a db.clientes.find({...}) */
    public List<ClienteDTO> listarClientes(String buscar, String categoria, String comuna) {
        log.debug("Listando clientes buscar={} categoria={} comuna={}", buscar, categoria, comuna);

        List<Criteria> filtros = new ArrayList<>();
        if (tieneTexto(categoria)) filtros.add(Criteria.where("categoria").regex(exacto(categoria), "i"));
        if (tieneTexto(comuna)) filtros.add(Criteria.where("comuna").regex(exacto(comuna), "i"));
        if (tieneTexto(buscar)) {
            String patron = Pattern.quote(buscar.trim());
            filtros.add(new Criteria().orOperator(
                    Criteria.where("nombre.primer").regex(patron, "i"),
                    Criteria.where("nombre.ap_paterno").regex(patron, "i"),
                    Criteria.where("nombre.ap_materno").regex(patron, "i")));
        }

        Query query = filtros.isEmpty() ? new Query() : new Query(new Criteria().andOperator(filtros));
        query.with(Sort.by("nombre.ap_paterno", "nombre.primer"));

        return mongoTemplate.find(query, Cliente.class).stream()
                .map(this::convertirADTO)
                .toList();
    }

    public ClienteDTO buscarPorId(Long id) {
        log.debug("Buscando cliente {}", id);
        return convertirADTO(obtener(id));
    }

    /** CREATE: equivale a db.clientes.insertOne(...) */
    public ClienteDTO crearCliente(ClienteDTO dto) {
        if (dto.getId() == null) {
            throw new RequestException("El RUN es obligatorio");
        }
        if (clienteRepository.existsById(dto.getId())) {
            throw new ConflictException("Ya existe un cliente con RUN " + dto.getId());
        }
        Cliente guardado = clienteRepository.insert(convertirAModelo(dto));
        log.info("Cliente creado: {}", guardado.getId());
        return convertirADTO(guardado);
    }

    /** UPDATE: reemplaza el documento del cliente; el _id no cambia. */
    public ClienteDTO actualizarCliente(Long id, ClienteDTO dto) {
        obtener(id);
        dto.setId(id);
        Cliente actualizado = clienteRepository.save(convertirAModelo(dto));
        log.info("Cliente actualizado: {}", id);
        return convertirADTO(actualizado);
    }

    /**
     * DELETE: MongoDB no tiene claves foráneas, así que se valida con
     * countDocuments que el cliente no tenga arriendos (operación D2 del informe).
     */
    public void eliminarCliente(Long id) {
        obtener(id);
        long arriendos = mongoTemplate.count(new Query(Criteria.where("numrun_cli").is(id)), "arriendos");
        if (arriendos > 0) {
            throw new ConflictException("No se puede eliminar: el cliente tiene " + arriendos + " arriendos registrados");
        }
        clienteRepository.deleteById(id);
        log.info("Cliente eliminado: {}", id);
    }

    private Cliente obtener(Long id) {
        return clienteRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("No existe el cliente con RUN " + id));
    }

    private ClienteDTO convertirADTO(Cliente c) {
        return ClienteDTO.builder()
                .id(c.getId())
                .dv(c.getDv())
                .nombre(c.getNombre())
                .direccion(c.getDireccion())
                .comuna(c.getComuna())
                .telefonos(c.getTelefonos())
                .renta(c.getRenta())
                .fechaNacimiento(c.getFechaNacimiento())
                .categoria(c.getCategoria())
                .estadoCivil(c.getEstadoCivil())
                .build();
    }

    private Cliente convertirAModelo(ClienteDTO d) {
        return Cliente.builder()
                .id(d.getId())
                .dv(d.getDv())
                .nombre(d.getNombre())
                .direccion(d.getDireccion())
                .comuna(d.getComuna())
                .telefonos(d.getTelefonos())
                .renta(d.getRenta())
                .fechaNacimiento(d.getFechaNacimiento())
                .categoria(d.getCategoria() == null ? null : d.getCategoria().toUpperCase())
                .estadoCivil(d.getEstadoCivil())
                .build();
    }

    private static boolean tieneTexto(String s) {
        return s != null && !s.isBlank();
    }

    private static String exacto(String s) {
        return "^" + Pattern.quote(s.trim()) + "$";
    }
}
