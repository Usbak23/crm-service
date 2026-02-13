const ctrl = require("../controllers/area")
const { userAuth } = require('../middlewares/index')

module.exports = (express) => {
    const Router = express.Router()

    Router.use(userAuth)

    Router.route("/area/list").get(ctrl.list)
    Router.route("/area/all").get(ctrl.findAll)
    Router.route("/area/:areaId").get(ctrl.getById)
    Router.route("/area/create").post(ctrl.validateInput, ctrl.create)
    Router.route("/area/edit/:areaId").post(ctrl.validateInput, ctrl.update)
    Router.route("/area/delete/:areaId").post(ctrl.update)

    return Router
}