const Sector = require("../models/sector");
const Group = require("../models/group");

//check before delete area => sector & group
//return true if there is data related
const checkRelatedToArea = async (areaId, organizationId) => {
  let countSectors = await Sector.countDocuments({
    area: areaId,
    organization: organizationId,
  });

  let countGroups = await Group.countDocuments({
    "area.areas": areaId,
    organization: organizationId,
  });
  return countSectors > 0 || countGroups > 0;
};

//check before delete sector => group
const checkRelatedToSector = async (sectorId, organizationId) => {
  let countGroups = await Group.countDocuments({
    "sector.sectors": sectorId,
    organization: organizationId,
  });

  return countGroups > 0;
};

module.exports = {
  checkRelatedToArea,
  checkRelatedToSector,
};
