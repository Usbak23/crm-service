const ctrl = require("../controllers/country")
const { userAuth } = require('../middlewares/index')

module.exports = (express) => {
    const Router = express.Router()

    Router.use(userAuth)

    Router.route("/countries").get(ctrl.findAll)

    return Router
}