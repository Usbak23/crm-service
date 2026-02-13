const ctrl = require("../controllers/leadRating")
const { userAuth } = require('../middlewares/index')

module.exports = (express) => {
    const Router = express.Router()

    Router.use(userAuth)

    Router.route("/lead-ratings").get(ctrl.findAll)

    return Router
}