const { createResponse } = require("../helpers/httpResponse");
const { updateApprovalStatus } = require("../helpers/getDataFromMainApp");

const approvalController = {
  updateApprovalStatus: async (req, res) => {
    try {
      let organizationId = res.locals.user.organization;

      let updated = await updateApprovalStatus({
        organizationId: organizationId,
        workflows: req.body,
      });
      let response = updated.response;

      createResponse(res, 200);
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
};

module.exports = approvalController;
