package cl.duoc.camiones.repository;

import cl.duoc.camiones.model.Camion;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CamionRepository extends MongoRepository<Camion, String> {
}
