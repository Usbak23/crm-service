const LeadStatus = require("../models/leadStatus")

const { createResponse } = require("../helpers/httpResponse");
const config = require("../config");

const errorMessage = {}

const leadStatusController = {
  findAll: async (req,res) => {
    try {
      const leadStatuses = await LeadStatus.findAll(req.query)
      createResponse(res, 200, {response: leadStatuses})
    } catch (error) {
      createResponse(res, 500, { error: error })
    }
  }
}

module.exports = leadStatusController