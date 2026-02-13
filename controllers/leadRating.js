const LeadRating = require("../models/leadRating")

const { createResponse } = require("../helpers/httpResponse");
const config = require("../config");

const errorMessage = {}

const leadRatingController = {
  findAll: async (req,res) => {
    try {
      const leadRatings = await LeadRating.findAll(req.query)
      createResponse(res, 200, {response: leadRatings})
    } catch (error) {
      createResponse(res, 500, { error: error })
    }
  }
}

module.exports = leadRatingController