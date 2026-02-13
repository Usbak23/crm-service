const ctrl = require("../controllers/city")
const { userAuth } = require('../middlewares/index')

module.exports = (express) => {
    const Router = express.Router()

    Router.use(userAuth)

    Router.route("/cities").get(ctrl.findAll)

    return Router
}