const ctrl = require("../controllers/organizationMember")
const { userAuth } = require('../middlewares/index')

module.exports = (express) => {
    const Router = express.Router()   

    Router.use(userAuth)

    Router.route("/owners").get(ctrl.findAll)
    
    return Router
}