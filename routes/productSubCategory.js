const ctrl = require("../controllers/productSubCategory")
const { userAuth } = require('../middlewares/index')

module.exports = (express) => {
    const Router = express.Router()

    Router.use(userAuth)

    Router.route("/list").get(ctrl.list)
    Router.route("/all").get(ctrl.findAll)
    Router.route("/:productSubCategoryId").get(ctrl.getById)
    Router.route("/create").post(ctrl.validateInput, ctrl.create)
    Router.route("/edit/:productSubCategoryId").post(ctrl.validateInput, ctrl.update)
    Router.route("/delete/:productSubCategoryId").post(ctrl.update)
    Router.route("/delete-many").post(ctrl.deleteMany)

    return Router
}