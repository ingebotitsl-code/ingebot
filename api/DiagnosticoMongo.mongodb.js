// =========================================================================
// IngeBot — diagnóstico de la base de conocimiento
//
// Ejecuta este archivo ANTES de volver a insertar. No modifica nada: solo
// muestra qué hay en la base, para saber por qué la interfaz muestra unos
// temas y no otros.
//
// Ábrelo en MongoDB for VS Code o en mongosh y ejecútalo completo.
// =========================================================================

use("ChatBot");

print("==========================================================");
print("Base de datos en uso: " + db.getName());
print("==========================================================");
print("");

const total = db.asignaturas.countDocuments({});
print("Asignaturas registradas: " + total);
print("");

if (total === 0) {
  print("No hay ninguna asignatura. Ejecuta primero InsertPOO.mongodb.js.");
} else {
  db.asignaturas.find({}).forEach(function (a) {
    const temas = a.temas || [];
    let subtemas = 0;
    let sinTexto = 0;

    temas.forEach(function (t) {
      const lista = t.subtemas || [];
      subtemas += lista.length;
      lista.forEach(function (s) {
        if (!s.texto || String(s.texto).trim() === "") sinTexto++;
      });
    });

    print("----------------------------------------------------------");
    print("_id:     " + a._id);
    print("nombre:  \"" + a.nombre + "\"");
    print("temas:   " + temas.length + "   subtemas: " + subtemas
          + (sinTexto ? "   (" + sinTexto + " SIN TEXTO)" : ""));
    print("actualizada: " + (a.updated_at || "sin fecha"));
    print("");

    temas.forEach(function (t) {
      print("   " + t.numero + ". " + t.titulo
            + "  [" + (t.subtemas || []).length + " subtemas]");
    });
    print("");
  });

  print("==========================================================");
  print("CÓMO LEER ESTO");
  print("==========================================================");
  print("");
  print("1. Si aparece MÁS DE UNA asignatura de Programación Orientada a");
  print("   Objetos, la interfaz puede estar leyendo la equivocada.");
  print("   Borra la que no quieras con:");
  print("      db.asignaturas.deleteOne({ _id: ObjectId(\"PEGA_AQUI_EL_ID\") })");
  print("");
  print("2. Si la asignatura tiene 2 temas en lugar de 6, el insert no se");
  print("   aplicó a ESTE documento. Revisa que el nombre coincida y vuelve");
  print("   a ejecutar InsertPOO.mongodb.js.");
  print("");
  print("3. Si tiene 6 temas y 29 subtemas pero la interfaz sigue mostrando");
  print("   los viejos, el problema es la caché del frontend. En la carpeta");
  print("   frontend ejecuta:  php artisan cache:clear");
  print("   O abre el chat agregando ?recargar=1 al final de la dirección.");
  print("");
  print("4. Si dice SIN TEXTO, esos subtemas no tienen contenido y BARDOK");
  print("   cederá el turno a LEVIA al preguntarlos.");
}
