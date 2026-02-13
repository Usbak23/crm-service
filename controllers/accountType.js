const AccountType = require("../models/accountType")

const { createResponse } = require("../helpers/httpResponse");
const config = require("../config");

const errorMessage = {}

const accountTypeController = {
  findAll: async (req,res) => {
    try {
      const accountTypes = await AccountType.findAll(req.query)
      createResponse(res, 200, {response: accountTypes})
    } catch (error) {
      createResponse(res, 500, { error: error })
    }
  }
}

module.exports = accountTypeController