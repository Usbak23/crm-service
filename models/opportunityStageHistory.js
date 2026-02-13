const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");

const opportunityStageHistorySchema = new Schema({
  opportunity: {
    type: Schema.Types.ObjectId,
    ref: "Opportunity",
    required: true
  },
  stage: {
      type: Schema.Types.ObjectId,
      ref: "OpportunityStage",
      required: true
  },
  lostReason : {
      type: Schema.Types.ObjectId,
      ref: "OpportunityLostReason"
  },
  closeStatus: {
    type: String,
    enum: ["won", "lost"]
  },
  createdDate: Date,
  createdBy: {
      type: Schema.Types.ObjectId
  },
  isDeleted: {
      type: Boolean,
      required: true,
      default: false
  }
}, { collection: 'opportunity_stage_histories',  timestamps: { createdAt: 'createdDate' } });

opportunityStageHistorySchema.plugin(idValidator);

mongoose.model("OpportunityStageHistory", opportunityStageHistorySchema);

const OpportunityStageHistory = mongoose.model("OpportunityStageHistory")

const OpportunityStageHistoryQuery = {
  create: async (params = {}) => {
    return await OpportunityStageHistory.create(params);
  },
  createMany : async ( params = [] ) => {
    return await OpportunityStageHistory.insertMany(params)
  },
  findOne : async (params = {}) => {
    params.isDeleted = false;

    const opportunityStageHistory = await OpportunityStageHistory.findOne(params).populate({ path : "lostReason" , select : "_id name"}).select("-__v -isDeleted").sort("-createdDate").lean()

    if(!opportunityStageHistory){
      return
    }

    return opportunityStageHistory
  },
  findAll: async (params = {}) => {
    params.isDeleted = false;

    return await OpportunityStageHistory.find(params).populate([
        { path: 'opportunity', select: "_id name"},
        { path: 'stage', select: "_id name"}
    ]).select("-__v -isDeleted").lean()
    
  },
  update: async (id, params = {}) => {
    let opportunityStageHistory = await OpportunityStageHistory.findById(id)
    if(!opportunityStageHistory){
      return
    }

    opportunityStageHistory.set(params)
    const updatedOpportunityStageHistory = await opportunityStageHistory.save()
    return updatedOpportunityStageHistory
  },
}

module.exports = OpportunityStageHistoryQuery
