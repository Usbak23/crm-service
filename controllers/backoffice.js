const User = require("../models/user");
const Role = require("../models/role");
const PackageMenu = require("../models/packageMenu")

const { createResponse } = require("../helpers/httpResponse");
const { getUserData, getUserList } = require("../helpers/getDataFromMainApp");

const config = require("../config");

const errorMessage = require("../errorMessage")

const checkExistingName = require("../helpers/checkExistingName")

const backofficeIntegrationController = {
    updateUserAccess : async (req,res) => {
        try {
            let users = await User.findAll({
                organization : req.body.organization
            })

            const organizationAccess = await PackageMenu.findOne({
                name : req.body.membership
            })

            for (const user of users) {
                let userRole = await Role.findOne({ _id : user.role._id })
                if (userRole) {
                    userRole.accessMenus.CRM = userRole.accessMenus.CRM.filter(menu => {
                        return organizationAccess.menus.indexOf(menu.accessMenu._id) > -1
                    })
    
                    await Role.update(userRole._id, userRole)
                }
            }

            
            createResponse(res, 200)
        } catch (error) {
            createResponse(res, 500, { error : error })
        }
    },
}

module.exports = backofficeIntegrationController