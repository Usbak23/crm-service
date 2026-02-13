const Country = require("../models/country")

const { createResponse } = require("../helpers/httpResponse");
const config = require("../config");

const errorMessage = {}

const countryController = {
  findAll: async (req,res) => {
    try {
      const countries = await Country.findAll(req.query)
      createResponse(res, 200, {response: countries})
    } catch (error) {
      createResponse(res, 500, { error: error })
    }
  }
}

module.exports = countryController