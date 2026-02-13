const LeadStatusHistory = require("../models/leadStatusHistory")

const { createResponse } = require("../helpers/httpResponse");
const config = require("../config");
const ObjectId = require("mongoose").Types.ObjectId

const errorMessage = require("../errorMessage")

const leadStatusHistoryController = {
    findAll: async (req, res) => {
        try {
            const leadStatusHistories = await LeadStatusHistory.findAll({
                lead: req.params.leadId
            })

            if (!leadStatusHistories) {
                createResponse(res, 404, { message: errorMessage.leadStatusHistoryNotFound })
                return
            }

            const response = leadStatusHistories.map(x => {
                return {
                    _id: x._id,
                    lead: x.lead,
                    status: {
                        _id: x.status._id,
                        name: x.status.name
                    },
                    unqualifiedReason: x.unqualifiedReason,
                    createdDate: x.createdDate
                }
            });

            createResponse(res, 200, { response: response })
        } catch (error) {
            createResponse(res, 500, { error: error })
        }
    }
}

module.exports = leadStatusHistoryController