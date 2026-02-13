const Province = require("../models/province")

const { createResponse } = require("../helpers/httpResponse");
const config = require("../config");
const ObjectId = require("mongoose").Types.ObjectId

const errorMessage = require("../errorMessage")

const provinceController = {
  findAll: async (req,res) => {
    try {
      if (req.query.country && !ObjectId.isValid(req.query.country)) {
        createResponse(res, 400, { message: errorMessage.idCountryNotValid })
        return
      }

      const provinces = await Province.findAll(req.query)
      createResponse(res, 200, {response: provinces})
    } catch (error) {
      createResponse(res, 500, { error: error })
    }
  }
}

module.exports = provinceController