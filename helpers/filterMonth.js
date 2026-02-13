const filterQuarter = (quarter) => {
  switch (quarter) {
    case "first":
      return { $gte: 1, $lt: 4 };

    case "second":
      return { $gte: 4, $lt: 7 };

    case "third":
      return { $gte: 7, $lt: 10 };

    case "fourth":
      return { $gte: 10, $lt: 13 };

    default:
      return { $gte: 1, $lt: 13 };
  }
};

const filterSemester = (semester) => {
  switch (semester) {
    case "first":
      return { $gte: 1, $lt: 7 };

    case "second":
      return { $gte: 7, $lt: 13 };

    default:
      return { $gte: 1, $lt: 13 };
  }
};

const filterMonth = (query = {}) => {

  if (query.startMonth || query.endMonth) {
    return {
      $gte: parseInt(query.startMonth) || 1,
      $lte: parseInt(query.endMonth) || 12,
    };
  } else if (query.quarter) {
    return filterQuarter(query.quarter);
  } else if (query.semester) {
    return filterSemester(query.semester);
  }
};

module.exports = filterMonth