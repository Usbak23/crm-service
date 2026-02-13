const ctrl = require("../controllers/province")
const { userAuth } = require('../middlewares/index')

module.exports = (express) => {
    const Router = express.Router()

    Router.use(userAuth)

    Router.route("/provinces").get(ctrl.findAll)

    return Router
}