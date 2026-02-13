
const User = require("../models/user")

const { createResponse } = require("../helpers/httpResponse");

const errorMessage = require("../errorMessage")

const userMembershipMiddleware = {
  userMembership: async (req, res, next) => {
    try {      
      const crm = res.locals.user.crm

      if (!crm) {
        return createResponse(res, 403)
      }

      if (!crm.membership || crm.membership === 'None' ||
        !crm.userQuota || !crm.expirationMembership) {
        return createResponse(res, 403, {
          message: errorMessage.notMembership
        })
      }

      if (new Date(crm.expirationMembership) < new Date()) {
        return createResponse(res, 403, {
          message: errorMessage.expiredMembership
        })
      }

      next()
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  userQuota: async (req, res, next) => {
    try {
      const totalMembers = await User.countDocuments({
        organization: res.locals.user.organization
      })
      
      const crm = res.locals.user.crm
      
      if (!crm) {
        return createResponse(res, 403)
      }

      if (!crm.membership || crm.membership === 'None' ||
        !crm.userQuota || !crm.expirationMembership) {
        return createResponse(res, 403, {
          message: errorMessage.notMembership
        })
      }

      if (new Date(crm.expirationMembership) < new Date()) {
        return createResponse(res, 403, {
          message: errorMessage.expiredMembership
        })
      }

      const userQuota = crm.userQuota

      if (totalMembers >= userQuota) {
        createResponse(res, 403, { message: errorMessage.userQuotaExceed })
        return
      }

      next()
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  }
}

module.exports = userMembershipMiddleware