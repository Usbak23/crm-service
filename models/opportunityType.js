const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");

const opportunityTypeSchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  isDeleted: {
    type: Boolean,
    required: true,
    default: false
  }
}, { collection: 'opportunity_types'});

opportunityTypeSchema.plugin(idValidator);

mongoose.model("OpportunityType", opportunityTypeSchema);

const OpportunityType = mongoose.model("OpportunityType")

const OpportunityTypeQuery = {
  findOne: async (params = {}) => {
    params.isDeleted = false;

    return await OpportunityType.findOne(params).lean()
    
  },
  findAll: async (opts = {}) => {
    let query = {
      isDeleted: false
    };
    if (opts.name) {
      query.name = { $regex: opts.name, $options: "i" };
    }
    return await OpportunityType.find(query).select("-__v -isDeleted").lean();
  },
}

module.exports = OpportunityTypeQuery
