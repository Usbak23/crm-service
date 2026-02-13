const ctrl = require("../controllers/group")
const { userAuth } = require('../middlewares/index')

module.exports = (express) => {
    const Router = express.Router()

    Router.use(userAuth)

    Router.route("/group/list").get(ctrl.list)
    Router.route("/group/all").get(ctrl.findAll)
    Router.route("/group/:groupId").get(ctrl.getById)
    Router.route("/group/create").post(ctrl.validateInput, ctrl.create)
    Router.route("/group/edit/:groupId").post(ctrl.validateInput, ctrl.update)
    Router.route("/group/delete/:groupId").post(ctrl.update)

    return Router
}