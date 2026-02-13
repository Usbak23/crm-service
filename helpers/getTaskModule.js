const Lead = require("../models/lead");
const Account = require("../models/account");
const Contact = require("../models/contact")
const Opportunity = require("../models/opportunity")
const Case = require("../models/case")

let Model = {
  "Lead": Lead,
  "Account": Account,
  "Contact": Contact,
  "Opportunity": Opportunity,
  "Case": Case
}

let moduleType = Object.keys(Model)

const getModule = ((moduleId, type) => {
  return new Promise (async (resolve, reject) => {
    try {
      const module = await Model[type].findOne({
        _id: moduleId,
        isDeleted: false
      }, "_id")

      resolve(module)
    } catch (error) {
      reject(error)
    }
  })
})

const getAllModule = ((modules = [], type) => {
  return new Promise (async (resolve, reject) => {
    try {
      const Allmodule = await Model[type].findAll({
        _id: { $in: modules},
        isDeleted: false
      })
      
      resolve(Allmodule)
    } catch (error) {
      reject(error)
    }
  })
})

module.exports = {
  moduleType,
  getModule,
  getAllModule
}