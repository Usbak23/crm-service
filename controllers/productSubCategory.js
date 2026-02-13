const ProductCategory = require("../models/productCategory")
const ProductSubCategory = require("../models/productSubCategory")

const { createResponse } = require("../helpers/httpResponse");
const { getUserData, getUserList } = require("../helpers/getDataFromMainApp");

const config = require("../config");

const errorMessage = require("../errorMessage")

const checkExistingName = require("../helpers/checkExistingName")

const productSubCategoryController = {
    list : async (req, res) => {
        try {
            
            let productSubCategories = await ProductSubCategory.search({
                search: req.query.search,
                page: req.query.page ? req.query.page : 1,
                limit: req.query.limit ? req.query.limit : 10,
                sortBy: req.query.sortBy,
                category : req.query.category,
                organization : res.locals.user.organization,
                createdBy: req.query.createdBy,
            })

            const ownerIds = productSubCategories.docs.map(x => x.createdBy)
    
            const getOwners = await getUserList({
                userIds : ownerIds
            })
    
            let owners = getOwners.response.reduce((acc, val) => {
                return {...acc,[val._id]: val}
            }, {})

            productSubCategories.docs = productSubCategories.docs.map(x => {
                return {
                    _id : x._id,
                    category : x.category,
                    name : x.name,
                    description : x.description, 
                    createdBy : owners[x.createdBy] ? owners[x.createdBy] : null
                }
            })

            createResponse(res, 200, { response : productSubCategories })


        } catch (error) {
            createResponse(res, 500, { error : error })
        }

    },
    findAll : async (req, res) => {
        try {
            const productSubCategories = await ProductSubCategory.findAllSearch({
                organization : res.locals.user.organization,
                search : req.query.search,
                category : req.query.category
            });

            const ownerIds = productSubCategories.map(productCategory => productCategory.createdBy)
    
            const getOwners = await getUserList({
                userIds : ownerIds
            })
    
            let owners = getOwners.response.reduce((acc, val) => {
                return {...acc,[val._id]: val}
            }, {})

            productSubCategories.forEach(productCategory => {
                productCategory.createdBy = owners[productCategory.createdBy] ? owners[productCategory.createdBy] : null
            })

            createResponse(res, 200, { response : productSubCategories })
            
        } catch (error) {
            createResponse(res, 500, { error : error })
        }
    },
    getById : async (req, res) => {
        try {
            const productSubCategory = await ProductSubCategory.findOne({
                _id : req.params.productSubCategoryId
            })

            if(!productSubCategory){
                createResponse(res, 404 , { message : errorMessage.productSubCategoryNotFound })
                return
            }

            createResponse(res, 200, { response : productSubCategory })

        } catch (error) {
            createResponse(res, 500, { error : error })
        }
    },
    validateInput : async (req, res, next) => {
        try {

            if(!req.body.name){
                createResponse(res, 400, { message: errorMessage.fieldsRequired})
                return
            }

            if(req.route.path === "/create"){
                const isAlreadyExist = await checkExistingName("ProductSubCategory", req.body.name, res.locals.user.organization)

                if(isAlreadyExist){
                    createResponse(res, 409, { message : errorMessage.nameAlreadyExist})
                    return
                }
            }

            const category = await ProductCategory.findOne({_id : req.body.category});
            if(!category){
                createResponse(res, 404, { message: errorMessage.productCategoryNotFound})
                return
            }

            return next()
            
        } catch (error) {
            createResponse(res, 500, { error : error })
        }
    },
    smuCreate : async (req,res) => {
        try {
            if(!req.body.code){
                createResponse(res, 400, { message: errorMessage.fieldsRequired})
                return
            }

            const category = await ProductSubCategory.findOne({ code : req.body.code,category : req.body.category });
            let playload = {
                        category : req.body.category,
                        name : req.body.name,
                        code : req.body.code,
                        description : req.body.description ? req.body.description : null,
                        createdBy : req.body.createdBy,
                        organization : req.body.organizationId,
                    }
            let result;
            if(category){
                result = await ProductSubCategory.update(category._id, playload)

            }else{
                result = await ProductSubCategory.create(playload)
            }
            
            createResponse(res, 200, { response : result })
        } catch (error) {
            createResponse(res, 500, { error : error })
        }
    },
    create : async (req,res) => {
        try {
            const productSubCategory = await ProductSubCategory.create({
                category : req.body.category,
                name : req.body.name,
                description : req.body.description ? req.body.description : null,
                createdBy : res.locals.user._id,
                organization : res.locals.user.organization,

            })
            
            createResponse(res, 200, { response : {_id : productSubCategory._id } })
        } catch (error) {
            createResponse(res, 500, { error : error })
        }
    },
    update : async (req, res) => {
        try {
            const productSubCategory = await ProductSubCategory.findOne({
                _id : req.params.productSubCategoryId
            })

            if(!productSubCategory){
                createResponse(res, 404 , { message : errorMessage.productSubCategoryNotFound })
                return
            }

            let update = {}
            update.updatedBy = res.locals.user._id
            update.organization = res.locals.user.organization


            if(req.route.path === "/delete/:productSubCategoryId" && !productSubCategory.isDeleted){
                update.isDeleted = true
                await ProductSubCategory.update(productSubCategory._id, update)
                createResponse(res, 200)
                return
            }

            if(req.body.description && req.body.description !== productSubCategory.description){
                update.description = req.body.description
            }

            if(req.body.name && req.body.name !== productSubCategory.name){
                const isAlreadyExist = await checkExistingName("ProductSubCategory", req.body.name, res.locals.user.organization)

                if(isAlreadyExist){
                    createResponse(res, 409, { message : errorMessage.nameAlreadyExist})
                    return
                }
                update.name = req.body.name
            }

            if (req.body.category && req.body.category._id !== productSubCategory.category._id) {
                update.category = req.body.category
            }

            if(Object.keys(update).length > 0){
                await ProductSubCategory.update(productSubCategory._id, update)
            }

            createResponse(res, 200, { response: { _id: productSubCategory._id } })


        } catch (error) {
            createResponse(res, 500, { error : error })
            
        }
    },
    deleteMany: async (req, res) => {
        try {
            if(!Array.isArray(req.body.productSubCategories)){
                createResponse(res, 400)
                return
            }

            let productSubCategories = req.body.productSubCategories.map(x => { return { _id: x } })
        
            await ProductSubCategory.updateMany(
                { $or: productSubCategories },
                { $set: { isDeleted: true, updatedBy: res.locals.user._id } }
            )

            createResponse(res, 200);
    
        } catch (error) {
            createResponse(res, 500, { error: error });
        }
    }
}

module.exports = productSubCategoryController