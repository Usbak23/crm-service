const OpportunityType = require("../models/opportunityType")

const { createResponse } = require("../helpers/httpResponse");
const config = require("../config");

const errorMessage = {
}

const opportunityTypeController = {
    findAll: async (req, res) => {
        try {
            const opportunityTypes = await OpportunityType.findAll(req.query)
            createResponse(res, 200, { response: opportunityTypes })
        } catch (error) {
            createResponse(res, 500, { error: error })
        }
    }
}

module.exports = opportunityTypeController