const exportToCsv = require("../modules/exportToCsv");

const salesLeaderboardExport = (listSalesLeaderboard = []) => {
  return new Promise(async (resolve, reject) => {
    try {
      let fields = [
        { label: "Owner", value: "Owner" },
        { label: "Total Revenue", value: "TotalRevenue" },
        { label: "Type", value: "Type" },
        { label: "Opportunity Name", value: "OpportunityName" },
        { label: "Account Name", value: "AccountName" },
        { label: "Closed Date", value: "ClosedDate" },
        { label: "Revenue", value: "Revenue" },
      ];
      const csv = await exportToCsv({
        fields,
        dataToParse: listSalesLeaderboard,
      });

      resolve(csv);
    } catch (error) {
      reject(error);
    }
  });
};

const salesPipelineExport = (listSalesPipeline = []) => {
  return new Promise(async (resolve, reject) => {
    try {
      let fields = [
        { label: "Stage", value: "name" },
        { label: "Owner", value: "owner" },
        { label: "Total Revenue", value: "totalRevenue" },
        { label: "Total Opportunity", value: "totalOpportunity" },
        { label: "Type", value: "type" },
        { label: "Opportunity Name", value: "opportunityName" },
        { label: "Account Name", value: "accountName" },
        { label: "Estimation Date", value: "estimationDate" },
        { label: "Revenue", value: "revenue" },
      ];
      const csv = await exportToCsv({
        fields,
        dataToParse: listSalesPipeline,
      });

      resolve(csv);
    } catch (error) {
      reject(error);
    }
  });
};

const forecastRevenueExport = (listForecastRevenue = []) => {
  return new Promise(async (resolve, reject) => {
    try {
      let fields = [
        { label: "Month-Year", value: "date" },
        { label: "Total Opportunity", value: "totalOpportunity" },
        { label: "Total Revenue", value: "totalRevenue" },
        { label: "Opportunity Name", value: "opportunityName" },
        { label: "Account Name", value: "accountName" },
        { label: "Stage Name", value: "stageName" },
        { label: "Revenue", value: "revenue" },
        { label: "Owner", value: "owner" },
      ];
      const csv = await exportToCsv({
        fields,
        dataToParse: listForecastRevenue,
      });

      resolve(csv);
    } catch (error) {
      reject(error);
    }
  });
};

const leadSalesRepExport = (leadSalesRep = []) => {
  return new Promise(async (resolve, reject) => {
    try {
      let fields = [
        { label: "Owner", value: "Owner" },
        { label: "Total Leads", value: "TotalLeads" },
        { label: "Name", value: "LeadName" },
        { label: "Company Name", value: "CompanyName" },
        { label: "Title", value: "Title" },
        { label: "Phone", value: "Phone" },
        { label: "Email", value: "Email" },
      ];
      const csv = await exportToCsv({
        fields,
        dataToParse: leadSalesRep,
      });

      resolve(csv);
    } catch (error) {
      reject(error);
    }
  });
};

const productRevenueExport = (productRevenue = []) => {
  return new Promise(async (resolve, reject) => {
    try {
      let fields = [
        { label: "Month", value: "month" },
        { label: "Product Name", value: "productName" },
        { label: "Opportunity Name", value: "opportunityName" },
        { label: "Account Name", value: "accountName" },
        { label: "Revenue", value: "revenue" },
        { label: "Quantity", value: "qty" },
      ];

      const csv = await exportToCsv({
        fields,
        dataToParse: productRevenue,
      });

      resolve(csv);
    } catch (error) {
      reject(error);
    }
  });
};

const leadPipelineExport = (leadPipeline = []) => {
  return new Promise(async (resolve, reject) => {
    try {
      let fields = [
        { label: "Status", value: "status" },
        { label: "Name", value: "name" },
        { label: "Title", value: "title" },
        { label: "Company Name", value: "companyName" },
        { label: "Phone", value: "phone" },
        { label: "Email", value: "email" },
        { label: "Lead Owner", value: "leadOwner" },
      ];
      const csv = await exportToCsv({
        fields,
        dataToParse: leadPipeline,
      });

      resolve(csv);
    } catch (error) {
      reject(error);
    }
  });
};

const salesPipelineRepExport = (listSalesPipelineRep = []) => {
  return new Promise(async (resolve, reject) => {
    try {
      let fields = [
        { label: "Owner", value: "Owner" },
        { label: "Total Opportunity", value: "TotalOpportunity" },
        { label: "Total Revenue", value: "TotalRevenue" },
        { label: "Stage", value: "Stage" },
        { label: "Opportunity Name", value: "OpportunityName" },
        { label: "Account Name", value: "AccountName" },
        { label: "Closed Date", value: "ClosedDate" },
        { label: "Revenue", value: "Revenue" },
      ];
      const csv = await exportToCsv({
        fields,
        dataToParse: listSalesPipelineRep,
      });

      resolve(csv);
    } catch (error) {
      reject(error);
    }
  });
};

const leadSourceExport = (leadSource = []) => {
  return new Promise(async (resolve, reject) => {
    try {
      let fields = [
        { label: "Source", value: "source" },
        { label: "Name", value: "name" },
        { label: "Title", value: "title" },
        { label: "Company Name", value: "companyName" },
        { label: "Phone", value: "phone" },
        { label: "Email", value: "email" },
        { label: "Lead Status", value: "leadStatus" },
        { label: "Lead Owner", value: "leadOwner" },
      ];
      const csv = await exportToCsv({
        fields,
        dataToParse: leadSource,
      });

      resolve(csv);
    } catch (error) {
      reject(error);
    }
  });
};


module.exports = {
  salesLeaderboardExport,
  salesPipelineExport,
  forecastRevenueExport,
  leadSalesRepExport,
  productRevenueExport,
  leadPipelineExport,
  salesPipelineRepExport,
  leadSourceExport
};
