const ctrl = require("../controllers/opportunityLostReason")
const { userAuth } = require('../middlewares/index')

module.exports = (express) => {
    const Router = express.Router()   

    Router.use(userAuth)

    Router.route("/opportunity-lost-reasons").get(ctrl.findAll)
    
    return Router
}
