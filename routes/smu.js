const ctrlAccount = require("../controllers/account")
const ctrlContact = require("../controllers/contact")
const ctrlQuote = require("../controllers/quote")
const ctrlProductCategory = require("../controllers/productCategory")
const ctrlProductSubCategory = require("../controllers/productSubCategory")
const ctrlProduct = require("../controllers/product")


const { userAuthWithKey } = require("../middlewares/index");

module.exports = (express) => {
    const Router = express.Router()
    
    Router.use(userAuthWithKey);

    Router.route('/subcategory').post(ctrlProductSubCategory.smuCreate)
    Router.route('/category').post(ctrlProductCategory.smuCreate)
    Router.route('/product').post(ctrlProduct.smuCreate)
    Router.route('/product/stock').post(ctrlProduct.smuUpdateStock)
    Router.route('/account/:accountId').get(ctrlAccount.getById)
    Router.route('/contact/:contactId').get(ctrlContact.getById)
    Router.route('/quote/:quoteId').get(ctrlQuote.getById)



    return Router
}