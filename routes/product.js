const ctrl = require("../controllers/product")
const { userAuth, userAreasAndSectors } = require('../middlewares/index')

module.exports = (express) => {
    const Router = express.Router()

    Router.use(userAuth)


    Router.route("/list").get(ctrl.list)
    Router.route("/all").get(ctrl.findAll)
    Router.route("/:productId").get(ctrl.getById)
    Router.route("/create").post(userAreasAndSectors, ctrl.validateInput, ctrl.create)
    Router.route("/edit/:productId").post(ctrl.validateInput, ctrl.update)
    Router.route("/product-description/:productId").post(ctrl.updateProductDescription);
    Router.route("/delete/:productId").post(ctrl.update)
    Router.route("/delete-many").post(ctrl.deleteMany)
    Router.route("/change-owner").post(ctrl.changeOwner)

    return Router
}