/**
 * Script de prueba: consulta la API institucional del ITSL para un número
 * de control y muestra el resultado interpretado de forma segura.
 * NUNCA imprime el token ni la URL con el token incluido.
 *
 * Uso:
 *   node src/scripts/testItslAlumno.js 222310264
 */

require('dotenv').config();
const itslAlumnoService = require('../services/itslAlumnoService');

async function run() {
  const numeroControl = process.argv[2];

  if (!numeroControl) {
    console.error('Uso: node src/scripts/testItslAlumno.js <numero_control>');
    process.exit(1);
  }

  console.log(`Consultando API institucional para el número de control: ${numeroControl}...`);
  console.log('(el token nunca se muestra en esta salida)\n');

  try {
    const alumno = await itslAlumnoService.consultarAlumno(numeroControl);

    if (!alumno.encontrado) {
      console.log('Alumno encontrado: NO');
      process.exit(0);
    }

    console.log(`Alumno encontrado: SI`);
    console.log(`Número de control: ${alumno.numeroControl}`);
    console.log(`Nombre: ${alumno.nombreAlumno}`);
    console.log(`Carrera: ${alumno.carrera}`);
    console.log(`Vigente: ${alumno.vigente ? 'SI' : 'NO'}`);
    console.log(`Sistema escolar: ${alumno.sistemaEscolar}`);
    process.exit(0);
  } catch (error) {
    console.error('Error al consultar la API institucional:', error.message);
    if (error.code) console.error('Código:', error.code);
    process.exit(1);
  }
}

run();
