const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");

const opportunityContactSchema = new Schema({
    opportunity: {
        type: Schema.Types.ObjectId,
        ref: "Opportunity",
        required: true
    },
    contact: {
        type: Schema.Types.ObjectId,
        ref: "Contact",
        required: true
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
}, { collection: 'opportunity_contacts' }, { timestamps: { createdAt: 'createdDate' } });

opportunityContactSchema.plugin(idValidator);

mongoose.model("OpportunityContact", opportunityContactSchema);

const OpportunityContact = mongoose.model("OpportunityContact")

const OpportunityContactQuery = {
    findAll : async (opts = {}) => {
        let query = {
            ...opts,
            isDeleted : false
        }

        return await OpportunityContact.find(query).populate({
             path: "contact", 
             select : "name account phone email title areas sectors",
             populate: {
                 path: 'account',
                 select: 'name'
             }
            }).select("-isDeleted -__v").lean();
    },
    findOne : async (opts = {}) => {
        let query = {
            isDeleted : false
        }

        if (opts.contact) {
            query.contact = opts.contact
        }

        if(opts._id){
            query._id = opts._id
        }

        return await OpportunityContact.findOne(query).populate({ path: "contact", select : "name"}).select("-isDeleted -__v").lean();
    },
    create : async ( params = {} ) => {
        return await OpportunityContact.create(params)
    },
    insertMany : async (params = []) => {
        return await OpportunityContact.insertMany(params)
    },
    updateMany: async (filter = {}, params = {}) => {
        let opportunityContacts = await OpportunityContact.find(filter)
    
        if (!opportunityContacts.length) {
          return
        }
    
        let updatedContacts = await OpportunityContact.updateMany(filter, params)
        return updatedContacts
      },
}

module.exports = OpportunityContactQuery
