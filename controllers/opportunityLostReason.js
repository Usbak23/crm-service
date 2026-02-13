const OpportunityLostReason = require("../models/opportunityLostReason")

const { createResponse } = require("../helpers/httpResponse");
const config = require("../config");

const errorMessage = {
}

const opportunityLostReasonController = {
    findAll: async (req, res) => {
        try {
            const opportunityLostReasons = await OpportunityLostReason.findAll(req.query)
            createResponse(res, 200, { response: opportunityLostReasons })
        } catch (error) {
            createResponse(res, 500, { error: error })
        }
    }
}

module.exports = opportunityLostReasonController