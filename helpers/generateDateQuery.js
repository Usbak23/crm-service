
const moment = require("moment")

const quarterYear = {
  first: {
    start: 0,
    end: 2,
  },
  second: {
    start: 3,
    end: 5,
  },
  third: {
    start: 6,
    end: 8,
  },
  fourth: {
    start: 9,
    end: 11,
  },
}

const getStartDate = (month,year) => {
  return moment(year,"YYYY").month(month).startOf('month')
}

const getEndDate = (month,year) => {
  return moment(year,"YYYY").month(month).endOf('month')
}

const generateQuarterQuery = (year, quarter) => {
  return {
    startDate: getStartDate(quarterYear[quarter].start,year).toDate(),
    endDate: getEndDate(quarterYear[quarter].end,year).toDate()
  }
}

const generateDateQuery = (year, quarter) => {
  
  year = parseInt(year)

  if (year > 0 && !quarter) {
    return {
      $gte: moment(year,"YYYY").startOf('year').toDate(),
      $lte: moment(year,"YYYY").endOf('year').toDate()
    }
  }
  
  let yearNow = moment().year()
  year = year ? year : yearNow

  let { startDate, endDate } = generateQuarterQuery(year, quarter) 

  return {
    $gte: startDate,
    $lte: endDate
  }
}

module.exports = {
  generateDateQuery
}