package cl.duoc.reportes.config;

/** Roles del sistema Truck Rental. */
public enum Rol {
    ADMIN,      // administra todo, incluida la eliminación de clientes
    EMPLEADO,   // registra y actualiza clientes; consulta la flota
    CLIENTE     // solo consulta el catálogo de camiones
}
