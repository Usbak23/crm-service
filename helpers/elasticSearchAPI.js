const config = require("../config");
const searchClient = require("@elastic/app-search-node/lib/client");

const client = new searchClient(config.elasticApiKey, config.elasticBaseUrl);

const AppSearchClient = require("@elastic/app-search-node");
const baseUrlFn = () => config.elasticBaseUrl;
const appClient = new AppSearchClient(
  undefined,
  config.elasticApiKey,
  baseUrlFn
);

const elasticSearchAPI = {
  search: (engineName, options) => {
    return new Promise(async (resolve, reject) => {
      try {
        // PAGE
        const searchOptions = {
          query: options.query || "",
          page: {
            current: options.page ? options.page : 1,
            size: options.limit ? parseInt(options.limit) : 10,
          },
        };
        // SORT
        if (options.sort) {
          let sort = options.sort;
          let order = "asc";
          if (sort.startsWith("-")) {
            sort = sort.substring(1);
            order = "desc";
          }
          searchOptions.sort = [{ [sort]: order }];
        }
        // FILTER
        if (options.filters.length) {
          searchOptions.filters = {
            all: options.filters,
          };
        }
        // REQUEST
        let documents = () => {
          return client
            .post(
              `engines/${encodeURIComponent(engineName)}/search`,
              searchOptions
            )
            .then((documents) => {
              return documents;
            });
        };

        // COLLECTING
        documents()
          .then((data) => {
            let results = data.results;

            // REMOVE RAW FIELD
            for (i = 0; i <= results.length; i++) {
              object = results[i];
              for (var key in object) {
                if (object.hasOwnProperty(key)) {
                  object[key] = object[key].raw;
                }
              }
            }

            // COLLECTIONG RESPON
            let documents = {
              docs: results,
              totalDocs: data.meta.page.total_results,
              limit: data.meta.page.size,
              totalPages: data.meta.page.total_pages,
              page: data.meta.page.current,
              pagingCounter: null,
              hasPrevPage: false,
              hasNextPage: false,
              prevPage: null,
              nextPage: null,
            };

            // PAGINATION RESPON
            documents.pagingCounter =
              (documents.page - 1) * documents.limit + 1;
            if (documents.page > 1) {
              documents.hasPrevPage = true;
              documents.prevPage = documents.page - 1;
            }
            if (documents.page < documents.totalPages) {
              documents.hasNextPage = true;
              documents.nextPage = documents.page + 1;
            }

            resolve(documents);
          })
          .catch((err) => reject(err));
      } catch (error) {
        reject(error);
      }
    });
  },

  create: (engineName, documents) => {
    return new Promise(async (resolve, reject) => {
      try {
        appClient
          .indexDocuments(engineName, documents)
          .then((data) => {
            resolve(data);
          })
          .catch((err) => {
            console.log(err);
            reject(err);
          });
      } catch (error) {
        reject(error);
      }
    });
  },

  update: (engineName, documents) => {
    return new Promise(async (resolve, reject) => {
      try {
        appClient
          .updateDocuments(engineName, documents)
          .then((data) => {
            resolve(data);
          })
          .catch((err) => {
            console.log(err);
            reject(err);
          });
      } catch (error) {
        reject(error);
      }
    });
  },

  delete: (engineName, documentIds) => {
    return new Promise(async (resolve, reject) => {
      try {
        appClient
          .destroyDocuments(engineName, documentIds)
          .then((data) => {
            resolve(data);
          })
          .catch((err) => {
            console.log(err);
            reject(err);
          });
      } catch (error) {
        reject(error);
      }
    });
  },
};

module.exports = elasticSearchAPI;
