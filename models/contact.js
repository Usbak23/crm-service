const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const mongoosePaginate = require("mongoose-paginate-v2");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");

const contactSchema = new Schema(
  {
    account: {
      type: Schema.Types.ObjectId,
      ref: "Account",
    },
    name: {
      type: String,
      index: {
        collation: { locale: "en", strength: 2 },
      },
    },
    email: {
      type: mongoose.SchemaTypes.Email,
      allowBlank: true,
    },
    phone: {
      type: String,
    },
    title: {
      type: String,
    },
    owner: {
      type: Schema.Types.ObjectId,
    },
    department: String,
    country: {
      type: Schema.Types.ObjectId,
      ref: "Country",
    },
    province: {
      type: Schema.Types.ObjectId,
      ref: "Province",
    },
    city: {
      type: Schema.Types.ObjectId,
      ref: "City",
    },
    postalCode: String,
    street: String,
    isDeleted: {
      type: Boolean,
      required: true,
      default: false,
    },
    createdDate: Date,
    createdBy: {
      type: Schema.Types.ObjectId,
    },
    organization: {
      type: Schema.Types.ObjectId,
    },
    updatedDate: Date,
    updatedBy: {
      type: Schema.Types.ObjectId,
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
  },
  { timestamps: { updatedAt: "updatedDate", createdAt: "createdDate" } }
);

contactSchema.index({
  organization: 1,
  owner: 1,
  name: 1,
  account: 1,
  title: 1,
  email: 1,
  phone: 1,
});
contactSchema.plugin(idValidator);
contactSchema.plugin(mongoosePaginate);
contactSchema.plugin(aggregatePaginate);

mongoose.model("Contact", contactSchema);

const Contact = mongoose.model("Contact");

const ContactQuery = {
  search: async (opts = {}) => {
    let search = typeof opts.search === "string" ? opts.search : "";

    search = new RegExp(search, "i");

    let refField = {
      name: "lowername",
      "-name": "-lowername",
      account: "loweraccountname",
      "-account": "-loweraccountname",
    };

    let paginateOptions = {
      page: opts.page ? opts.page : 1,
      limit: opts.limit ? (opts.limit > 50 ? 50 : opts.limit) : 10,
      sort: refField[opts.sortBy] || "-createdDate",
      lean: true,
      collation: { locale: "en" },
    };

    let query = {
      isDeleted: false,
    };

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    if (opts.areas) {
      query.areas = { $in: opts.areas };
    }

    if (opts.owner) {
      query.owner = new mongoose.Types.ObjectId(opts.owner);
    }

    if (opts.ownData) {
      if (!opts.areas) {
        query.owner = opts.ownData;
      }
    }

    let aggregate = Contact.aggregate([
      {
        $lookup: {
          from: "accounts",
          localField: "account",
          foreignField: "_id",
          as: "account",
        },
      },
      { $unwind: "$account" },
      {
        $match: {
          $and: [
            query,
            {
              $or: [
                { name: search },
                { title: search },
                { email: search },
                { phone: search },
                { "account.name": search },
              ],
            },
          ],
        },
      },
      {
        $project: {
          name: 1,
          lowername: { $toLower: "$name" },
          loweraccountname: { $toLower: "$account.name" },
          title: 1,
          phone: 1,
          email: 1,
          owner: 1,
          createdDate: 1,
          account: { _id: 1, name: 1 },
        },
      },
    ]);

    const contacts = await Contact.aggregatePaginate(
      aggregate,
      paginateOptions
    );

    return contacts;
  },

  findAll: async (opts = {}) => {
    let query = {
      isDeleted: false,
    };

    if (opts.name) {
      query.name = { $regex: opts.name, $options: "i" };
    }

    if (opts.account) {
      query.account = opts.account;
    }

    if (opts._id) {
      query._id = opts._id;
    }

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    if (opts.areas) {
      query.areas = { $in: opts.areas };
    }

    if (opts.ownData) {
      if (!opts.areas) {
        query.owner = opts.ownData;
      }
    }

    return await Contact.find(query)
      .populate({ path: "account", select: "name" })
      .select("name account phone email title areas sectors")
      .lean();
  },

  findOne: async (params = {}) => {
    let query = {
      ...params,
      isDeleted: false,
    };
    let contact = await Contact.findOne(query)
      .populate([
        {
          path: "account",
          select: "name phone",
          populate: { path: "type", select: "name" },
        },
        { path: "country", select: "name" },
        { path: "province", select: "name country" },
        { path: "city", select: "name province" },
        {
          path: "opportunities",
          select: "amount closingDate",
          populate: { path: "type", select: "name" },
          populate: { path: "stage", select: "name" },
        },
      ])
      .select("-__v -isDeleted")
      .lean();
    if (!contact) {
      return;
    }

    return contact;
  },

  create: async (params = {}, session) => {
    // if (session) {
    //   return await Contact.create([params], { session })
    // }
    return await Contact.create(params);
  },

  update: async (id, params = {}) => {
    let contact = await Contact.findById(id).populate("module");

    if (!contact) {
      return;
    }

    contact.set(params);
    return await contact.save();
  },

  updateMany: async (filter = {}, params = {}) => {
    let contacts = await Contact.find(filter);

    if (!contacts.length) {
      return;
    }

    let updatedContacts = await Contact.updateMany(filter, params);
    return updatedContacts;
  },

  countDocuments: async (filter = {}) => {
    let numberOfDocuments = await Contact.countDocuments({
      ...filter,
      isDeleted: false,
    });
    return numberOfDocuments;
  },
};

module.exports = ContactQuery;
