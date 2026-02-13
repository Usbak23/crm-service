const ProductCategory = require("../models/productCategory")
const ProductSubCategory = require("../models/productSubCategory")

const { createResponse } = require("../helpers/httpResponse");
const { getUserData, getUserList } = require("../helpers/getDataFromMainApp");

const config = require("../config");

const errorMessage = require("../errorMessage")

const checkExistingName = require("../helpers/checkExistingName")



const productCategoryController = {

    smuCreate : async (req,res) => {
        try {
            if(!req.body.code){
                createResponse(res, 400, { message: errorMessage.fieldsRequired})
                return
            }

            const category = await ProductCategory.findOne({ code : req.body.code });
            let playload = {
                        name : req.body.name,
                        code : req.body.code,
                        description : req.body.description ? req.body.description : null,
                        createdBy : req.body.createdBy,
                        organization : req.body.organizationId,
                    }
            let result;
            if(category){
                result = await ProductCategory.update(category._id, playload)

            }else{
                result = await ProductCategory.create(playload)
            }
            
            createResponse(res, 200, { response : result })
        } catch (error) {
            createResponse(res, 500, { error : error })
        }
    },
    list : async (req, res) => {
        try {
            
            let productCategories = await ProductCategory.search({
                search: req.query.search,
                page: req.query.page ? req.query.page : 1,
                limit: req.query.limit ? req.query.limit : 10,
                sortBy: req.query.sortBy,
                organization : res.locals.user.organization,
                createdBy: req.query.createdBy,
            })

            const ownerIds = productCategories.docs.map(x => x.createdBy)
    
            const getOwners = await getUserList({
                userIds : ownerIds
            })
    
            let owners = getOwners.response.reduce((acc, val) => {
                return {...acc,[val._id]: val}
            }, {})
    
            productCategories.docs = productCategories.docs.map(x => {
                return {
                    _id : x._id,
                    name : x.name,
                    description : x.description, 
                    createdBy : owners[x.createdBy] ? owners[x.createdBy] : null
                }
            })

            createResponse(res, 200, { response : productCategories })


        } catch (error) {
            console.log(error)
            createResponse(res, 500, { error : error })
            
        }

    },
    findAll : async (req, res) => {
        try {
            const productCategories = await ProductCategory.findAllSearch({
                organization : res.locals.user.organization,
                search : req.query.search
            });

            const ownerIds = productCategories.map(productCategory => productCategory.createdBy)
    
            const getOwners = await getUserList({
                userIds : ownerIds
            })
    
            let owners = getOwners.response.reduce((acc, val) => {
                return {...acc,[val._id]: val}
            }, {})

            productCategories.forEach(productCategory => {
                productCategory.createdBy = owners[productCategory.createdBy] ? owners[productCategory.createdBy] : null
            })

            createResponse(res, 200, { response : productCategories })
            
        } catch (error) {
            createResponse(res, 500, { error : error })
        }
    },
    getById : async (req, res) => {
        try {
            const productCategory = await ProductCategory.findOne({
                _id : req.params.productCategoryId
            })

            if(!productCategory){
                createResponse(res, 404 , { message : errorMessage.productCategoryNotFound })
                return
            }

            let productSubCategories = await ProductSubCategory.findAll({
                organization : res.locals.user.organization,
                category : productCategory._id
            })

            if(productSubCategories.length > 0){
                productSubCategories = productSubCategories.map( x => {
                    let {createdBy, ...data} = x
                    return data
                })
            }

            productCategory.subCategories = productSubCategories

            let owner = await getUserData({
                userId: productCategory.createdBy
            })

            productCategory.createdBy = {
                _id: owner.response._id,
                name: owner.response.name
            }

            createResponse(res, 200, { response : productCategory })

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
                const isAlreadyExist = await checkExistingName("ProductCategory", req.body.name, res.locals.user.organization)

                if(isAlreadyExist){
                    createResponse(res, 409, { message : errorMessage.nameAlreadyExist})
                    return
                }
            }

            return next()
            
        } catch (error) {
            createResponse(res, 500, { error : error })
        }
    },
    create : async (req,res) => {
        try {
            const productCategory = await ProductCategory.create({
                name : req.body.name,
                description : req.body.description ? req.body.description : null,
                createdBy : res.locals.user._id,
                organization : res.locals.user.organization,
            })
            
            createResponse(res, 200, { response : {_id : productCategory._id } })
        } catch (error) {
            createResponse(res, 500, { error : error })
        }
    },
    update : async (req, res) => {
        try {
            const productCategory = await ProductCategory.findOne({
                _id : req.params.productCategoryId
            })

            if(!productCategory){
                createResponse(res, 404 , { message : errorMessage.productCategoryNotFound })
                return
            }

            let update = {}
            update.updatedBy = res.locals.user._id
            update.organization = res.locals.user.organization


            if(req.route.path === "/delete/:productCategoryId" && !productCategory.isDeleted){
                update.isDeleted = true
                await ProductCategory.update(productCategory._id, update)
                createResponse(res, 200)
                return
            }

            if(req.body.description !== productCategory.description){
                update.description = req.body.description
            }
            if(req.body.name && req.body.name !== productCategory.name){
                const isAlreadyExist = await checkExistingName("ProductCategory", req.body.name, res.locals.user.organization)
                
                if(isAlreadyExist){
                    createResponse(res, 409, { message : errorMessage.nameAlreadyExist})
                    return
                }
                
                update.name = req.body.name
            }

            if(Object.keys(update).length > 0){
                await ProductCategory.update(productCategory._id, update)
            }

            createResponse(res, 200, { response: { _id: productCategory._id } })


        } catch (error) {
            createResponse(res, 500, { error : error })
            
        }
    },
    deleteMany: async (req, res) => {
        try {
            if(!Array.isArray(req.body.productCategories)){
                createResponse(res, 400)
                return
            }

            let productCategories = req.body.productCategories.map(x => { return { _id: x } })
        
            await ProductCategory.updateMany(
                { $or: productCategories },
                { $set: { isDeleted: true, updatedBy: res.locals.user._id } }
            )

            createResponse(res, 200);
    
        } catch (error) {
            createResponse(res, 500, { error: error });
        }
    },
}

module.exports = productCategoryController