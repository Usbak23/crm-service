const { createResponse } = require('../helpers/httpResponse')

const messageLanguageMiddleware = {
  setLanguage: async (req, res, next) => {
    try {
      const availableLanguage = {
        'en-US': 'en',
        'id-ID': 'id'
      }

      res.locals.language = availableLanguage[req.headers["language"]] || 'en'
      return next();
    } catch (err) {
      createResponse(res, 500, { error: err });
    }
  },
};

module.exports = messageLanguageMiddleware;
