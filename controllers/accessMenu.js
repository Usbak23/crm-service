const AccessMenu = require("../models/accessMenu")
const PackageMenu = require("../models/packageMenu")

const { createResponse } = require("../helpers/httpResponse");
const config = require("../config");

const errorMessage = {}

const accessMenuController = {
  findAll: async (req,res) => {
    try {
      const accessMenus = await PackageMenu.findByMembership({
        name : res.locals.user.crm.membership
      })
      createResponse(res, 200, {response: accessMenus.menus})
    } catch (error) {
      createResponse(res, 500, { error: error })
    }
  }
}

module.exports = accessMenuController