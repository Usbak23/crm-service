const User = require("../models/user")
const Area = require("../models/area")
const Sector = require("../models/sector")

module.exports = (userId) => {
  return new Promise (async (resolve,reject) => {
    try {
      let user = await User.findOne({ user: userId })
      if (!user || !user.groups) {
        resolve({
          areas: [],
          sectors: []
        })
      }      

      let areas = []
      let sectors = []
      
      user.groups.forEach(group => {
        areas.push(...group.area.areas)
        sectors.push(...group.sector.sectors)
      })

      let allArea = await Area.findAll({_id: {$in: areas }})
      let areaIds = allArea.map(x => x._id)

      let allSector = await Sector.findAll({_id: {$in: sectors }})
      let sectorIds = allSector.map(x => x._id)

      resolve({
        areas: areaIds,
        sectors: sectorIds
      })

    } catch (error) {
      reject(error)
    }
  })
}
