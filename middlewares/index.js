const { setLanguage } = require("./messageLanguage");
const { userAccess } = require("./userAccess");
const { userAreasAndSectors } = require("./userAreasAndSectors");
const { userAuth, nonMemberAuth, userAuthWithKey } = require("./userAuth");
const { userHierarchy } = require("./userHierarchy");
const { userMembership, userQuota } = require("./userMembership");

module.exports = {
  setLanguage,
  userAccess,
  userAreasAndSectors,
  userAuth,
  nonMemberAuth,
  userHierarchy,
  userQuota,
  userMembership,
  userAuthWithKey
}