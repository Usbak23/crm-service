const ctrl = require("../controllers/quoteStatus")
const { userAuth } = require('../middlewares/index')

module.exports = (express) => {
    const Router = express.Router()

    Router.use(userAuth)

    Router.route("/quote-statuses").get(ctrl.findAll)

    return Router
}