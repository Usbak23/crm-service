const User = require("../models/user")


const getUserAccess = (userId, menu) => {
    return new Promise (async (resolve,reject) => {
        try {
            const user = await User.findOne({ 
                user: userId
            })

            const accessMenus = user.role && user.role.accessMenus && user.role.accessMenus.CRM
            
            const getMenuAccess = accessMenus.find(x => (x.accessMenu.name ||  x.accessMenu._id ) == menu)
            if(!getMenuAccess){
                resolve()
            }
    
            resolve(getMenuAccess.accessTypes)
    
        } catch (error) {
            reject(error)
        }
    })
} 

module.exports = getUserAccess