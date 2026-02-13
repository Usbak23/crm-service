const ctrl = require("../controllers/role")
const { userAuth } = require('../middlewares/index')

module.exports = (express) => {
    const Router = express.Router()

    Router.use(userAuth)

    Router.route("/role/list").get(ctrl.list)
    Router.route("/role/all").get(ctrl.findAll)
    Router.route("/role/:roleId").get(ctrl.getById)
    Router.route("/role/create").post(ctrl.validateInput, ctrl.create)
    Router.route("/role/edit/:roleId").post(ctrl.validateInput, ctrl.update)
    Router.route("/role/delete/:roleId").post(ctrl.update)

    return Router
}