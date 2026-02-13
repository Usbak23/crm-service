const QuoteStatus = require("../models/quoteStatus")

const { createResponse } = require("../helpers/httpResponse");
const config = require("../config");

const errorMessage = {}

const quoteStatusController = {
  findAll: async (req,res) => {
    try {
      
      const quoteStatuses = await QuoteStatus.findAll(req.query)
      createResponse(res, 200, {response: quoteStatuses})
    } catch (error) {
      createResponse(res, 500, { error: error })
    }
  }
}

module.exports = quoteStatusController