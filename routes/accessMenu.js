const ctrl = require("../controllers/accessMenu")
const { userAuth } = require('../middlewares/index')

module.exports = (express) => {
    const Router = express.Router()

    Router.use(userAuth)

    Router.route("/access-menus").get(ctrl.findAll)

    return Router
}