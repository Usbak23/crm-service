const City = require("../models/city")

const { createResponse } = require("../helpers/httpResponse");
const config = require("../config");
const ObjectId = require("mongoose").Types.ObjectId

const errorMessage = require("../errorMessage")

const cityController = {
  findAll: async (req,res) => {
    try {
      if (req.query.province && !ObjectId.isValid(req.query.province)) {
        createResponse(res, 400, { message: errorMessage.idProvinceNotValid })
        return
      }

      const cities = await City.findAll(req.query)
      createResponse(res, 200, {response: cities})
    } catch (error) {
      createResponse(res, 500, { error: error })
    }
  }
}

module.exports = cityController