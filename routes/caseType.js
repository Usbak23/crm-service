const ctrl = require("../controllers/caseType")
const { userAuth } = require('../middlewares/index')

module.exports = (express) => {
    const Router = express.Router()   

    Router.use(userAuth)

    Router.route('/case-types').get(ctrl.list)
        
    return Router
}
