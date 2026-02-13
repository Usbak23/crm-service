const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");

const caseSchema = new Schema({
  number : {
    type: String,
    required: true
  },
  account: {
    type: Schema.Types.ObjectId,
    ref: "Account",
    required: true
  },
  contact: {
    type: Schema.Types.ObjectId,
    ref: "Contact",
    required: true
  },
  owner: {
    type: Schema.Types.ObjectId,
  },
  status: {
    type: Schema.Types.ObjectId,
    ref: "CaseStatus",
    required: true
  },
  origin: {
    type: Schema.Types.ObjectId,
    ref: "CaseOrigin",
    required: true
  },
  priority: {
    type: Schema.Types.ObjectId,
    ref: "CasePriority",
    required: true
  },
  type: {
    type: Schema.Types.ObjectId,
    ref: "CaseType"
  },
  reason: {
    type: Schema.Types.ObjectId,
    ref: "CaseReason"
  },
  subject: {
    type: String,
    required: true
  },
  description: String,
  isDeleted: {
    type: Boolean,
    required: true,
    default: false
  },
  createdDate: Date,
  createdBy: {
    type: Schema.Types.ObjectId
  },
  organization: {
    type: Schema.Types.ObjectId
  },
  updatedDate: Date,
  updatedBy: {
    type: Schema.Types.ObjectId
  },
  areas: [
    {
        type: Schema.Types.ObjectId,
        ref: "Area",
    },
  ],
  sectors: [
    {
        type: Schema.Types.ObjectId,
        ref: "Sector",
    },
  ],
}, { timestamps: { updatedAt: 'updatedDate', createdAt: 'createdDate' } });

caseSchema.index({
  organization: 1,
  owner: 1,
  status: 1,
  origin: 1,
  priority: 1,
  subject: 1,
  number: 1,
});
caseSchema.plugin(idValidator);
caseSchema.plugin(aggregatePaginate)


mongoose.model("Case", caseSchema);

const Case = mongoose.model("Case")

const CaseQuery = {
  search : async (opts = {}) => {
    let search = typeof opts.search === "string" ? opts.search : "";
        search = new RegExp(search, 'i')
        let query = {
            isDeleted: false,
        };

        if(opts.status){
            query["status._id"] = new mongoose.Types.ObjectId(opts.status)
        }

        if(opts.origin){
            query["origin._id"] = new mongoose.Types.ObjectId(opts.origin)
        }

        if(opts.priority){
            query["priority._id"] = new mongoose.Types.ObjectId(opts.priority)
        }

        if (opts.organization) {
          query.organization = new mongoose.Types.ObjectId(opts.organization)
        }

        if (opts.areas) {
          query.areas = { $in : opts.areas }
        }
        
        if (opts.owner) {
          query.owner = new mongoose.Types.ObjectId(opts.owner);
        }

        if (opts.ownData) {
            if(!opts.areas){
                query.owner = opts.ownData;
            }
        }

        let sortField = {
            "account" : "lowerAccountName", 
            "-account" : "-lowerAccountName",
            "priority" : "priorityLevel",
            "-priority" : "-priorityLevel",
            "createdDate" : "createdDate"
        }

        let sort = sortField[opts.sortBy]

        let paginateOptions = {
            page: opts.page ? opts.page : 1,
            limit: opts.limit ? (opts.limit > 50 ? 50 : opts.limit) : 10,
            sort: sort || "-createdDate",
        }

        const aggregate = Case.aggregate([
        { $lookup : { from : "accounts", localField : "account", foreignField : "_id", as :"account"}},
        { $lookup : { from : "case_status", localField : "status", foreignField : "_id", as :"status"}},
        { $lookup : { from : "case_origins", localField : "origin", foreignField : "_id", as :"origin"}},
        { $lookup : { from : "case_priorities", localField : "priority", foreignField : "_id", as :"priority"}},
        { $unwind : "$account"},
        { $unwind : "$status"},
        { $unwind : "$origin"},
        { $unwind : "$priority"},
        { $match : {
            $and: [
                query,
                {
                  $or: [
                      { number: search },
                      { subject: search },
                      { "account.name"  : search},
                      { "status.name" : search },
                      { "origin.name" : search },
                      { "priority.name" : search }
                  ],
                },
            ]
            }
        },
        { $project : { 
            _id : 1,
            number : 1,
            subject : 1, 
            owner : 1, 
            createdDate : 1, 
            account : {"name" : 1, "_id" : 1},
            lowerAccountName: { $toLower: "$account.name" }, 
            status : {"_id" : 1, "name" : 1}, 
            origin : {"_id" : 1, "name" : 1} , 
            priority : {"_id" : 1, "name" : 1} , 
            "priorityLevel" : {
              $cond : { 
                if : { $eq : ["$priority.name", "Low"]  },
                then : 1, else : {
                  $cond : { 
                    if : { $eq : ["$priority.name", "Medium"]  },
                    then : 2, else : {
                      $cond : { 
                        if : { $eq : ["$priority.name", "High"]  },
                        then : 3,
                        else : 0
                      }
                    }
                  }
                }
              },
            }
          }
        }
        ])

        const cases = await Case.aggregatePaginate(aggregate , paginateOptions)

        return cases
  },  
  findAll : async (opts = {}) => {
    let query = {}

    if(!opts.allData){
      query.isDeleted = false
    }


    if(opts.name){
      query.name = { $regex : opts.name, $options : "i"}
    }

    if(opts.number){
      query.number = opts.number
    }

    if(opts.account){
      query.account = opts.account
    }

    if(opts._id){
      query._id = opts._id
    }

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization)
    }

    if (opts.areas) {
      query.areas = { $in : opts.areas }
    }

    if (opts.ownData) {
        if(!opts.areas){
            query.owner = opts.ownData
        }
    }

    return await Case.find(query).populate([
      { path : 'contact', select : "_id name" },
      { path : 'status', select : "_id name"},
      { path : 'priority', select : "_id name"}
    ]).select("number subject createdDate owner description accounts areas sectors")
    .sort({'updatedDate': -1})
    .lean()
  },
  findOne : async (params = {}) => {
    params.isDeleted = false

    const casee = await Case.findOne(params).populate([
      { path : 'contact', select : "_id name" },
      { path : 'status', select : "_id name"},
      { path : 'account', select : "_id name"},
      { path : 'origin', select : "_id name"},
      { path : 'type', select : "_id name"},
      { path : 'reason', select : "_id name"},
      { path : 'priority', select : "_id name"}
    ]).select("-createdBy -updatedBy -updatedDate -__v -isDeleted").lean()

    if(!casee) return

    return casee
  },
  create : async (params = {}) => {
    return await Case.create(params);
  },
  update: async (id, params = {}) => {
    let casee = await Case.findById(id)
    if(!casee){
      return
    }

    casee.set(params)
    const updatedCase = await casee.save()
    return updatedCase
  },
  updateMany: async (filter = {}, params = {}) => {
    const cases = await Case.find(filter)

    if(!cases.length) {
      return
    }

    const updatedCases = await Case.updateMany(filter, params)
    return updatedCases
  },

  countDocuments: async (filter = {}) => {
    let numberOfDocuments = await Case.countDocuments({
      ...filter,
      isDeleted: false
    })
    return numberOfDocuments
}
}

module.exports = CaseQuery