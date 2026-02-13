const CustomerSegments = require("../models/customerSegments");

const { createResponse } = require("../helpers/httpResponse");
const config = require("../config");

const errorMessage = {};

const customerSegmentsController = {
  list: async (req, res) => {
    try {
      let query = {};

      let approval = await CustomerSegments.findAll(query);

      if (!approval) {
        createResponse(res, 404, { message: errorMessage.approvalNotFound });
        return;
      }
      createResponse(res, 200, { response: approval });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  findAll: async (req, res) => {
    try {
      const customerSegments = await CustomerSegments.findAll(req.query);
      createResponse(res, 200, { response: customerSegments });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
};

module.exports = customerSegmentsController;
