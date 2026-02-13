const ctrl = require("../controllers/sector")
const { userAuth } = require('../middlewares/index')

module.exports = (express) => {
    const Router = express.Router()

    Router.use(userAuth)

    Router.route("/sector/list").get(ctrl.list)
    Router.route("/sector/all").get(ctrl.findAll)
    Router.route("/sector/:sectorId").get(ctrl.getById)
    Router.route("/sector/create").post(ctrl.validateInput, ctrl.create)
    Router.route("/sector/edit/:sectorId").post(ctrl.validateInput, ctrl.update)
    Router.route("/sector/delete/:sectorId").post(ctrl.update)

    return Router
}