const AppError = require('../utils/AppError');
const asignaturaRepository = require('../repositories/asignaturaRepository');

async function listarAsignaturas() {
  return asignaturaRepository.listarTodas();
}

async function listarTemas(asignaturaId) {
  const temas = await asignaturaRepository.listarTemas(asignaturaId);
  if (temas === null) {
    throw new AppError('La asignatura indicada no existe', 404, 'ASIGNATURA_NO_ENCONTRADA');
  }
  return temas;
}

async function obtenerTema(asignaturaId, temaNumero) {
  const tema = await asignaturaRepository.buscarTema(asignaturaId, temaNumero);
  if (!tema) {
    throw new AppError('El tema indicado no existe en esta asignatura', 404, 'TEMA_NO_ENCONTRADO');
  }
  // No se incluyen los subtemas completos aquí para mantener la respuesta ligera.
  return { numero: tema.numero, titulo: tema.titulo, texto: tema.texto };
}

async function listarSubtemas(asignaturaId, temaNumero) {
  const subtemas = await asignaturaRepository.listarSubtemas(asignaturaId, temaNumero);
  if (subtemas === null) {
    throw new AppError('El tema indicado no existe en esta asignatura', 404, 'TEMA_NO_ENCONTRADO');
  }
  return subtemas;
}

async function obtenerSubtema(asignaturaId, temaNumero, subtemaNumero) {
  const subtema = await asignaturaRepository.buscarSubtema(asignaturaId, temaNumero, subtemaNumero);
  if (!subtema) {
    throw new AppError('El subtema indicado no existe', 404, 'SUBTEMA_NO_ENCONTRADO');
  }
  return subtema;
}

module.exports = {
  listarAsignaturas,
  listarTemas,
  obtenerTema,
  listarSubtemas,
  obtenerSubtema,
};
