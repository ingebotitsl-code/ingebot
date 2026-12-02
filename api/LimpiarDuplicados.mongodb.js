// =========================================================================
// IngeBot — limpieza de asignaturas duplicadas
//
// Hay más de un documento para la misma asignatura y la interfaz está leyendo
// el que tiene menos contenido. Este script identifica los duplicados y deja
// solo el más completo.
//
// CÓMO USARLO
//   1. Ejecútalo tal cual. Con CONFIRMAR en false NO borra nada: solo muestra
//      qué haría.
//   2. Revisa el reporte.
//   3. Cambia CONFIRMAR a true y vuelve a ejecutarlo para aplicar los cambios.
// =========================================================================

use("ChatBot");

const CONFIRMAR = false;   // cámbialo a true para borrar de verdad

// Normaliza el nombre para detectar duplicados aunque difieran en acentos,
// mayúsculas o espacios.
function clave(nombre) {
  return String(nombre || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function contenido(a) {
  const temas = a.temas || [];
  let subtemas = 0;
  let conTexto = 0;

  temas.forEach(function (t) {
    (t.subtemas || []).forEach(function (s) {
      subtemas++;
      if (s.texto && String(s.texto).trim() !== "") conTexto++;
    });
  });

  return { temas: temas.length, subtemas: subtemas, conTexto: conTexto };
}

const grupos = {};

db.asignaturas.find({}).forEach(function (a) {
  const k = clave(a.nombre);
  if (!grupos[k]) grupos[k] = [];
  grupos[k].push(a);
});

let hayDuplicados = false;
const porBorrar = [];

Object.keys(grupos).forEach(function (k) {
  const lista = grupos[k];
  if (lista.length < 2) return;

  hayDuplicados = true;
  print("==========================================================");
  print("DUPLICADO: " + lista.length + " documentos para \"" + lista[0].nombre + "\"");
  print("==========================================================");

  // Se conserva el que tenga más subtemas con texto; en empate, más temas.
  let mejor = lista[0];
  lista.forEach(function (a) {
    const ca = contenido(a);
    const cm = contenido(mejor);
    if (ca.conTexto > cm.conTexto || (ca.conTexto === cm.conTexto && ca.temas > cm.temas)) {
      mejor = a;
    }
  });

  lista.forEach(function (a) {
    const c = contenido(a);
    const marca = a._id.equals(mejor._id) ? "  <-- SE CONSERVA" : "  <-- se elimina";
    print("  " + a._id + "  \"" + a.nombre + "\"");
    print("      " + c.temas + " temas, " + c.subtemas + " subtemas, "
          + c.conTexto + " con texto" + marca);

    if (!a._id.equals(mejor._id)) porBorrar.push(a._id);
  });
  print("");
});

if (!hayDuplicados) {
  print("No se encontraron asignaturas duplicadas.");
  print("Si la interfaz sigue mostrando contenido viejo, es la caché del");
  print("frontend: ejecuta  php artisan cache:clear  en la carpeta frontend,");
  print("o abre el chat agregando ?recargar=1 al final de la dirección.");
} else {
  print("==========================================================");
  print("ANTES DE BORRAR, TEN EN CUENTA");
  print("==========================================================");
  print("");
  print("Las conversaciones guardadas apuntan a la asignatura por su _id.");
  print("Las que pertenezcan al documento eliminado dejarán de asociarse a");
  print("esa materia. Si son conversaciones de prueba no importa; si hay");
  print("historial que quieras conservar, primero reasígnalo con:");
  print("   db.chat_history.updateMany(");
  print("     { asignatura_id: ObjectId(\"ID_VIEJO\") },");
  print("     { $set: { asignatura_id: ObjectId(\"ID_QUE_SE_CONSERVA\") } }");
  print("   )");
  print("");

  if (CONFIRMAR) {
    const r = db.asignaturas.deleteMany({ _id: { $in: porBorrar } });
    print("Eliminados: " + r.deletedCount + " documentos.");
    print("");
    print("Ahora limpia la caché del frontend:  php artisan cache:clear");
  } else {
    print("MODO DE PRUEBA: no se borró nada.");
    print("Cambia CONFIRMAR a true al inicio del archivo y vuelve a ejecutar.");
  }
}

print("");
print("--- Estado final de las asignaturas ---");
db.asignaturas.find({}, { nombre: 1, temas: 1 }).forEach(function (a) {
  print("  " + a._id + "  " + a.nombre + "  (" + (a.temas || []).length + " temas)");
});
