const Product = require("../models/product");
const ProductCategory = require("../models/productCategory");
const ProductSubCategory = require("../models/productSubCategory");
const OpportunityProduct = require("../models/opportunityProduct");

const { createResponse } = require("../helpers/httpResponse");
const { getUserData, getUserList } = require("../helpers/getDataFromMainApp");

const config = require("../config");

const errorMessage = require("../errorMessage");

const checkExistingName = require("../helpers/checkExistingName");

const {
  updateManyAreasAndSectorsForDelete,
  updateManyAreasAndSectorsForCreate,
} = require("../helpers/updateAreasAndSectors");
const e = require("cors");

const productController = {
  list: async (req, res) => {
    try {
      let products = await Product.search({
        search: req.query.search,
        page: req.query.page ? req.query.page : 1,
        limit: req.query.limit ? req.query.limit : 10,
        sortBy: req.query.sortBy,
        subCategory: req.query.subCategory,
        category: req.query.category,
        organization: res.locals.user.organization,
        owner: req.query.owner,
      });

      let ownerIds = products.docs.map((x) => x.owner);
      let getOwners = await getUserList({
        userIds: ownerIds,
      });

      let owners = getOwners.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});

      products.docs = products.docs.map((product) => {
        return {
          _id: product._id,
          stock: product.stock,
          name: product.name,
          price: product.price,
          category: product.category,
          subCategory: product.subCategory,
          code: product.code,
          productDescription: product.productDescription,
          description: product.description,
          createdDate: product.createdDate,
          owner: owners[product.owner] ? owners[product.owner] : null,
        };
      });

      createResponse(res, 200, { response: products });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
  findAll: async (req, res) => {
    try {
      const opportunityProducts = await OpportunityProduct.findAll({
        opportunity: req.query.opportunity,
      });

      if (opportunityProducts.length == 0) {
        createResponse(res, 200, { response: opportunityProducts });
        return;
      }

      const productId = [];
      const qty = {};
      let inQuery = {};

      for (const product of opportunityProducts) {
        productId.push(product.product._id);
        qty[product.product._id] = product.qty;
      }

      inQuery = { _id: { $in: productId } };

      inQuery.name = req.query.name;
      inQuery.organization = res.locals.user.organization;
      let products = await Product.findAll(inQuery);

      const ownerIds = products.map((product) => product.owner);

      const getOwners = await getUserList({
        userIds: ownerIds,
      });

      let owners = getOwners.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});

      products.forEach((product) => {
        product.owner = owners[product.owner] ? owners[product.owner] : null;
        product.qty = qty[product._id];
      });

      createResponse(res, 200, { response: products });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
  getById: async (req, res) => {
    try {
      const product = await Product.findOne({
        _id: req.params.productId,
      });

      if (!product) {
        createResponse(res, 404, { message: errorMessage.productNotFound });
        return;
      }

      const owner = await getUserData({
        userId: product.owner,
      });

      if (owner && owner.code !== "200") {
        createResponse(res, 404, { message: errorMessage.userNotFound });
        return;
      }

      product.owner = {
        _id: owner.response._id,
        name: owner.response.name,
      };

      createResponse(res, 200, { response: product });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
  validateInput: async (req, res, next) => {
    try {
      if (req.route.path === "/create") {
        if (!req.body.category || !req.body.subCategory || !req.body.name) {
          createResponse(res, 400, {
            message: errorMessage.fieldsRequired([
              "Product category",
              "sub category",
              "name",
            ]),
          });
          return;
        }

        const existingProduct = await Product.findOne({
          name: req.body.name,
          category: req.body.category,
          subCategory: req.body.subCategory,
        });

        if (existingProduct) {
          createResponse(res, 409, { message: errorMessage.nameAlreadyExist });
          return;
        }

        if (req.body.code) {
          const pattern = `^${req.body.code}$`;
          const requestedCode = new RegExp(pattern, "i");
          const productCode = await Product.findOne({
            code: requestedCode,
            organization: res.locals.user.organization,
          });
          if (productCode) {
            createResponse(res, 409, {
              message: errorMessage.codeAlreadyExist,
            });
            return;
          }
        }
      }

      const productCategory = ProductCategory.findOne({
        _id: req.body.category,
      });
      if (!productCategory) {
        createResponse(res, 404, { message: errorMessage.categoryNotFound });
        return;
      }

      const productSubCategory = ProductSubCategory.findOne({
        _id: req.body.category,
      });
      if (!productSubCategory) {
        createResponse(res, 404, { message: errorMessage.subCategoryNotFound });
        return;
      }

      return next();
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
  smuCreate: async (req, res) => {
    try {
      const product = await Product.findOne({ code : req.body.code, owner: req.body.owner });
      let playload =  {
          category: req.body.category,
          subCategory: req.body.subCategory,
          name: req.body.name,
          code: req.body.code ? req.body.code : null,
          description: req.body.description ? req.body.description : null,
          stock: req.body.stock,
          price: req.body.price,
          organization : req.body.organizationId,
          createdBy : req.body.createdBy
      }

      let result
      if(product){
        result = await Product.update(product._id, playload)
      }else{
        result = await Product.create(playload);
      }


      await updateManyAreasAndSectorsForCreate({
        sectors: product.sectors,
        areas: product.areas,
      });

      createResponse(res, 200, { response: result });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
  smuUpdateStock: async (req, res) => {
    try {
      let {code,stock} = req.body;
      const product = await Product.findOne({ code });
      let result = {}
      if(product){
        let update = {
          code,
          stock
        }
        result = await Product.update(product._id, update);
      }
      
      createResponse(res, 200, { response : result });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
  create: async (req, res) => {
    try {
      const product = await Product.create({
        category: req.body.category,
        subCategory: req.body.subCategory,
        name: req.body.name,
        code: req.body.code ? req.body.code : null,
        description: req.body.description ? req.body.description : null,
        productDescription: req.body.productDescription ? req.body.productDescription : null,
        stock: req.body.stock,
        price: req.body.price,
        owner: res.locals.user._id,
        createdBy: res.locals.user._id,
        organization: res.locals.user.organization,
        updatedBy: res.locals.user._id,
        sectors: res.locals.sectors,
        areas: res.locals.areas,
      });

      await updateManyAreasAndSectorsForCreate({
        sectors: product.sectors,
        areas: product.areas,
      });

      createResponse(res, 200, { response: { _id: product._id } });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
  update: async (req, res) => {
    try {
      const product = await Product.findOne({
        _id: req.params.productId,
      });

      if (!product) {
        createResponse(res, 404, { message: errorMessage.productNotFound });
        return;
      }

      let update = {};
      update.updatedBy = res.locals.user._id;
      update.organization = res.locals.user.organization;

      if (req.route.path === "/delete/:productId" && !product.isDeleted) {
        update.isDeleted = true;
        await Product.update(product._id, update);
        createResponse(res, 200, { response: { _id: product._id } });
        return;
      }

      if (req.body.category && req.body.category !== product.category._id) {
        update.category = req.body.category;
      }

      if (
        req.body.subCategory &&
        req.body.subCategory !== product.subCategory._id
      ) {
        update.subCategory = req.body.subCategory;
      }

      if (req.body.name && req.body.name !== product.name) {
        const isAlreadyExist = await checkExistingName(
          "Product",
          req.body.name,
          res.locals.user.organization
        );

        if (isAlreadyExist) {
          createResponse(res, 409, { message: errorMessage.nameAlreadyExist });
          return;
        }
        update.name = req.body.name;
      }

      if (req.body.code && req.body.code !== product.code) {
        const pattern = `^${req.body.code}$`;
        const requestedCode = new RegExp(pattern, "i");
        const productCode = await Product.findOne({
          code: requestedCode,
          organization: res.locals.user.organization,
        });
        if (productCode) {
          createResponse(res, 409, { message: errorMessage.codeAlreadyExist });
          return;
        }
        update.code = req.body.code;
      }

      if (
        req.body.description &&
        req.body.description !== product.description
      ) {
        update.description = req.body.description;
      }

      if (
        req.body.productDescription &&
        req.body.productDescription !== product.productDescription
      ) {
        update.productDescription = req.body.productDescription;
      }

      if (req.body.stock && req.body.stock !== product.stock) {
        update.stock = req.body.stock;
      }

      if (req.body.price && req.body.price !== product.price) {
        update.price = req.body.price;
      }

      

      if (Object.keys(update).length > 0) {
        await Product.update(product._id, update);
      }

      createResponse(res, 200, { response: { _id: product._id } });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
  updateProductDescription: async (req, res) => {
    try {
      const product = await Product.findOne({
        _id: req.params.productId,
      });

      if (!product) {
        createResponse(res, 404, { message: errorMessage.productNotFound });
        return;
      }

      let update = {};
      update.updatedBy = res.locals.user._id;
      if (
        req.body.productDescription &&
        req.body.productDescription !== product.productDescription
      ) {
        update.productDescription = req.body.productDescription;
      }

      if (Object.keys(update).length > 0) {
        await Product.update(product._id, update);
      }

      createResponse(res, 200, { response: { _id: product._id } });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
  deleteMany: async (req, res) => {
    try {
      if (!Array.isArray(req.body.products)) {
        createResponse(res, 400);
        return;
      }

      let products = req.body.products.map((x) => {
        return { _id: x };
      });

      //get areas & sectors
      let allProduct = await Product.findAll({
        _id: { $in: req.body.products },
      });
      let areas = [];
      let sectors = [];

      allProduct.forEach((x) => {
        x.areas.forEach((y) => {
          areas.push(y);
        });
        x.sectors.forEach((y) => {
          sectors.push(y);
        });
      });

      await Product.updateMany(
        { $or: products },
        { $set: { isDeleted: true, updatedBy: res.locals.user._id } }
      );

      await updateManyAreasAndSectorsForDelete({
        areas: [...new Set(areas)],
        sectors: [...new Set(sectors)],
      });

      createResponse(res, 200);
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
  changeOwner: async (req, res) => {
    try {
      if (!Array.isArray(req.body.products)) {
        createResponse(res, 400);
        return;
      }

      //check owner
      const owner = await getUserData({
        userId: req.body.owner,
      });

      if (owner && owner.code !== "200") {
        createResponse(res, 404, { message: errorMessage.userNotFound });
        return;
      }

      const products = req.body.products.map((productId) => {
        return { _id: productId };
      });

      await Product.updateMany(
        { $or: products },
        { $set: { owner: req.body.owner, updatedBy: res.locals.user._id } }
      );

      createResponse(res, 200);
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
};

module.exports = productController;
