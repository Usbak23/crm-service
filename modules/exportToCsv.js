
const { Parser } = require('json2csv');

module.exports = (params = {} ) => {
  return new Promise (async (resolve, reject) => {
    try {
      const json2csvParser = new Parser({fields:params.fields});
      const csv = json2csvParser.parse(params.dataToParse)
      resolve(csv)
    } catch (error) {
      reject(error)
    }
  })
}