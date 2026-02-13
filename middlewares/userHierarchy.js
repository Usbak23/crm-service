const { getUserHierarchy, getManager } = require("../helpers/getUserHierarchy");

const userHierrachyMiddleware = {
  userHierarchy: async (req, res, next) => {
    try {
      const userHierarchy = await getUserHierarchy(res.locals.user._id);
      res.locals.userStaffs = userHierarchy;
      return next();
    } catch (err) {
      createResponse(res, 500, {
        message: { id: "error" },
      });
    }
  },
  userManager: async (req, res, next) => {
    try {
      const userManager = await getManager({ user: res.locals.user._id });
      res.locals.user.manager = userManager;
      return next();
    } catch (err) {
      createResponse(res, 500, {
        message: { id: "error" },
      });
    }
  },
};

module.exports = userHierrachyMiddleware;
