const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");

const leadUnqualifiedReasonSchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  isDeleted: {
    type: Boolean,
    required: true,
    default: false
  }
}, { collection: 'lead_unqualified_reasons'});

leadUnqualifiedReasonSchema.plugin(idValidator);

mongoose.model("LeadUnqualifiedReason", leadUnqualifiedReasonSchema);

const LeadUnqualifiedReason = mongoose.model("LeadUnqualifiedReason")

const LeadUnqualifiedReasonQuery = {
  findOne: async (params = {}) => {
    params.isDeleted = false;

    return await LeadUnqualifiedReason.findOne(params).lean()
  },
  
  findAll: async (opts = {}) => {
    let query = {
      isDeleted: false
    };
    
    if (opts.name) {
      query.name = { $regex: opts.name, $options: "i" };
    }
    return await LeadUnqualifiedReason.find(query).select("name").lean();
  },
}

module.exports = LeadUnqualifiedReasonQuery
