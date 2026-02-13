const LeadSource = require("../models/leadSource")

const { createResponse } = require("../helpers/httpResponse");
const config = require("../config");

const errorMessage = {}

const leadSourceController = {
  findAll: async (req,res) => {
    try {
      const leadSources = await LeadSource.findAll(req.query)
      createResponse(res, 200, {response: leadSources})
    } catch (error) {
      createResponse(res, 500, { error: error })
    }
  }
}

module.exports = leadSourceController