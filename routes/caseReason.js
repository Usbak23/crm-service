const ctrl = require("../controllers/caseReason")
const { userAuth } = require('../middlewares/index')

module.exports = (express) => {
    const Router = express.Router()   

    Router.use(userAuth)

    Router.route('/case-reasons').get(ctrl.list)

        
    return Router
}
