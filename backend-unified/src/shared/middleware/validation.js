const { ZodError } = require('zod');

const validate = (schema) => {
  return (req, res, next) => {
    try {
      const data = {
        body: req.body,
        query: req.query,
        params: req.params,
      };
      const validated = schema.parse(data);
      req.validated = validated;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const issues = error.issues || error.errors || [];
        const formatted = issues.map((e) => ({
          field: (e.path || []).join('.'),
          message: e.message,
        }));
        return res.status(400).json({ error: 'Validation failed', details: formatted });
      }
      next(error);
    }
  };
};

const validateBody = (schema) => validate(schema.shape?.body ? schema : { body: schema });
const validateQuery = (schema) => validate(schema.shape?.query ? schema : { query: schema });
const validateParams = (schema) => validate(schema.shape?.params ? schema : { params: schema });

module.exports = {
  validate,
  validateBody,
  validateQuery,
  validateParams,
};