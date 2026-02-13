const getAreasAndSectors = require("../helpers/getAreasAndSectorsByUser");
const { createResponse } = require("../helpers/httpResponse");


const userAreasAndSectorsMiddleware = {
  userAreasAndSectors: async (req, res, next) => {
    try {
      const {sectors, areas} = await getAreasAndSectors(res.locals.user._id);
      res.locals.sectors = sectors;
      res.locals.areas = areas;
      return next();
    } catch (err) {
      createResponse(res, 500, { error: err });
    }
  },
};

module.exports = userAreasAndSectorsMiddleware;
