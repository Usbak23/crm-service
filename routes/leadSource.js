const ctrl = require("../controllers/leadSource")
const { userAuth } = require('../middlewares/index')

module.exports = (express) => {
    const Router = express.Router()

    Router.use(userAuth)

    Router.route("/lead-sources").get(ctrl.findAll)

    return Router
}