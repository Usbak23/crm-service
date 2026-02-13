module.exports = (query, search, owner) => {
  return [
    {
      '$unwind': {
        'path': '$opportunities',
        'preserveNullAndEmptyArrays': true
      }
    }, {
      '$match': {
        $and: [
          query,
          {
            $or: [
              { name: search },
              { "opportunities.name": search },
              { "opportunities.account.name": search },
              { "opportunities.owner.name": search },
              { "opportunities.opportunityType.name": search },
            ],
          }
        ],
      },
    }, {
      '$group': {
        '_id': '$_id',
        'totalOpportunity': {
          '$sum': 1
        },
        'totalRevenue': {
          '$sum': '$opportunities.revenue'
        },
        'name': {
          '$first': '$name'
        },
        'organization': {
          '$first': '$organization'
        },
        'year': {
          '$first': '$year'
        },
        'quarter': {
          '$first': '$quarter'
        },
        'opportunities': {
          '$push': '$opportunities'
        }
      }
    }, {
      '$sort': {
        'name': 1
      }
    }
  ]
}