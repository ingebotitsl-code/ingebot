const mongoose = require('mongoose');
const AppError = require('../utils/AppError');

/**
 * Middleware factory: valida que req.params[paramName] sea un ObjectId de
 * MongoDB válido antes de llegar al controlador. Evita errores 500 feos por
 * pasar un id malformado directamente a Mongoose.
 */
function validateObjectId(paramName) {
  return (req, res, next) => {
    const value = req.params[paramName];
    if (!mongoose.isValidObjectId(value)) {
      return next(new AppError(`El parámetro "${paramName}" no es un identificador válido`, 400, 'ID_INVALIDO'));
    }
    return next();
  };
}

module.exports = validateObjectId;
