const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const mongoosePaginate = require("mongoose-paginate-v2");

const reportForecastRevenueSchema = new Schema(
  {
    organization: Schema.Types.ObjectId,
    date: { type: Date },
    totalOpportunity: { type: Number, default: 0 },
    totalRevenue: { type: Number, default: 0 },
    opportunities: [
      {
        _id: { type: Schema.Types.ObjectId },
        name: { type: String },
        account: {
          _id: { type: Schema.Types.ObjectId },
          name: { type: String },
        },
        stage: {
          _id: { type: Schema.Types.ObjectId },
          name: { type: String },
        },
        owner: {
          _id: { type: Schema.Types.ObjectId },
          name: { type: String },
        },
        revenue: { type: Number, default: 0 },
      },
    ],
  },
  {
    collection: "report_forecast_revenue"
  }
);

reportForecastRevenueSchema.plugin(idValidator);
reportForecastRevenueSchema.plugin(aggregatePaginate);
reportForecastRevenueSchema.plugin(mongoosePaginate);

mongoose.model("ReportForecastRevenue", reportForecastRevenueSchema);

const ReportForecastRevenue = mongoose.model("ReportForecastRevenue");

const ReportForecastRevenueQuery = {
  search: async (opts = {}) => {
    let search = typeof opts.search === "string" ? opts.search : "";
    search = new RegExp(search, "i");

    let paginateOptions = {
      page: opts.page ? opts.page : 1,
      limit: opts.limit ?  opts.limit : 12,
      sort: opts.sortBy || "date",
    };

    let query = [];
    query.push( { organization : new mongoose.Types.ObjectId(opts.organization) })

    if (opts.owner) { 
      query.push( { "opportunities.owner._id" : new mongoose.Types.ObjectId(opts.owner) })}

    let expressions = []


    const quarter = {
      "first" : { startMonth : 1, endMonth : 3},
      "second" : { startMonth : 4, endMonth : 6},
      "third" : { startMonth : 7, endMonth : 8},
      "fourth" : { startMonth : 9, endMonth : 12},
    }

    if (opts.quarter) {
      expressions.push({'$gte': [ {'$month': '$date'}, quarter[opts.quarter].startMonth ] })
      expressions.push({'$lte': [ {'$month': '$date'}, quarter[opts.quarter].endMonth ] })
    }

    if (opts.year) {
      expressions.push({'$eq': [ { '$year': '$date' }, opts.year ] })

    }

  let owner = new mongoose.Types.ObjectId(opts.owner);

    query.push({
      $or: [
        { "opportunities.name": search },
        { "opportunities.account.name": search },
        { "opportunities.stage.name" : search },
        { "opportunities.owner.name": search },
      ],
    })
    
    const aggregate = ReportForecastRevenue.aggregate([
      {
        '$unwind': {
          'path': '$opportunities', 
          'preserveNullAndEmptyArrays': true
        }
      },
      {
        $match : { $and : query , $expr : { $and : expressions}}
      },
      {
        '$group': {
          '_id': '$_id', 
          'totalOpportunity': {
            '$sum': 1
          }, 
          'totalRevenue': {
            '$sum': '$opportunities.revenue'
          }, 
          'opportunities': {
            '$push': '$opportunities'
          }, 
          'date': {
            '$first': '$date'
          }
        }
      },
      {
        $project : {
          date : { '$dateToString': { 'format': '%Y-%m', 'date': '$date' } },
          totalOpportunity : 1, 
          totalRevenue : 1,
          opportunities : 1
        }
      }
    ])

    const reportForecastRevenue = await ReportForecastRevenue.aggregatePaginate(aggregate, paginateOptions)

    return reportForecastRevenue
  },
  createMany: async (params = {}) => {
    return await ReportForecastRevenue.insertMany(params);
  },
  deleteMany: async (params = {}) => {
    return await ReportForecastRevenue.deleteMany(params);
  },
  export: async (opts = {}) => {
    const sortOptions = {
      date : 1
    }
    let query = [];

    const quarter = {
      "first" : { startMonth : 1, endMonth : 3},
      "second" : { startMonth : 4, endMonth : 6},
      "third" : { startMonth : 7, endMonth : 8},
      "fourth" : { startMonth : 9, endMonth : 12},
    }

    if (opts.quarter) {
      query.push({'$expr' : {'$gte': [ {'$month': '$date'}, quarter[opts.quarter].startMonth ] }})
      query.push({'$expr' : {'$lte': [ {'$month': '$date'}, quarter[opts.quarter].endMonth ] } })
    }

    if (opts.year) {
      query.push({'$expr': {'$eq': [ { '$year': '$date' }, opts.year ] } })

    }

    query.push({ organization : new mongoose.Types.ObjectId(opts.organization)})

    return await ReportForecastRevenue.aggregate([
      {
          '$match': { $and : query }
      }, {
          '$unwind': {
              'path': '$opportunities', 
              'preserveNullAndEmptyArrays': true
          }
      }, {
          '$project': {
              '_id': 0, 
              'date' : { $dateToString: { format: "%m-%Y", date: "$date" } },
              'owner': '$opportunities.owner.name', 
              'totalRevenue': '$totalRevenue', 
              'totalOpportunity': '$totalOpportunity', 
              'stageName' : '$opportunities.stage.name',
              'opportunityName': '$opportunities.name', 
              'accountName': '$opportunities.account.name', 
              'revenue': '$opportunities.revenue'
          }
      }, {
        '$sort' : sortOptions
      }
  ]);
  },
};

module.exports = ReportForecastRevenueQuery;
