const ctrl = require("../controllers/accessType")
const { userAuth } = require('../middlewares/index')

module.exports = (express) => {
    const Router = express.Router()

    Router.use(userAuth)

    Router.route("/access-types").get(ctrl.findAll)

    return Router
}