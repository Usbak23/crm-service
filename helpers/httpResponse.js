const config = require("../config");

let serverLocaleId = "en";

const Sentry = require("@sentry/node");

const defaultErrorMessage = {
  200: {
    id: "Sukses",
    en: "Success"
  },
  500: {
    id: "Terjadi kesalahan pada sistem",
    en: "Internal server error"
  },
  400: {
    id: "Request salah",
    en: "Bad request"
  },
  403: {
    id: "Tidak diizinkan",
    en: "Unauthorized"
  },
  404: {
    id: "Tidak ditemukan",
    en: "Not found"
  },
  default: {
    id: "Terjadi kesalahan pada sistem",
    en: "Internal server error"
  },
};

const Helper = {
  // params = {code: customErrorCode, response: response, message: message, redirect: redirectUrl}
  createResponse: (res, respCode, params = {}) => {
    serverLocaleId = res.locals.language || serverLocaleId
    if (respCode === 200) {
      let message;
      if (params.message) {
        message = params.message[serverLocaleId]
          ? params.message[serverLocaleId]
          : defaultErrorMessage["200"][serverLocaleId];
      }
      return res.status(200).json({
        status: "ok",
        code: params.code || "200",
        response: params.response,
        message: message,
      });
    }
    let severity = params.severity
      ? params.severity
      : respCode === 500
      ? "WTF"
      : "error";
    let statusCode = respCode ? respCode : 500;
    let errCode = params.code ? params.code : statusCode + "";
    let message;
    let errorMessage;
    if (params.message) {
      message = params.message[serverLocaleId]
        ? params.message[serverLocaleId]
        : defaultErrorMessage[statusCode]
        ? defaultErrorMessage[statusCode][serverLocaleId]
        : defaultErrorMessage["default"][serverLocaleId];
    } else {
      message = defaultErrorMessage[statusCode]
        ? defaultErrorMessage[statusCode][serverLocaleId]
        : defaultErrorMessage["default"][serverLocaleId];
    }
    if (config.env !== 'prod') {
      if (params.error && config.debugMode === "true") {
        console.log(params.error);
        errorMessage = params.error.message;
        message = message + ` (${errorMessage})`;
      }
    }
    if (params.error) {
      Sentry.captureException(params.error);
      console.error(params.error.stack);
    }

    return res.status(statusCode).json({
      status: "error",
      severity: severity,
      code: params.code ? params.code : errCode,
      redirect: params.redirect,
      message: message,
      errorMessage: errorMessage,
      response: params.response,
    });
  },

  // opts: {file, filename }
  createResponseForCsv: (res, opts = {}) => {
    try {
      res.set({
        "Content-Length": opts.file.length,
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename=${opts.filename}`,
        "Access-Control-Expose-Headers": "X-Filename",
        "X-Filename": `${opts.filename}`
      });

      return res.send(opts.file)
    } catch (error) {
      return error
    }
  }
};

module.exports = Helper;