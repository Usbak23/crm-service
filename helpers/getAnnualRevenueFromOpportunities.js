const Account = require("../models/account");
const Opportunity = require("../models/opportunity");

let opportunityClosedStageId = "60581ef11abb4503f0ea3965";

const getAnnualRevenue = (accountId, organizationId) => {
  return new Promise(async (resolve, reject) => {
    try {
      let account = await Account.findOne({
        _id: accountId,
      });

      let opportunities = await Opportunity.findAll({
        account: account._id,
        stage: opportunityClosedStageId,
        closeStatus: "won",
        organization : organizationId
      });

      let totalActualRevenue = opportunities
        .map((x) => x.actualRevenue)
        .reduce((acc, val) => acc + val, 0);

      account = await Account.update(account._id, {
        annualRevenue: totalActualRevenue,
      });

      resolve(account._id);
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = getAnnualRevenue;
