const ctrl = require("../controllers/caseOrigin")
const { userAuth } = require('../middlewares/index')

module.exports = (express) => {
    const Router = express.Router()   

    Router.use(userAuth)

    Router.route('/case-origins').get(ctrl.list)

        
    return Router
}
