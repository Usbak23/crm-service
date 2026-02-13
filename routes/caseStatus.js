const ctrl = require("../controllers/caseStatus")
const { userAuth } = require('../middlewares/index')

module.exports = (express) => {
    const Router = express.Router()   

    Router.use(userAuth)

    Router.route('/case-status').get(ctrl.list)

        
    return Router
}
