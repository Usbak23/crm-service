const CasePriority = require("../models/casePriority")

const { createResponse } = require("../helpers/httpResponse");
const config = require("../config");

const errorMessage = require("../errorMessage")

const casePriorityController = {
    list: async (req, res) => {
        try {
            let casePriorities = await CasePriority.findAll(req.query)
      
            if (!casePriorities) {
              createResponse(res, 404, {message: errorMessage.casePriorityNotFound})
              return
            }
            createResponse(res, 200, {response: casePriorities})
          } catch (error) {
            createResponse(res, 500, { error: error });
          }
      
    }
}

module.exports = casePriorityController
