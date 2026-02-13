const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");

const leadStatusHistorySchema = new Schema({
    lead: {
        type: Schema.Types.ObjectId,
        ref: "Lead",
        required: true
    },
    status: {
        type: Schema.Types.ObjectId,
        ref: "LeadStatus",
        required: true
    },
    unqualifiedReason: {
        type: Schema.Types.ObjectId,
        ref: "LeadUnqualifiedReason"
    },
    createdDate: {
        type: Date,
        default: new Date()
    },
    createdBy: {
        type: Schema.Types.ObjectId
    },
    isDeleted: {
        type: Boolean,
        required: true,
        default: false
    }
}, { collection: 'lead_status_histories' }, { timestamps: { createdAt: 'createdDate' } });

leadStatusHistorySchema.plugin(idValidator);

mongoose.model("LeadStatusHistory", leadStatusHistorySchema);

const LeadStatusHistory = mongoose.model("LeadStatusHistory")

const LeadStatusHistoryQuery = {
    findAll: async (opts = {}) => {
        let query = {};

        query.isDeleted = false;
        if (opts.lead) {
            query.lead = opts.lead;
        }

        return await LeadStatusHistory.find(query)
            .select("-__v -isDeleted")
            .sort("-createdDate")
            .populate("status")
            .populate({ path: "unqualifiedReason", select: "name"})
            .lean();
    },

    create: async (params = {}) => {
        const leadStatusHistory = new LeadStatusHistory(params);
        const newLeadStatusHistory = await leadStatusHistory.save();

        return newLeadStatusHistory;
    },

    createMany: async (leadStatusHistories) => {
        const histories = leadStatusHistories.map(x => {
            return new LeadStatusHistory(x)
        })
        
        return await LeadStatusHistory.insertMany(histories)
    },
}

module.exports = LeadStatusHistoryQuery
