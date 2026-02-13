const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");

const opportunityLostReasonSchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  isDeleted: {
    type: Boolean,
    required: true,
    default: false
  }
}, { collection: 'opportunity_lost_reasons'});

opportunityLostReasonSchema.plugin(idValidator);

mongoose.model("OpportunityLostReason", opportunityLostReasonSchema);

const OpportunityLostReason = mongoose.model("OpportunityLostReason")

const OpportunityLostReasonQuery = {
  findOne: async (params = {}) => {
    params.isDeleted = false;

    return await OpportunityLostReason.findOne(params).lean()
    
  },
  findAll: async (opts = {}) => {
    let query = {
      isDeleted: false
    };
    
    if (opts.name) {
      query.name = { $regex: opts.name, $options: "i" };
    }
    return await OpportunityLostReason.find(query).select("-__v -isDeleted").lean();
  },
}

module.exports = OpportunityLostReasonQuery
