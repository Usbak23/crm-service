const mongoose = require('mongoose');
const Account = require("../models/account");
const Contact = require("../models/contact")
const Opportunity = require("../models/opportunity")
const OpportunityContact = require("../models/opportunityContact")
const defaultStage = { id : "60581ef11abb4503f0ea3961" , name : "Qualified"}


// const convert = (lead = {}, owner) => {
//   return new Promise (async (resolve, reject) => {
//     const session = await mongoose.startSession();
//     session.startTransaction();
//     try {
//       //create account
//       let newAccount = await Account.create({
//         name: lead.accountName,
//         phone: lead.phone,
//         totalEmployees: lead.totalEmployees,
//         industry: lead.industry,
//         owner: owner,
//         officeCountry: lead.country,
//         officeProvince: lead.province,
//         officeCity: lead.city,
//         officePostalCode: lead.postalCode,
//         officeStreet: lead.street,
//         createdBy: owner,
//         updatedBy: owner
//       }, session)
//       // .session(session);
//       //create contact

//       let newContact = await Contact.create({
//         name: lead.contactName,
//         account: newAccount._id,
//         owner: owner,
//         createdBy: owner,
//         updatedBy: owner
//       }, session)
//       // .session(session)
//       // commit the changes if everything was successful
//       await session.commitTransaction();
      
//       resolve({
//         contact: newContact._id,
//         account: newAccount._id
//       })
//     } catch (error) {
// // if anything fails above just rollback the changes here

//     // this will rollback any changes made in the database
//     await session.abortTransaction();
//       reject(error)
//     } finally {
// // ending the session
// session.endSession();
//     }
//   })
// }

const convert = (lead = {}, owner, organization, areas = [], sectors = []) => {
  return new Promise (async (resolve, reject) => {
    try {

      //create account
      let newAccount = await Account.create({
        name: lead.accountName,
        phone: lead.phone,
        totalEmployees: lead.totalEmployees,
        industry: lead.industry,
        owner: owner,
        officeCountry: lead.country,
        officeProvince: lead.province,
        officeCity: lead.city,
        officePostalCode: lead.postalCode,
        officeStreet: lead.street,
        createdBy: owner,
        updatedBy: owner,
        organization: organization,
        areas: areas,
        sectors: sectors
      })

      if (newAccount) {

        let newContact = await Contact.create({
          name: lead.contactName,
          account: newAccount._id,
          owner: owner,
          createdBy: owner,
          updatedBy: owner,
          country: lead.country,
          province: lead.province,
          city: lead.city,
          postalCode: lead.postalCode,
          street: lead.street,
          email: lead.email, 
          phone: lead.phone, 
          title: lead.title, 
          organization: organization,
          areas: areas,
          sectors: sectors
        })

        if(lead.opportunityName){
          let newOpportunity = await Opportunity.create({
            name: lead.opportunityName,
            account: newAccount._id,
            source: lead.source,
            estimationDate: lead.estimationDate,
            stage : lead.stage ? lead.stage : defaultStage.id,
            owner : owner,
            organization: organization,
            areas: areas,
            sectors: sectors
          });

          await OpportunityContact.create({
            opportunity : newOpportunity._id,
            contact : newContact
          })
          
          resolve({
            contact: newContact._id,
            account: newAccount._id,
            opportunity: newOpportunity._id,
          });
          return
        }
        
        resolve({
          contact: newContact._id,
          account: newAccount._id
        })
      }

      
    } catch (error) {
      reject(error)
    }
  })
}

module.exports = convert