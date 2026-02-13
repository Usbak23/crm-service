const CaseReason = require("../models/caseReason")

const { createResponse } = require("../helpers/httpResponse");
const config = require("../config");

const errorMessage = require("../errorMessage")

const caseReasonController = {
    list: async (req, res) => {
        try {
            let caseReasons = await CaseReason.findAll(req.query)
      
            if (!caseReasons) {
              createResponse(res, 404, {message: errorMessage.caseReasonNotFound})
              return
            }
            createResponse(res, 200, {response: caseReasons})
          } catch (error) {
            createResponse(res, 500, { error: error });
          }
      
    }
}

module.exports = caseReasonController
