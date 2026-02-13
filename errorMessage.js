const dynamicErrorMessage = {
  subjectNotFound: (subject) => {
    return {
      id: `${subject} tidak ditemukan`,
      en: `${subject} not found`,
    };
  },
  invalidId: (subject) => {
    return {
      in: `Id ${subject} tidak valid`,
      en: `Invalid ${subject} Id`,
    };
  },

  alreadyExists: (subject) => {
    return {
      id: `${subject} sudah ada/tersedia`,
      en: `${subject} already exists`,
    };
  },
};

const errorMessage = {
  fieldsRequired: (fields = []) => {
    return { id: `${fields} - wajib diisi`, en: `${fields} - are required` };
  },
  fieldsToSort: (fields = []) => {
    return {
      id: `SortBy yang tersedia: ${fields}`,
      en: `Available sortBy: ${fields}`,
    };
  },

  nameAlreadyExist: dynamicErrorMessage.alreadyExists("Name"),
  notMembership: {
    id: "Organisasi tidak memiliki membership",
    en: "Your organization doesn't have a membership",
  },
  // middlewares/userAuth
  notSignedIn: { id: "Anda belum melakukan sign-in", en: "Not yet sign-in" },
  notRegistered: {
    id: "Email anda tidak terdaftar. Silahkan melakukan pendaftaran terlebih dahulu.",
    en: "Email not registered",
  },
  notVerified: {
    id: "Email anda belum terverifikasi",
    en: "Email not verified",
  },
  notOrganization: {
    id: "Anda tidak berada dalam organization",
    en: "User not an organization member",
  },
  notAuthorizedMenu: {
    id: "Anda tidak dapat mengakses menu ini",
    en: "You cant access this menu",
  },
  userInAnotherOrganization: {
    id: "User telah terdaftar atau telah berada dalam organisasi lain",
    en: "User is already registered or being a member of another organization",
  },

  //task
  taskNotFound: dynamicErrorMessage.subjectNotFound("Task"),
  assignedToRequired: {
    id: "Assigned To wajib diisi",
    en: "Assigned To is required",
  },
  assignedToNotFound: dynamicErrorMessage.subjectNotFound("Assigned To"),
  invalidStatus: {
    id: "Status task yang valid adalah open atau complete",
    en: "Valid status is open and complete",
  },
  moduleNotFound: dynamicErrorMessage.subjectNotFound("Module"),

  invalidType: (modules = []) => {
    return {
      id: `Tipe task yang valid: ${modules}`,
      en: `Valid task type: ${modules}`,
    };
  },

  //province
  idCountryNotValid: dynamicErrorMessage.invalidId("Country"),

  //account
  accountNotFound: dynamicErrorMessage.subjectNotFound("Account"),
  ownerNotFound: dynamicErrorMessage.subjectNotFound("Owner"),
  invalidPhoneNumber: {
    id: "Nomor handphone tidak valid",
    en: "Invalid phone number",
  },
  invalidTotalEmployees: {
    id: "Jumlah employee harus lebih besar dari 0",
    en: "Total employees must be more than 0",
  },

  //city
  idProvinceNotValid: dynamicErrorMessage.invalidId("Province"),
  idCityNotValid: dynamicErrorMessage.invalidId("City"),

  //contact
  contactNotFound: dynamicErrorMessage.subjectNotFound("Contact"),
  invalidAccountId: dynamicErrorMessage.invalidId("Account"),

  //lead
  leadNotFound: dynamicErrorMessage.subjectNotFound("Lead"),
  unqualifiedReasonNotFound: dynamicErrorMessage.subjectNotFound("Reason"),

  //lead status history
  leadStatusHistoryNotFound:
    dynamicErrorMessage.subjectNotFound("Status History"),

  logoNotFound: dynamicErrorMessage.subjectNotFound("Logo"),
  watermarkNotFound: dynamicErrorMessage.subjectNotFound("Watermark"),
  headerFooterNotFound: dynamicErrorMessage.subjectNotFound("Header-Footer"),

  //opportunity
  opportunityNotFound: dynamicErrorMessage.subjectNotFound("Opportunity"),
  fileNotFound: dynamicErrorMessage.subjectNotFound("File"),
  filenameAlreadyExists: dynamicErrorMessage.alreadyExists("Filename"),
  typeNotFound: dynamicErrorMessage.subjectNotFound("Opportunity Type"),
  stageNotFound: dynamicErrorMessage.subjectNotFound("Opportunity Stage"),
  contactNotRelatedAccount: {
    id: "Contact tidak relasi dengan account",
    en: "Contact not registered on account",
  },
  invalidEstimatedRevenue: {
    id: "Estimated Revenue harus lebih dari 0",
    en: "Estimated revenue must be greater than 0",
  },
  productOutOfStock: { id: "Stok produk habis", en: "Product out of stock" },

  //product
  codeAlreadyExist: dynamicErrorMessage.alreadyExists("Code"),
  productNotFound: dynamicErrorMessage.subjectNotFound("Product"),
  categoryNotFound: dynamicErrorMessage.subjectNotFound("Category"),
  subCategoryNotFound: dynamicErrorMessage.subjectNotFound("SubCategory"),
  userNotFound: dynamicErrorMessage.subjectNotFound("User"),
  productNameAlreadyExist: dynamicErrorMessage.alreadyExists("Product Name"),

  //product subCategory
  productCategoryNotFound: dynamicErrorMessage.subjectNotFound("Category"),
  productSubCategoryNotFound:
    dynamicErrorMessage.subjectNotFound("SubCategory"),
  productSubCategoryNameAlreadyExist:
    dynamicErrorMessage.alreadyExists("Sub Category Name"),
  productCategoryNameAlreadyExist:
    dynamicErrorMessage.alreadyExists("Category Name"),

  //case
  caseNotFound: { id: "Case tidak ditemukan" },

  //quote
  quoteNotFound: { id: "Quote tidak ditemukan" },

  //role
  roleNotFound: dynamicErrorMessage.subjectNotFound("Role"),

  //group
  groupNotFound: dynamicErrorMessage.subjectNotFound("Group"),

  //area
  areaNotFound: dynamicErrorMessage.subjectNotFound("Area"),
  areaNameAlreadyExist: dynamicErrorMessage.alreadyExists("Area Name"),
  sectorNameAlreadyExist: dynamicErrorMessage.alreadyExists("Sector Name"),

  //case master
  caseOriginNotFound: dynamicErrorMessage.subjectNotFound("Case Origin"),
  casePriorityNotFound: dynamicErrorMessage.subjectNotFound("Case Priority"),
  caseReasonNotFound: dynamicErrorMessage.subjectNotFound("Case Reason"),
  caseStatusNotFound: dynamicErrorMessage.subjectNotFound("Case Status"),
  caseTypeNotFound: dynamicErrorMessage.subjectNotFound("Case Type"),

  //access type
  idAccessMenuNotValid: dynamicErrorMessage.invalidId("Access Menu"),

  //sector
  sectorNotFound: dynamicErrorMessage.subjectNotFound("Sector"),
  cantDeleteSectorOrArea: {
    en: "Warning. This item cannot be deleted from the Areas/Sectors section because it still has some contain data. Please delete all related data to that Area/Sector",
    id: "Peringatan. Tidak bisa menghapus area/sector karena masih terdapat data. Mohon hapus data terkait dahulu",
  },

  //uploadFile
  invalidFileSize: {
    id: "Ukuran file melebihi 1 MB",
    en: "Maximum file size exceeded 1 MB",
  },
  invalidFileFormat: {
    id: "Format file harus pdf/png/jpg/jpeg",
    en: "File format must be pdf/png/jpg/jpeg only",
  },
  invalidLogoSize: {
    id: "Ukuran file melebihi 0.12 MB",
    en: "Maximum file size exceeded 0.12 MB",
  },
  invalidLogoFormat: {
    id: "Format file harus png/jpg/jpeg",
    en: "File format must be png/jpg/jpeg only",
  },

  invalidWatermarkSize: {
    id: "Ukuran file melebihi 0.12 MB",
    en: "Maximum file size exceeded 0.12 MB",
  },
  invalidWatermarkFormat: {
    id: "Format file harus png/jpg/jpeg",
    en: "File format must be png/jpg/jpeg only",
  },
  userAlreadyOnboarding: {
    en: "User already onboarding",
    id: "User sudah melakukan onboarding",
  },
  userAlreadyRegister: {
    en: "User already register",
    id: "User sudah melakukan register",
  },
  emailAlreadyExist: dynamicErrorMessage.alreadyExists("Email"),
  userQuotaExceed: {
    en: "Maximum users exceeded",
    id: "Jumlah user sudah melebihi batas",
  },
  expiredMembership: {
    en: "Your membership has expired",
    id: "Membership Anda sudah habis",
  },
  userAlreadyConfirm: {
    en: "User already confirm",
    id: "User telah konfirmasi",
  },
  descriptionLength: {
    en: "Description length must be less than 300 words",
    id: "Panjang deskripsi maksimal 300 kata",
  }
};

module.exports = errorMessage;
