const cors = require("cors");
const config = require("./config");

module.exports = (app, express) => {
  const BASE_URL = "/api/crm-server/web/";
  const Router = express.Router();

  // Master Routes
  const industryRoutes = require("./routes/industry")(express);
  const countryRoutes = require("./routes/country")(express);
  const provinceRoutes = require("./routes/province")(express);
  const cityRoutes = require("./routes/city")(express);
  const leadStatusRoutes = require("./routes/leadStatus")(express);
  const leadRatingRoutes = require("./routes/leadRating")(express);
  const leadSourceRoutes = require("./routes/leadSource")(express);
  const accountTypeRoutes = require("./routes/accountType")(express);
  const organizationMemberRoutes = require("./routes/organizationMember")(
    express
  );
  const opportunityStageRoutes = require("./routes/opportunityStage")(express);
  const opportunityTypeRoutes = require("./routes/opportunityType")(express);
  const opportunityLostReasonRoutes = require("./routes/opportunityLostReason")(
    express
  );
  const caseOrigins = require("./routes/caseOrigin")(express);
  const casePriorities = require("./routes/casePriority")(express);
  const caseReasons = require("./routes/caseReason")(express);
  const caseStatus = require("./routes/caseStatus")(express);
  const caseTypes = require("./routes/caseType")(express);
  const leadUnqualifiedReasonRoutes = require("./routes/leadUnqualifiedReason")(
    express
  );
  const quoteStatusRoutes = require("./routes/quoteStatus")(express);

  const dashboardRoutes = require("./routes/dashboard")(express);
  const reportRoutes = require("./routes/report")(express);
  const customerSegmentsRoutes = require("./routes/customerSegments")(express);

  const registrationCrmRoutes = require("./routes/registrationCrm")(express);
  const quotationTemplateRoutes = require("./routes/quotationTemplate")(
    express
  );

  // Lead Routes
  const leadRoutes = require("./routes/lead")(express);

  // Account Routes
  const accountRoutes = require("./routes/account")(express);

  // Task Routes
  const taskRoutes = require("./routes/task")(express);

  // Comment Routes
  const commentRoutes = require("./routes/comment")(express);

  // Contact Routes
  const contactRoutes = require("./routes/contact")(express);

  // Opportunity Routes
  const opportunityRoutes = require("./routes/opportunity")(express);

  // Case Routes
  const caseRoutes = require("./routes/case")(express);

  // Product Category Routes
  const productCategoryRoutes = require("./routes/productCategory")(express);

  // Product Sub Category Routes
  const productSubCategoryRoutes = require("./routes/productSubCategory")(
    express
  );

  // Product Routes
  const productRoutes = require("./routes/product")(express);

  // Elastic Routes
  const elasticRoutes = require("./routes/elastic")(express);

  // Team Management Routes
  const areaRoutes = require("./routes/area")(express);
  const sectorRoutes = require("./routes/sector")(express);
  const groupRoutes = require("./routes/group")(express);
  const roleRoutes = require("./routes/role")(express);
  const userRoutes = require("./routes/user")(express);
  const accessMenuRoutes = require("./routes/accessMenu")(express);
  const accessTypeRoutes = require("./routes/accessType")(express);

  // Quote Routes
  const quoteRoutes = require("./routes/quote")(express);

  // Approval Routes
  const approvalRoutes = require("./routes/approval")(express);


  const smuRoutes = require("./routes/smu")(express);

  // Back Office Integration Routes
  const backofficeRoutes = require("./routes/backoffice")(express);


  app.use(cors({ origin: config.appCors }));
  app.use(express.json());
  app.use(express.urlencoded({ extended: false }));

  Router.use(
    "/v0/master",
    countryRoutes,
    provinceRoutes,
    cityRoutes,
    leadStatusRoutes,
    leadRatingRoutes,
    leadSourceRoutes,
    industryRoutes,
    accountTypeRoutes,
    organizationMemberRoutes,
    opportunityStageRoutes,
    opportunityTypeRoutes,
    opportunityLostReasonRoutes,
    caseOrigins,
    casePriorities,
    caseReasons,
    caseStatus,
    caseTypes,
    leadUnqualifiedReasonRoutes,
    customerSegmentsRoutes,
    quoteStatusRoutes,
  );

  Router.use("/v0/lead", leadRoutes);
  Router.use("/v0/account", accountRoutes);
  Router.use("/v0/task", taskRoutes);
  Router.use("/v0/contact", contactRoutes);
  Router.use("/v0/opportunity", opportunityRoutes);
  Router.use("/v0/case", caseRoutes);
  Router.use("/v0/product-category", productCategoryRoutes);
  Router.use("/v0/product-sub-category", productSubCategoryRoutes);
  Router.use("/v0/elastic", elasticRoutes);
  Router.use("/v0/product", productRoutes);
  Router.use("/v0/quote", quoteRoutes);
  Router.use("/v0/comment", commentRoutes);

  Router.use(
    "/v0/team-management",
    areaRoutes,
    sectorRoutes,
    groupRoutes,
    roleRoutes,
    userRoutes,
    accessMenuRoutes,
    accessTypeRoutes,
    approvalRoutes
  );

  Router.use("/v0/dashboard", dashboardRoutes);
  Router.use("/v0/report", reportRoutes);

  Router.use("/v0/registration-crm", registrationCrmRoutes);
  Router.use("/v0/quotation-template", quotationTemplateRoutes);



  Router.use("/v0/smu", smuRoutes);

  Router.use("/v0/backoffice-integration", backofficeRoutes);


  Router.get("/health-check/ping", (req, res) => {
    res.send("PONG!");
  });



  app.use(BASE_URL, Router);
};
