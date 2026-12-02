/**
 * Verificación del contenido académico que REALMENTE ve la API.
 *
 * El diagnóstico de MongoDB for VS Code se ejecuta contra la conexión activa
 * de la extensión, que no siempre es la misma a la que apunta el backend. Este
 * script usa la configuración del archivo .env del backend, así que lo que
 * imprime es exactamente lo que la interfaz recibirá.
 *
 * Uso, desde la carpeta backend:
 *     node src/scripts/verificarContenido.js
 */

require('dotenv').config();
const mongoose = require('mongoose');

const URI = process.env.MONGODB_URI;
const BASE = process.env.MONGODB_DATABASE || 'ChatBot';

async function main() {
  console.log('==========================================================');
  console.log('Conexión que usa el backend');
  console.log('==========================================================');
  console.log('  MONGODB_URI:      ' + URI);
  console.log('  MONGODB_DATABASE: ' + BASE);
  console.log('');
  console.log('Compara estos valores con la conexión activa de MongoDB for');
  console.log('VS Code. Si no coinciden, estás revisando una base distinta de');
  console.log('la que lee la API, y ese es el problema.');
  console.log('');

  await mongoose.connect(URI, { dbName: BASE, serverSelectionTimeoutMS: 8000 });

  const asignaturas = mongoose.connection.collection('asignaturas');
  const total = await asignaturas.countDocuments({});

  console.log('==========================================================');
  console.log('Asignaturas visibles para la API: ' + total);
  console.log('==========================================================');
  console.log('');

  const documentos = await asignaturas.find({}).toArray();

  for (const a of documentos) {
    const temas = a.temas || [];
    let subtemas = 0;
    let sinTexto = 0;

    for (const t of temas) {
      for (const s of t.subtemas || []) {
        subtemas++;
        if (!s.texto || String(s.texto).trim() === '') sinTexto++;
      }
    }

    console.log('----------------------------------------------------------');
    console.log('_id:    ' + a._id);
    console.log('nombre: "' + a.nombre + '"');
    console.log('temas:  ' + temas.length + '   subtemas: ' + subtemas +
      (sinTexto ? '   (' + sinTexto + ' SIN TEXTO)' : ''));
    console.log('actualizada: ' + (a.updated_at || 'sin fecha'));

    for (const t of temas) {
      console.log('   ' + t.numero + '. ' + t.titulo +
        '  [' + (t.subtemas || []).length + ' subtemas]');
    }
    console.log('');
  }

  console.log('==========================================================');
  console.log('QUÉ HACER CON ESTO');
  console.log('==========================================================');
  console.log('');
  console.log('A) Si aquí aparecen los 6 temas correctos y la interfaz sigue');
  console.log('   mostrando otros, el problema es la caché del frontend.');
  console.log('   En la carpeta frontend ejecuta, SIN espacio tras los dos');
  console.log('   puntos:   php artisan cache:clear');
  console.log('   O abre el chat agregando  ?recargar=1  a la dirección.');
  console.log('');
  console.log('B) Si aquí aparecen los temas VIEJOS, el insert se aplicó a');
  console.log('   otra base. Ejecuta InsertPOO.mongodb.js conectado a la');
  console.log('   misma URI que se muestra arriba.');
  console.log('');
  console.log('C) Si no aparece ninguna asignatura, la base está vacía o el');
  console.log('   nombre de la base no coincide.');

  await mongoose.connection.close();
}

main().catch((e) => {
  console.error('');
  console.error('No fue posible conectar: ' + e.message);
  console.error('Revisa que MongoDB esté encendido y que MONGODB_URI sea correcta.');
  process.exit(1);
});
