const ctrl = require("../controllers/leadStatus")
const { userAuth } = require('../middlewares/index')

module.exports = (express) => {
    const Router = express.Router()

    Router.use(userAuth)

    Router.route("/lead-statuses").get(ctrl.findAll)

    return Router
}