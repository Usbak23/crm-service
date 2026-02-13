const LeadUnqualifiedReason = require("../models/leadUnqualifiedReason");

const { createResponse } = require("../helpers/httpResponse");

const errorMessage = {};

const leadUnqualifiedReasonController = {
  findAll: async (req, res) => {
    try {
      const leadUnqualifiedReasons = await LeadUnqualifiedReason.findAll(req.query);
      
      createResponse(res, 200, { response: leadUnqualifiedReasons });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
};

module.exports = leadUnqualifiedReasonController;
