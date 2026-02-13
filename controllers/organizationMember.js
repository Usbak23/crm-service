const { createResponse } = require('../helpers/httpResponse')
const  { getOrganizationMemberData }  = require("../helpers/getDataFromMainApp")

module.exports = {
  findAll: async (req,res) => {
    try {
      let getOrganizationMemberResp = await getOrganizationMemberData({
        organizationId: res.locals.user.organization,
        name: req.query.name || ''
      })
      let response

      if (getOrganizationMemberResp.code == 200) {
        response = getOrganizationMemberResp.response
      }
      createResponse(res, 200, {response: response})
    } catch (error) {
      createResponse(res, 500, { error: error })
    }
  }
}