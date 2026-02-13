const Industry = require("../models/industry")

const { createResponse } = require("../helpers/httpResponse");
const config = require("../config");

const errorMessage = {
}

const industryController = {
    list: async (req, res) => {
        try {
            let query = {}        
      
            let approval = await Industry.findAll(query)
      
            if (!approval) {
              createResponse(res, 404, {message: errorMessage.approvalNotFound})
              return
            }
            createResponse(res, 200, {response: approval})
          } catch (error) {
            createResponse(res, 500, { error: error });
          }
      
    },

    findAll: async (req,res) => {
      try {
        const industries = await Industry.findAll(req.query)
        createResponse(res, 200, {response: industries})
      } catch (error) {
        createResponse(res, 500, { error: error })
      }
    }
}

module.exports = industryController
