const CaseType = require("../models/caseType")

const { createResponse } = require("../helpers/httpResponse");
const config = require("../config");

const errorMessage = require("../errorMessage")

const caseTypeController = {
    list: async (req, res) => {
        try {
            let caseTypes = await CaseType.findAll(req.query)
      
            if (!caseTypes) {
              createResponse(res, 404, {message: errorMessage.caseTypeNotFound})
              return
            }
            createResponse(res, 200, {response: caseTypes})
          } catch (error) {
            createResponse(res, 500, { error: error });
          }
      
    }
}

module.exports = caseTypeController
