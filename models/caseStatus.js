const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");

const caseStatusSchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  isDeleted: {
    type: Boolean,
    required: true,
    default: false
  }
}, { collection: 'case_status'});

caseStatusSchema.plugin(idValidator);

mongoose.model("CaseStatus", caseStatusSchema);

const CaseStatus = mongoose.model("CaseStatus")

const CaseStatusQuery = {
  findOne: async (params = {}) => {
    params.isDeleted = false;

    return await CaseStatus.findOne(params).lean()
    
  },
  findAll: async (opts = {}) => {
    let query = {
      isDeleted: false
    };
    if (opts.name) {
      query.name = { $regex: opts.name, $options: "i" };
    }

    return await CaseStatus.find(query).select("-__v -isDeleted").lean();
  }
}

module.exports = CaseStatusQuery