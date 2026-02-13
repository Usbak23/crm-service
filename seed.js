const config = require("./config");
const seeder = require("mongoose-seed");

const countrySeed = require("./seed/country");
const provinceSeed = require("./seed/province");
const citySeed = require("./seed/city");
const industrySeed = require("./seed/industry");
const leadStatusSeed = require("./seed/leadStatus");
const leadRatingSeed = require("./seed/leadRating");
const leadSourceSeed = require("./seed/leadSource");
const accountTypeSeed = require("./seed/accountType");
const opportunityTypeSeed = require("./seed/opportunityType");
const opportunityStageSeed = require("./seed/opportunityStage");
const opportunityLostReasonSeed = require("./seed/opportunityLostReason");
const caseOriginSeed = require("./seed/caseOrigin");
const casePrioritySeed = require("./seed/casePriority");
const caseReasonSeed = require("./seed/caseReason");
const caseStatusSeed = require("./seed/caseStatus");
const caseTypeSeed = require("./seed/caseType");
const leadUnqualifiedReasonSeed = require("./seed/leadUnqualifiedReason");
const accessMenuSeed = require("./seed/accessMenu");
const accessTypeSeed = require("./seed/accessType");
const dashboardSeed = require("./seed/dashboard");
const customerSegmentsSeed = require("./seed/customerSegments");
const quoteStatusSeed = require("./seed/quoteStatus");

require("./models/province");
require("./models/city");
require("./models/country");
require("./models/industry");
require("./models/leadStatus");
require("./models/leadSource");
require("./models/leadRating");
require("./models/accountType");
require("./models/opportunityType");
require("./models/opportunityStage");
require("./models/opportunityLostReason");
require("./models/caseOrigin");
require("./models/casePriority");
require("./models/caseReason");
require("./models/caseStatus");
require("./models/caseType");
require("./models/leadUnqualifiedReason");
require("./models/accessMenu");
require("./models/accessType");
require("./models/dashboard");
require("./models/customerSegments");
require("./models/quoteStatus");

seeder.connect(config.mongoDbSeedUri, async () => {
  seeder.clearModels(["Industry"], () => {
    seeder.populateModels(industrySeed, () => {});
  });

  seeder.clearModels(["LeadSource"], () => {
    seeder.populateModels(leadSourceSeed, () => {});
  });

  seeder.clearModels(["LeadStatus"], () => {
    seeder.populateModels(leadStatusSeed, () => {});
  });

  seeder.clearModels(["LeadRating"], () => {
    seeder.populateModels(leadRatingSeed, () => {});
  });

  seeder.clearModels(["AccountType"], () => {
    seeder.populateModels(accountTypeSeed, () => {});
  });

  seeder.clearModels(["Country"], () => {
    setTimeout(() => {
      seeder.populateModels(countrySeed, () => {
        seeder.clearModels(["Province"], () => {
          setTimeout(() => {
            seeder.populateModels(provinceSeed, () => {
              seeder.clearModels(["City"], () => {
                setTimeout(() => {
                  seeder.populateModels(citySeed, () => {
                    seeder.clearModels(["AccessMenu"], () => {
                      setTimeout(() => {
                        seeder.populateModels(accessMenuSeed, () => {
                          seeder.clearModels(["AccessType"], () => {
                            setTimeout(() => {
                              seeder.populateModels(accessTypeSeed, () => {
                                seeder.disconnect();
                              });
                            }, 1000);
                          });
                        });
                      }, 1000);
                    });
                  });
                }, 1000);
              });
            });
          }, 1000);
        });
      });
    }, 1000);
  });

  seeder.clearModels(["OpportunityType"], () => {
    seeder.populateModels(opportunityTypeSeed, () => {});
  });

  seeder.clearModels(["OpportunityStage"], () => {
    seeder.populateModels(opportunityStageSeed, () => {});
  });

  seeder.clearModels(["OpportunityLostReason"], () => {
    seeder.populateModels(opportunityLostReasonSeed, () => {});
  });

  seeder.clearModels(["CaseOrigin"], () => {
    seeder.populateModels(caseOriginSeed, () => {});
  });

  seeder.clearModels(["CasePriority"], () => {
    seeder.populateModels(casePrioritySeed, () => {});
  });

  seeder.clearModels(["CaseReason"], () => {
    seeder.populateModels(caseReasonSeed, () => {});
  });

  seeder.clearModels(["CaseStatus"], () => {
    seeder.populateModels(caseStatusSeed, () => {});
  });

  seeder.clearModels(["CaseType"], () => {
    seeder.populateModels(caseTypeSeed, () => {});
  });

  seeder.clearModels(["LeadUnqualifiedReason"], () => {
    seeder.populateModels(leadUnqualifiedReasonSeed, () => {});
  });

  seeder.clearModels(["Dashboard"], () => {
    seeder.populateModels(dashboardSeed, () => {});
  });

  seeder.clearModels(["CustomerSegments"], () => {
    seeder.populateModels(customerSegmentsSeed, () => {});
  });

  seeder.clearModels(["QuoteStatus"], () => {
    seeder.populateModels(quoteStatusSeed, () => {});
  });
});
