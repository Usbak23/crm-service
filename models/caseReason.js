const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");

const caseReasonSchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  isDeleted: {
    type: Boolean,
    required: true,
    default: false
  }
}, { collection: 'case_reasons'});

caseReasonSchema.plugin(idValidator);

mongoose.model("CaseReason", caseReasonSchema);

const CaseReason = mongoose.model("CaseReason")

const CaseReasonQuery = {
  findOne: async (params = {}) => {
    params.isDeleted = false;

    return await CaseReason.findOne(params).lean()
    
  },
  findAll: async (opts = {}) => {
    let query = {
      isDeleted: false
    };
    if (opts.name) {
      query.name = { $regex: opts.name, $options: "i" };
    }

    return await CaseReason.find(query).select("-__v -isDeleted").lean();
  }
}

module.exports = CaseReasonQuery