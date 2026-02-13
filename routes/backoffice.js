const ctrlBackoffice = require("../controllers/backoffice")

const { userAuthWithKey } = require("../middlewares/index");

module.exports = (express) => {
    const Router = express.Router()
    
    Router.use(userAuthWithKey);

    Router.route('/update/user-access').post(ctrlBackoffice.updateUserAccess)

    return Router
}