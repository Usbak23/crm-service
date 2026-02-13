// const getUserAccess = require("./helpers/getUserAccess")("60b9f74014efee1dc05e5881", "Lead") // Id Eko
const getUserAccess = require("../helpers/getUserAccess")
const { createResponse } = require("../helpers/httpResponse");
const errorMessage = require("../errorMessage")



const userAccessMiddleware = {
  userAccess: function(menu) {
    return async (req, res, next) => {
        try {
            const userAccess = await getUserAccess(res.locals.user._id, menu);
            if(!userAccess){
                createResponse(res, 403, { message : errorMessage.notAuthorizedMenu} )
                return
            }
            res.locals.userAccess = userAccess
            return next();
        } catch (err) {
            createResponse(res, 500, { error: err });
        }
      }
    }
    
};

module.exports = userAccessMiddleware;
