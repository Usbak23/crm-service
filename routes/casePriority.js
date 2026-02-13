const ctrl = require("../controllers/casePriority")
const { userAuth } = require('../middlewares/index')

module.exports = (express) => {
    const Router = express.Router()   

    Router.use(userAuth)

    Router.route('/case-priorities').get(ctrl.list)

        
    return Router
}
