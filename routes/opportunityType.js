const ctrl = require("../controllers/opportunityType")
const { userAuth } = require('../middlewares/index')

module.exports = (express) => {
    const Router = express.Router()   

    Router.use(userAuth)

    Router.route("/opportunity-types").get(ctrl.findAll)
    
    return Router
}
