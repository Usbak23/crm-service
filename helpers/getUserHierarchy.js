const mongoose = require("mongoose");
const User = require("../models/user");

const getUserHierarchy = async (userId) => {
  try {
    let allUsers = [];

    let users = await User.findAll();

    for (const user of users) {
      if (user.manager == userId) {
        allUsers.push(user);
      }
    }

    if (allUsers.length == 0) {
      allUsers.push(new mongoose.Types.ObjectId(userId));
      return allUsers; //get user list langsung
    }

    const allStaff = await getStaff(allUsers, users);
    if (allStaff.length > 0) {
      allUsers = [...allUsers, ...allStaff];
    }

    allUsers = allUsers.map((x) => x.user);
    allUsers.push(new mongoose.Types.ObjectId(userId));

    return allUsers;
  } catch (error) {
    return error;
  }
};

const getStaff = async (managers = [], users = []) => {
  let staff = [];
  for (const manager of managers) {
    for (const user of users) {
      if (user.manager == manager.user.toString()) {
        staff.push(user);
      }
    }
  }

  if (staff.length == 0) return [];

  const allChilds = [...staff, ...(await getStaff(staff, users))];

  return allChilds;
};

const getManager = async (user) => {
  let result = await User.findManager(user);

  return result.manager;
};

module.exports = { getUserHierarchy, getManager };
