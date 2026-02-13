const ctrl = require("../controllers/accountType")
const { userAuth } = require('../middlewares/index')

module.exports = (express) => {
    const Router = express.Router()

    Router.use(userAuth)

    Router.route('/account-types').get(ctrl.findAll)
    
    return Router
}