const { getUserList } = require("./getDataFromMainApp");

const changeDashboardData = (opportunities) => {
  //get all total revenue
  let totalRevenue = opportunities
    .map((x) => x.totalRevenue)
    .reduce((acc, val) => acc + val, 0);

  //get all total opportunity
  let totalOpportunity = opportunities
    .map((x) => x.totalOpportunity)
    .reduce((acc, val) => acc + val, 0);

  let stages = opportunities.map((x) => {
    return {
      _id: x.stages[0]._id,
      name: x.stages[0].name,
      totalRevenue: x.totalRevenue,
    };
  });

  let data = {
    year: opportunities[0].year,
    totalOpportunity,
    totalRevenue,
    stages,
    organization: opportunities[0]._id.organization,
  };

  return data;
};

const getOwners = async (ownerIds = []) => {
  try {
    let getOwners = await getUserList({
      userIds: ownerIds,
    });
    let owners = getOwners.response.reduce((acc, val) => {
      return { ...acc, [val._id]: val };
    }, {});
    return owners;
  } catch (error) {
    return error;
  }
};

const changeReportData = async (data) => {
  try {
    //collect all owner id
    let ownerIds = [];
   
    for (let x of data) {
      for (let y of x.opportunities) {
        ownerIds.push(y.owner);
      }
    }

    let owners = await getOwners(ownerIds);

    let result = data.map((x) => {
      let objData = {
        name: x._id.stage.name,
        totalOpportunity: x.totalOpportunity,
        totalRevenue: x.totalRevenue,
        organization: x._id.organization,
        opportunities: x.opportunities.map((y) => {
          return {
            _id: y._id,
            name: y.name,
            account: y.account,
            estimationDate: y.estimationDate,
            revenue: y.revenue,
            owner: owners[y.owner],
            opportunityType: y.type
          };
        }),
      };

      if (x._id.hasOwnProperty('year')) {
        objData.year = x._id.year
      }

      if (x._id.hasOwnProperty('quarter')) {
        objData.quarter = x._id.quarter
      }

      return objData
    });
    return result;
  } catch (error) {
    return error;
  }
};

module.exports = {
  changeDashboardData,
  changeReportData
};