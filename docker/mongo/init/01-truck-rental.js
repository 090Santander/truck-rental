// Datos iniciales de la base truck_rental (se ejecuta solo la primera vez que se crea el contenedor).
// Si tienes los JSON completos del EP3, puedes importarlos con mongoimport (ver README).
db = db.getSiblingDB("truck_rental");

const IMG = {
  "Trailer": "/img/camiones/trailer.png",
  "Frigorífico": "/img/camiones/frigorifico.png",
  "Tradicional 6 Toneladas": "/img/camiones/tradicional.png",
  "Camión 3/4": "/img/camiones/tres-cuartos.png",
  "Tolva": "/img/camiones/tolva.png"
};
const responsable = { numrun: NumberLong(11745244), nombre: "KARINA VENEGAS SOTO" };
const camion = (id, marca, codigo, tipo, valor, color, anio, motor) => ({
  _id: id, marca, tipo: { codigo, nombre: tipo }, valor_arriendo_dia: valor,
  valor_garantia_dia: valor * 2, color, anio: NumberInt(anio), motor,
  empleado_responsable: responsable, historial_anual: [], imagen: IMG[tipo]
});

const camiones = [
  camion("AA1001", "Toyota", "D", "Trailer", 23000, "Rojo", 2016, "2.6"),
  camion("AXDD23", "Ford", "F", "Frigorífico", 60000, "Blanco", 2020, "3.0"),
  camion("FFDD23", "Mercedes Benz", "F", "Frigorífico", 60000, "Gris", 2021, "3.0"),
  camion("BC1002", "Toyota", "F", "Frigorífico", 24000, "Blanco", 2018, "2.8"),
  camion("TY1003", "Lada", "A", "Tradicional 6 Toneladas", 21000, "Azul", 2015, "2.4"),
  camion("AHEW11", "Kia", "D", "Trailer", 35000, "Negro", 2019, "2.9"),
  camion("VR1003", "Mercedes Benz", "A", "Tradicional 6 Toneladas", 27000, "Blanco", 2017, "2.6"),
  camion("BT1002", "Nissan", "B", "Camión 3/4", 19000, "Plata", 2019, "2.5"),
  camion("KJ2201", "Volvo", "E", "Tolva", 52000, "Amarillo", 2022, "3.2"),
  camion("NM3307", "Hyundai", "B", "Camión 3/4", 21000, "Blanco", 2021, "2.5")
];
db.camiones.insertMany(camiones);

const cliente = (run, dv, primer, segundo, apP, apM, comuna, categoria, ec, renta, nac) => ({
  _id: NumberLong(run), dv, nombre: { primer, segundo, ap_paterno: apP, ap_materno: apM },
  comuna, categoria, estado_civil: ec, renta: NumberLong(renta),
  fecha_nacimiento: new Date(nac), telefonos: { celular: NumberLong(900000000 + (run % 99999999)) }
});

const clientes = [
  cliente(10639521, "0", "MIGUEL", "ANGEL", "UVAL", "RIQUELME", "La Reina", "PLATINUM", "VIUDO", 300000, "1971-12-20"),
  cliente(12459100, "4", "SERGIO", null, "POBLETE", "ROJAS", "Las Condes", "PLATINUM", "CASADO", 850000, "1980-04-02"),
  cliente(14234526, "K", "ERIC", null, "MARTINEZ", "SOTO", "La Reina", "GOLD", "SOLTERO", 620000, "1988-07-15"),
  cliente(9798844, "1", "JUAN", "PABLO", "MALTRAIN", "DIAZ", "Las Condes", "PLATINUM", "CASADO", 1100000, "1965-01-30"),
  cliente(15112903, "6", "PAULA", "ANDREA", "CASTRO", "LEIVA", "Providencia", "GOLD", "CASADA", 780000, "1984-11-03"),
  cliente(13877410, "3", "RODRIGO", null, "SEPULVEDA", "ARAYA", "Maipú", "PLATA", "CASADO", 560000, "1979-06-18"),
  cliente(17654221, "9", "DANIELA", "IGNACIA", "MORALES", "PIZARRO", "Ñuñoa", "PLATA", "SOLTERA", 610000, "1992-02-27"),
  cliente(11908732, "5", "FRANCISCO", null, "VERGARA", "TORO", "San Miguel", "BRONCE", "DIVORCIADO", 480000, "1975-08-09"),
  cliente(16788210, "2", "CAMILA", null, "FUENTES", "DIAZ", "Maipú", "BRONCE", "SOLTERA", 450000, "1995-09-09"),
  cliente(18220331, "7", "VALENTINA", "PAZ", "ROJAS", "MUÑOZ", "Ñuñoa", "PLATA", "SOLTERA", 520000, "1998-03-21"),
  cliente(19003114, "8", "TOMAS", null, "HERRERA", "GALLARDO", "Puente Alto", "BRONCE", "SOLTERO", 400000, "2000-05-14"),
  cliente(12765098, "1", "CAROLINA", null, "NAVARRO", "SOTO", "Vitacura", "GOLD", "CASADA", 930000, "1982-10-22")
];
db.clientes.insertMany(clientes);

// Arriendos de los últimos 12 meses (fechas relativas a hoy) para que los dashboards tengan datos.
// Los 4 últimos clientes no tienen arriendos: sirven para probar el DELETE.
// Referencian cliente (numrun_cli) y camión (nro_patente), con datos copiados.
let seed = 7;
const rnd = (n) => { seed = (seed * 9301 + 49297) % 233280; return Math.floor(seed / 233280 * n); };
const nombre = (c) => `${c.nombre.primer} ${c.nombre.ap_paterno} ${c.nombre.ap_materno}`;
const conArriendos = clientes.slice(0, 8);
const pesos = [6, 3, 3, 2, 2, 1, 1, 1];          // Miguel arrienda más que el resto
const pool = conArriendos.flatMap((c, i) => Array(pesos[i]).fill(c));
const hoy = new Date();
const arriendos = [];
for (let n = 1; n <= 72; n++) {
  const c = pool[rnd(pool.length)];
  const k = camiones[n % 7 === 0 ? 4 : rnd(camiones.length)];   // TY1003 queda como el más arrendado
  const diasAtras = Math.floor((72 - n) * 5.1) + rnd(4);
  const inicio = new Date(hoy.getTime() - diasAtras * 86400000);
  const dias = 1 + rnd(7);
  const a = {
    _id: NumberInt(n), numrun_cli: c._id, cliente_nombre: nombre(c),
    nro_patente: k._id, valor_arriendo_dia: k.valor_arriendo_dia,
    fecha_inicio: inicio, dias_solicitados: NumberInt(dias)
  };
  if (diasAtras > dias + 16) a.fecha_devolucion = new Date(inicio.getTime() + (dias + rnd(3)) * 86400000);
  arriendos.push(a);
}
db.arriendos.insertMany(arriendos);

print("truck_rental inicializada: " + db.camiones.countDocuments() + " camiones, " +
      db.clientes.countDocuments() + " clientes, " + db.arriendos.countDocuments() + " arriendos");
