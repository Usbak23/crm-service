const Lead = require("../models/lead");
const Account = require("../models/account");
const Contact = require("../models/contact");
const Opportunity = require("../models/opportunity");
const Case = require("../models/case");
const Task = require("../models/task");
const Product = require("../models/product");

const Area = require("../models/area");
const Sector = require("../models/sector");

let Model = {
  Lead: Lead,
  Account: Account,
  Contact: Contact,
  Opportunity: Opportunity,
  Case: Case,
  Task: Task,
  Product: Product,
};

const checkAreaOrSectorUsed = (id, filterType) => {
  return new Promise(async (resolve, reject) => {
    try {
      let query = filterType === "areas" ? { areas: id } : { sectors: id };

      for (const x in Model) {
        let sum = await Model[x].countDocuments(query);
        if (sum) {
          resolve(true);
          return;
        }
      }

      resolve(false);
    } catch (error) {
      reject(error);
    }
  });
};

const checkAreaOrSectorUsedBulk = (filter = [], filterType) => {
  return new Promise(async (resolve, reject) => {
    try {
      let usedLocation = [];
      let notUsedLocation = [];
      for (const x of filter) {
        const isUsed = await checkAreaOrSectorUsed(x, filterType);
        if (isUsed) {
          usedLocation.push(x);
        } else {
          notUsedLocation.push(x)
        }
      }

      resolve({
        usedLocation: usedLocation,
        notUsedLocation: notUsedLocation,
      });
    } catch (error) {
      reject(error);
    }
  });
};

const updateManyAreasOrSectors = (locations = [], filterType) => {
  return new Promise(async (resolve, reject) => {
    try {
      let { usedLocation, notUsedLocation } = await checkAreaOrSectorUsedBulk(
        locations,
        filterType
      );

      let Location = {
        areas: Area,
        sectors: Sector,
      };

      let updatedUsedLocation = await Location[filterType].updateMany(
        { _id: { $in: usedLocation } },
        { isUsed: true }
      );
      let updatedNotUsedLocation = await Location[filterType].updateMany(
        { _id: { $in: notUsedLocation } },
        { isUsed: false }
      );

      resolve({
        updatedUsedLocation,
        updatedNotUsedLocation,
      });
    } catch (error) {
      reject(error);
    }
  });
};

const updateManyAreasAndSectorsForDelete = (params = {}) => {
  return new Promise(async (resolve, reject) => {
    try {
      let updatedAreas = await updateManyAreasOrSectors(params.areas, "areas");
      let updatedSectors = await updateManyAreasOrSectors(
        params.sectors,
        "sectors"
      );

      resolve({
        updatedAreas,
        updatedSectors,
      });
    } catch (error) {
      reject(error);
    }
  });
};

const updateManyAreasAndSectorsForCreate = (params = {}) => {
  return new Promise(async (resolve, reject) => {
    try {
      let updatedAreas = await Area.updateMany(
        { _id: { $in: params.areas } },
        { isUsed: true }
      );
      let updatedSectors = await Sector.updateMany(
        { _id: { $in: params.sectors } },
        { isUsed: true }
      );

      resolve({
        updatedAreas,
        updatedSectors,
      });
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = {
  updateManyAreasAndSectorsForDelete,
  updateManyAreasAndSectorsForCreate,
};
