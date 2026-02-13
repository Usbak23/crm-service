const ctrl = require("../controllers/leadUnqualifiedReason")
const { userAuth } = require('../middlewares/index')

module.exports = (express) => {
    const Router = express.Router()   

    Router.use(userAuth)

    Router.route("/lead-unqualified-reasons").get(ctrl.findAll)
    
    return Router
}