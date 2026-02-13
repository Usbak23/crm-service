const CaseOrigin = require("../models/caseOrigin")

const { createResponse } = require("../helpers/httpResponse");
const config = require("../config");

const errorMessage = require("../errorMessage")

const caseOriginController = {
    list: async (req, res) => {
        try {
            let caseOrigins = await CaseOrigin.findAll(req.query)
      
            if (!caseOrigins) {
              createResponse(res, 404, {message: errorMessage.caseOriginNotFound})
              return
            }
            createResponse(res, 200, {response: caseOrigins})
          } catch (error) {
            createResponse(res, 500, { error: error });
          }
      
    }
}

module.exports = caseOriginController
