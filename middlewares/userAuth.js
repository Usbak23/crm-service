const { createResponse } = require('../helpers/httpResponse')
const { getUserAuth } = require("../helpers/getDataFromMainApp")
const config = require('../config')

const errorMessage = require("../errorMessage")

const firebaseMiddleware = {

  userAuth: async (req, res, next) => {
    try {
      if (!req.headers.authorization) {
        createResponse(res, 403, { message: errorMessage.notSignedIn })
        return
      }
      let [bearer] = req.headers.authorization.split(' ')
      if (bearer !== 'Bearer') {
        createResponse(res, 403, {
          message: errorMessage.notRegistered
        })
        return
      }
      let authResp = await getUserAuth(req.headers.authorization)
      if (authResp.code != 200) {
        createResponse(res, 403, {
          message: errorMessage.notRegistered
        })
        return
      }

      if (!authResp.response.emailVerified) {
        createResponse(res, 403, { message: errorMessage.notVerified })
        return
      }

      //check if user is organization account
      if (!authResp.response.organization) {
        createResponse(res, 403, { message: errorMessage.notOrganization })
        return
      }

      const { _id, name, emailAddress,
        emailVerified, organization } = authResp.response

      const user = {
        _id, name, emailAddress, emailVerified,
        organization: organization._id,
        crm: organization.crm,
        organizationName: organization.name,
        approvals: organization.approvals
      }

      res.locals.user = user
      next()
    } catch (err) {
      createResponse(res, 403, {
        message: errorMessage.notRegistered
      })
    }
  },
  nonMemberAuth: async (req, res, next) => {
    try {
      if (!req.headers.authorization) {
        createResponse(res, 403, { message: errorMessage.notSignedIn })
        return
      }
      let [bearer] = req.headers.authorization.split(' ')
      if (bearer !== 'Bearer') {
        createResponse(res, 403, {
          message: errorMessage.notRegistered
        })
        return
      }
      let authResp = await getUserAuth(req.headers.authorization)

      if (authResp.code != 200) {
        createResponse(res, 403, {
          message: errorMessage.notRegistered
        })
        return
      }

      const { _id, name, emailAddress,
        emailVerified } = authResp.response

      const user = {
        _id, name, emailAddress, emailVerified,
      }

      res.locals.user = user
      next()
    } catch (err) {
      createResponse(res, 403, {
        message: errorMessage.notRegistered
      })
    }
  },
  userAuthWithKey: async (req, res, next) => {
    try {
      if (!req.headers.authorization) {
        createResponse(res, 403, { message: errorMessage.notSignedIn })
        return
      }
      let [bearer,key] = req.headers.authorization.split(' ')
      if (bearer !== 'ApiKey') {
        createResponse(res, 403, {
          message: errorMessage.notRegistered
        })
        return
      }

      if(key!==config.smuKey){
        createResponse(res, 403, {
          message: errorMessage.notRegistered
        })
        return
        
      }

      

      next()
    } catch (err) {
      createResponse(res, 403, {
        message: errorMessage.notRegistered
      })
    }
  },
}

module.exports = firebaseMiddleware