// Datos iniciales de la base truck_rental (se ejecuta solo la primera vez que se crea el contenedor).
// Si tienes los JSON completos del EP3, puedes importarlos con mongoimport (ver README).
db = db.getSiblingDB("truck_rental");

const responsable = { numrun: NumberLong(11745244), nombre: "KARINA VENEGAS SOTO" };
const camion = (id, marca, codigo, tipo, valor, color, anio, motor) => ({
  _id: id, marca, tipo: { codigo, nombre: tipo }, valor_arriendo_dia: valor,
  valor_garantia_dia: valor * 2, color, anio: NumberInt(anio), motor,
  empleado_responsable: responsable, historial_anual: []
});

db.camiones.insertMany([
  camion("AA1001", "Toyota", "D", "Trailer", 23000, "Rojo", 2016, "2.6"),
  camion("AXDD23", "Ford", "F", "Frigorífico", 60000, "Blanco", 2020, "3.0"),
  camion("FFDD23", "Mercedes Benz", "F", "Frigorífico", 60000, "Gris", 2021, "3.0"),
  camion("BC1002", "Toyota", "F", "Frigorífico", 24000, "Blanco", 2018, "2.8"),
  camion("TY1003", "Lada", "A", "Tradicional 6 Toneladas", 21000, "Azul", 2015, "2.4"),
  camion("AHEW11", "Kia", "D", "Trailer", 35000, "Negro", 2019, "2.9"),
  camion("VR1003", "Mercedes Benz", "A", "Tradicional 6 Toneladas", 27000, "Blanco", 2017, "2.6"),
  camion("BT1002", "Nissan", "B", "Camión 3/4", 19000, "Plata", 2019, "2.5")
]);

const cliente = (run, dv, primer, segundo, apP, apM, comuna, categoria, ec, renta, nac) => ({
  _id: NumberLong(run), dv, nombre: { primer, segundo, ap_paterno: apP, ap_materno: apM },
  comuna, categoria, estado_civil: ec, renta: NumberLong(renta),
  fecha_nacimiento: new Date(nac), telefonos: { celular: NumberLong(900000000 + (run % 99999999)) }
});

db.clientes.insertMany([
  cliente(10639521, "0", "MIGUEL", "ANGEL", "UVAL", "RIQUELME", "La Reina", "PLATINUM", "VIUDO", 300000, "1971-12-20"),
  cliente(12459100, "4", "SERGIO", null, "POBLETE", "ROJAS", "Las Condes", "PLATINUM", "CASADO", 850000, "1980-04-02"),
  cliente(14234526, "K", "ERIC", null, "MARTINEZ", "SOTO", "La Reina", "GOLD", "SOLTERO", 620000, "1988-07-15"),
  cliente(9798844, "1", "JUAN", "PABLO", "MALTRAIN", "DIAZ", "Las Condes", "PLATINUM", "CASADO", 1100000, "1965-01-30"),
  cliente(16788210, "2", "CAMILA", null, "FUENTES", "DIAZ", "Maipú", "BRONCE", "SOLTERO", 450000, "1995-09-09"),
  cliente(18220331, "7", "VALENTINA", "PAZ", "ROJAS", "MUÑOZ", "Ñuñoa", "PLATA", "SOLTERO", 520000, "1998-03-21")
]);

// Arriendos: referencian cliente (numrun_cli) y camión (nro_patente), con datos copiados.
let n = 1;
const arriendo = (run, nombre, patente, valor, inicio, dias) => ({
  _id: NumberInt(n++), numrun_cli: NumberLong(run), cliente_nombre: nombre,
  nro_patente: patente, valor_arriendo_dia: valor,
  fecha_inicio: new Date(inicio), dias_solicitados: NumberInt(dias)
});

db.arriendos.insertMany([
  arriendo(10639521, "MIGUEL UVAL RIQUELME", "AA1001", 23000, "2024-03-03", 1),
  arriendo(10639521, "MIGUEL UVAL RIQUELME", "BT1002", 19000, "2025-06-10", 3),
  arriendo(10639521, "MIGUEL UVAL RIQUELME", "AA1001", 23000, "2026-01-15", 2),
  arriendo(12459100, "SERGIO POBLETE ROJAS", "TY1003", 21000, "2025-11-02", 4),
  arriendo(9798844, "JUAN MALTRAIN DIAZ", "AHEW11", 35000, "2026-02-20", 5)
]);

print("truck_rental inicializada: " + db.camiones.countDocuments() + " camiones, " +
      db.clientes.countDocuments() + " clientes, " + db.arriendos.countDocuments() + " arriendos");
