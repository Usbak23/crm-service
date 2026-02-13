const OpportunityStage = require("../models/opportunityStage")

const { createResponse } = require("../helpers/httpResponse");
const config = require("../config");

const errorMessage = {
}

const opportunityStageController = {
    findAll: async (req, res) => {
        try {
            const opportunityStages = await OpportunityStage.findAll(req.query)
            createResponse(res, 200, { response: opportunityStages })
        } catch (error) {
            createResponse(res, 500, { error: error })
        }
    }
}

module.exports = opportunityStageController