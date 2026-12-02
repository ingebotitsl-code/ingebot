const mongoose = require('mongoose');
const Asignatura = require('../models/mongo/Asignatura');

/**
 * Repositorio de asignaturas (MongoDB) — usado por Bardok y por Levia
 * (Levia solo necesita confirmar que la asignatura existe).
 */

/**
 * Lista todas las asignaturas (solo id + nombre, sin cargar todo el árbol
 * de temas/subtemas, que puede ser pesado).
 */
async function listarTodas() {
  return Asignatura.find({}, { nombre: 1 }).lean();
}

/**
 * Busca una asignatura completa por su _id.
 */
async function buscarPorId(asignaturaId) {
  if (!mongoose.isValidObjectId(asignaturaId)) return null;
  return Asignatura.findById(asignaturaId).lean();
}

/**
 * Devuelve solo la lista de temas (numero + titulo) de una asignatura,
 * sin el texto completo ni subtemas (para un listado ligero).
 */
async function listarTemas(asignaturaId) {
  const asignatura = await buscarPorId(asignaturaId);
  if (!asignatura) return null;
  return (asignatura.temas || []).map((t) => ({ numero: t.numero, titulo: t.titulo }));
}

/**
 * Devuelve un tema específico (con su texto), por número de tema.
 */
async function buscarTema(asignaturaId, temaNumero) {
  const asignatura = await buscarPorId(asignaturaId);
  if (!asignatura) return null;
  return (asignatura.temas || []).find((t) => t.numero === temaNumero) || null;
}

/**
 * Devuelve solo la lista de subtemas (numero + titulo) de un tema.
 */
async function listarSubtemas(asignaturaId, temaNumero) {
  const tema = await buscarTema(asignaturaId, temaNumero);
  if (!tema) return null;
  return (tema.subtemas || []).map((s) => ({ numero: s.numero, titulo: s.titulo }));
}

/**
 * Devuelve un subtema específico completo (texto + ejemplos).
 */
async function buscarSubtema(asignaturaId, temaNumero, subtemaNumero) {
  const tema = await buscarTema(asignaturaId, temaNumero);
  if (!tema) return null;
  return (tema.subtemas || []).find((s) => s.numero === subtemaNumero) || null;
}

module.exports = {
  listarTodas,
  buscarPorId,
  listarTemas,
  buscarTema,
  listarSubtemas,
  buscarSubtema,
};
