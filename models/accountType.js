const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");

const accountTypeSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    isDeleted: {
      type: Boolean,
      required: true,
      default: false,
    },
  },
  { collection: "account_types" }
);

accountTypeSchema.plugin(idValidator);

mongoose.model("AccountType", accountTypeSchema);

const AccountType = mongoose.model("AccountType");

const AccountTypeQuery = {
  findAll: async (opts = {}) => {
    let query = {
      isDeleted: false
    };
    if (opts.name) {
      query.name = { $regex: opts.name, $options: "i" };
    }

    return await AccountType.find(query).select("-__v -isDeleted").lean();
  }
};

module.exports = AccountTypeQuery;
