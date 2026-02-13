const exportToCsv = require("../modules/exportToCsv")

module.exports = (opportunities = []) => {
  return new Promise (async (resolve, reject) => {
    try {
      let fields = [
        {
          label: "Opportunity Name",
          value: "name"
        },
        {
          label: "Account Name",
          value: "account.name"
        },
        {
          label: "Contact Name",
          value: "contacts"
        },
        {
          label: "Closing Date",
          value: "closingDate"
        },
        {
          label: "Actual Revenue",
          value: "actualRevenue"
        },
        {
          label: "Stage",
          value: "stage.name"
        },
        {
          label: "Close Status",
          value: "closeStatus"
        },
        {
          label: "Owner",
          value: "owner.name"
        }
      ]
      const csv = await exportToCsv({
        fields, dataToParse: opportunities
      })

      resolve(csv)
    } catch (error) {
      reject(error)
    }
  })
}