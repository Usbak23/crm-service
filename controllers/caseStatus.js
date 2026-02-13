const CaseStatus = require("../models/caseStatus")

const { createResponse } = require("../helpers/httpResponse");
const config = require("../config");

const errorMessage = require("../errorMessage")

const caseStatusController = {
    list: async (req, res) => {
        try {
            let caseStatus = await CaseStatus.findAll(req.query)
      
            if (!caseStatus) {
              createResponse(res, 404, {message: errorMessage.caseStatusNotFound})
              return
            }
            createResponse(res, 200, {response: caseStatus})
          } catch (error) {
            createResponse(res, 500, { error: error });
          }
      
    }
}

module.exports = caseStatusController
