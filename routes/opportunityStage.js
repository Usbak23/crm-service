const ctrl = require("../controllers/opportunityStage")
const { userAuth } = require('../middlewares/index')

module.exports = (express) => {
    const Router = express.Router()   

    Router.use(userAuth)

    Router.route("/opportunity-stages").get(ctrl.findAll)
    
    return Router
}
