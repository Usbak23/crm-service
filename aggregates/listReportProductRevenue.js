module.exports = (query,search) => {
  return [
    {
      '$unwind': {
        'path': '$products',
        'preserveNullAndEmptyArrays': true
      }
    }, {
      '$unwind': {
        'path': '$products.opportunities',
        'preserveNullAndEmptyArrays': true
      }
    }, {
      '$match': {
        '$and': [
          query,
          {
            '$or': [
              {
                'products.opportunities.name': search
              }, {
                'products.product.name': search
              }, {
                'products.opportunities.account.name': search
              }
            ]
          }
        ]
      }
    }, {
      '$group': {
        '_id': '$_id',
        'totalRecords': {
          '$sum': 1
        },
        'totalRevenue': {
          '$sum': '$products.opportunities.revenue'
        },
        'organization': {
          '$first': '$organization'
        },
        'year': {
          '$first': '$year'
        },
        'month': {
          '$first': '$month'
        },
        'opportunities': {
          '$push': {
            '_id': '$products.opportunities._id',
            'name': '$products.opportunities.name',
            'account': '$products.opportunities.account',
            'product': '$products.product',
            'revenue': '$products.opportunities.revenue',
            'qty': '$products.opportunities.qty',
            'closedDate': '$products.opportunities.closedDate'
          }
        }
      }
    }
  ]
}