const ProductCategory = require("../models/productCategory")
const ProductSubCategory = require("../models/productSubCategory")
const Product = require("../models/product")
const Area = require("../models/area")
const Sector = require("../models/sector")
const Group = require("../models/group")
const Role = require("../models/role")

const Model = {
  "ProductCategory": ProductCategory,
  "ProductSubCategory": ProductSubCategory,
  "Product": Product,
  "Area": Area,
  "Sector": Sector,
  "Group": Group,
  "Role": Role,
}

const isAlreadyExist = async (modelName, name, organization) => {
  try {
    const pattern = `^${name}$`
    const requestedName = new RegExp(pattern, 'i')

    const module = await Model[modelName].findOne({ 
      name : requestedName, 
      organization: organization 
    })
    if (module) return true

    return false
  } catch (error) {
    return error
  }
}

module.exports = isAlreadyExist