const Opportunity = require("../models/opportunity"); 
const OpportunityProduct = require("../models/opportunityProduct");
const Quote = require("../models/quote");
const QuoteProduct = require("../models/quoteProduct");
const Product = require("../models/product");
const ObjectId = require("mongoose").Types.ObjectId;
const errorMessage = require("../errorMessage");


const getAnnualRevenue = require("../helpers/getAnnualRevenueFromOpportunities");
const getTotalPrice = require("../helpers/calculateTotalPriceProduct");



const getActualRevenue = (actualRevenue, { discount, tax }) => {
    let ammount = {
      actualRevenue: actualRevenue ? actualRevenue : 0,
      taxAmmount: 0,
      totalPrice: 0,
      grandTotal: 0,
    };
  
    ammount.totalPrice = ammount.actualRevenue - discount;
    ammount.taxAmmount = tax ? (tax / 100) * ammount.totalPrice : 0;
    ammount.grandTotal = ammount.totalPrice + ammount.taxAmmount;
  
    return ammount;
  };
  


const triggerQuoteManageProducts = async (quoteId, requestedProducts, res) => {
    
    let resp = {}
    if (!ObjectId.isValid(quoteId)) {
      resp.code = 400
      return resp;
    }

    const quote = await Quote.findOne({ _id: quoteId });
    if (!quote){
      resp.code = 404
      resp.message = errorMessage.quoteNotFound
      return resp;
    }

    if (!requestedProducts) {
      resp.code = 404
      resp.message = errorMessage.productNotFound
      return resp;
    }
      
      
    let quoteProducts = await QuoteProduct.findAll({
      quote: quoteId,
      isDeleted: false,
    });

    const arrayAdd = requestedProducts.filter(
      (elem) => !quoteProducts.some(({ product }) => product._id == elem._id)
    );

    let arrayUpdate = requestedProducts.filter((elem) =>
      quoteProducts.find(({ product }) => product._id == elem._id)
    );

    let arrayDelete = quoteProducts.filter(
      ({ product }) =>
        !requestedProducts.find((elem) => product._id == elem._id)
    );
    

    /** INSERT */
    const newProducts = [];
    for (const product of arrayAdd) {
      const existingProduct = await Product.findOne({ _id: product._id });
      let totalPrice = 0;
      if(existingProduct){
        totalPrice = getTotalPrice({
          ...product,
          listPrice: existingProduct.price,
        });
      }
      

      if (!existingProduct) {
        resp.code = 404
        resp.message = errorMessage.productNotFound
        return resp;
      }

      let quoteProduct = {
        quote: quoteId,
        product: product._id,
        qty: product.qty,
        listPrice: existingProduct.listPrice || 0,
        discount: product.discount || 0,
        salesPrice: product.salesPrice || 0,
        totalPrice: totalPrice,
      };

      newProducts.push(quoteProduct);
    }
    await QuoteProduct.createMany(newProducts);

    /** UPDATE */
    arrayUpdate.forEach(async (element) => {
      let updateQuote = quoteProducts.find(
        ({ product }) => product._id == element._id
      );

      const totalPrice = getTotalPrice({
        ...element,
        listPrice: element.listPrice,
      });

      updateQuote.qty = element.qty;
      updateQuote.salesPrice = element.salesPrice;
      updateQuote.listPrice = element.listPrice;
      updateQuote.discount = element.discount;
      updateQuote.totalPrice = totalPrice;

      await QuoteProduct.update(updateQuote._id, updateQuote);
    });

    /** DELETE */
    arrayDelete = arrayDelete.map((x) => {
      return { _id: x._id };
    });
    if (arrayDelete.length > 0) {
      await QuoteProduct.updateMany(
        { $or: arrayDelete },
        { $set: { isDeleted: true, updatedBy: res.locals.user._id } }
      );
    }

    quoteProducts = await QuoteProduct.findAll({
      quote: quoteId,
      isDeleted: false,
    });

    let actual = quoteProducts.reduce(
      (n, { totalPrice }) => n + totalPrice,
      0
    );
    let ammount = getActualRevenue(actual, {
      discount: quote.discount || 0,
      tax: quote.tax || 0,
    });

    await Quote.update(quoteId, {
      totalPrice: ammount.totalPrice,
      grandTotal: ammount.grandTotal,
    });

    await Opportunity.update(quote.opportunity, {
      actualRevenue: ammount.totalPrice,
    });



    return;

}




const triggerOppoutunityManageProducts = async (opportunityId, requestedProducts, res) => {
    let resp = {}
  
      if (!ObjectId.isValid(opportunityId)) {
        resp.code = 400
        return resp;
      }



  
      const opportunity = await Opportunity.findOne({ _id: opportunityId });
      if (!opportunity){
        resp.code = 404
        resp.message = errorMessage.opportunityNotFound
        return resp;
      }
  
      const outStockProducts = [];
      const updateQuery = [];
      let deletedProducts = [];
  
      let opportunityProducts = await OpportunityProduct.findAll({
        opportunity: opportunityId,
      });
  
      if (opportunityProducts.length > 0) {
        for (const opportunityProduct of opportunityProducts) {
          let getIndex = requestedProducts.findIndex(
            (x) => x._id == opportunityProduct.product._id
          );
          if (getIndex > -1) {
            if (requestedProducts[getIndex].qty != opportunityProduct.qty) {
              const product = await Product.findOne({
                _id: requestedProducts[getIndex]._id,
              });
  
              // if (requestedProducts[getIndex].qty > opportunityProduct.qty) {
              //   if (product.stock < requestedProducts[getIndex].qty) {
              //     outStockProducts.push(requestedProducts);
                  
              //     resp.code = 404
              //     resp.message = errorMessage.productOutOfStock
              //     resp.response = outStockProducts
              //     return resp;
              //   }
  
              //   await Product.updateOne(product._id, {
              //     $inc: {
              //       stock: -(
              //         requestedProducts[getIndex].qty - opportunityProduct.qty
              //       ),
              //     },
              //   });
              // }
  
              // if (requestedProducts[getIndex].qty < opportunityProduct.qty) {
              //   await Product.updateOne(product._id, {
              //     $inc: {
              //       stock:
              //         opportunityProduct.qty - requestedProducts[getIndex].qty,
              //     },
              //   });
              // }
              const query = {
                updateOne: {
                  filter: {
                    opportunity: opportunityId,
                    product: requestedProducts[getIndex]._id,
                    isDeleted:false
                  },
                  update: { $set: { qty: requestedProducts[getIndex].qty } },
                },
              };
  
              updateQuery.push(query);
            }

  
            //edit discount or sales price
            if (
              requestedProducts[getIndex].salesPrice !==
                opportunityProduct.salesPrice ||
              requestedProducts[getIndex].discount !==
                opportunityProduct.discount
            ) {
              const newTotalPrice = getTotalPrice({
                ...requestedProducts[getIndex],
                listPrice: opportunityProduct.listPrice,
              });
  
              await OpportunityProduct.updateOne(
                { _id: opportunityProduct._id },
                {
                  totalPrice: newTotalPrice,
                  salesPrice: requestedProducts[getIndex].salesPrice,
                  discount: requestedProducts[getIndex].discount,
                }
              );
            }
            requestedProducts.splice(getIndex, 1);
          } else {
            deletedProducts.push({
              _id: opportunityProduct._id,
              productId: opportunityProduct.product._id,
              qty: opportunityProduct.qty,
            });
          }
        }
      }

      if (requestedProducts.length > 0) {
        const insertedData = [];
  
        for (const requestProduct of requestedProducts) {
          const product = await Product.findOne({ _id: requestProduct._id });
          // if (product.stock < requestProduct.qty) {
          //   outStockProducts.push(requestProduct);
           
          //   resp.code = 404
          //   resp.message = errorMessage.productOutOfStock
          //   resp.response = outStockProducts
          //   return resp;
          // }
  
          let insertedProduct = {
            opportunity: opportunityId,
            product: requestProduct._id,
            qty: requestProduct.qty,
            discount: requestProduct.discount || 0,
            listPrice: product.price,
          };

  
          if (requestProduct.salesPrice) {
            insertedProduct.salesPrice = requestProduct.salesPrice;
          }
  
          insertedProduct.totalPrice = getTotalPrice({
            ...requestProduct,
            listPrice: product.price,
          });
          insertedData.push(insertedProduct);
  
          // await Product.updateOne(requestProduct._id, {
          //   $inc: { stock: -requestProduct.qty },
          // });
        }
  
        await OpportunityProduct.createMany(insertedData);
      }
  
      if (updateQuery.length > 0) {
        await OpportunityProduct.bulkWrite(updateQuery);
      }
  
      if (deletedProducts.length > 0) {
        // for (const deletedProduct of deletedProducts) {
        //   await Product.updateOne(deletedProduct.productId, {
        //     $inc: { stock: deletedProduct.qty },
        //   });
        // }
  
        deletedProducts = deletedProducts.map((val) => {
          delete val["productId"];
          delete val["qty"];
          return val;
        });
  
        await OpportunityProduct.updateMany(
          { $or: deletedProducts },
          { $set: { isDeleted: true, updatedBy: res.locals.user._id } }
        );
      }
  
      opportunityProducts = await OpportunityProduct.findAll({
        opportunity: opportunityId,
      });

      let totalactualRevenue = 0;
      for (const oppoProduct of opportunityProducts) {
          oppoProduct.totalPrice = getTotalPrice(oppoProduct);
          totalactualRevenue += oppoProduct.totalPrice
          await OpportunityProduct.updateOne(oppoProduct._id, oppoProduct)

      }

      // let actualRevenue = opportunityProducts
      //   .map((x) => x.totalPrice)
      //   .reduce((acc, val) => acc + val, 0);
      let actualRevenue = totalactualRevenue;

      await Opportunity.update(opportunityId, {
        actualRevenue,
      });
  
      await getAnnualRevenue(
        opportunity.account._id,
        res.locals.user.organization
      );
  
      return;
  }
  

  module.exports = {
      triggerOppoutunityManageProducts,
      triggerQuoteManageProducts
  }