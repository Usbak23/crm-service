const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");

const opportunityStageSchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  isDeleted: {
    type: Boolean,
    required: true,
    default: false
  }
}, { collection: 'opportunity_stages'});

opportunityStageSchema.plugin(idValidator);

mongoose.model("OpportunityStage", opportunityStageSchema);

const OpportunityStage = mongoose.model("OpportunityStage")

const OpportunityStageQuery = {
  findOne: async (params = {}) => {
    params.isDeleted = false;

    return await OpportunityStage.findOne(params).lean()
    
  },
  findAll: async (opts = {}) => {
    let query = {
      isDeleted: false
    };
    if (opts.name) {
      query.name = { $regex: opts.name, $options: "i" };
    }
    return await OpportunityStage.find(query).select("-__v -isDeleted").lean();
  },
}

module.exports = OpportunityStageQuery
