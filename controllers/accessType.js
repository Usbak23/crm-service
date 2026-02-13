const AccessType = require("../models/accessType")

const { createResponse } = require("../helpers/httpResponse");
const config = require("../config");
const ObjectId = require("mongoose").Types.ObjectId

const errorMessage = require("../errorMessage")

const accessTypeController = {
  findAll: async (req,res) => {
    try {
      if (req.query.accessMenu && !ObjectId.isValid(req.query.accessMenu)) {
        createResponse(res, 400, { message: errorMessage.idAccessMenuNotValid })
        return
      }

      const accessTypes = await AccessType.findAll(req.query)
      createResponse(res, 200, {response: accessTypes})
    } catch (error) {
      createResponse(res, 500, { error: error })
    }
  }
}

module.exports = accessTypeController