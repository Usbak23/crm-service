const { createResponse } = require("../helpers/httpResponse");
const { search } = require("../helpers/elasticSearchAPI");

const errorMessage = {}

const elasicController = {
    arvisCRMLead: async (req, res) => {
        try {
            let paginateOptions = {
                search: req.query.search,
                page: req.query.page ? req.query.page : 1,
                limit: req.query.limit ? (req.query.limit > 50 ? 50 : req.query.limit) : 10,
                sort: req.query.sortBy || "-created_date",
                filters: [],
            };

            if (req.query.status) {
                paginateOptions.filters.push({ 'status_id': [req.query.status] })
            }

            if (req.query.rating) {
                paginateOptions.filters.push({ 'rating_id': [req.query.rating] })
            }

            let response = await search('arvis-crm-lead', paginateOptions);

            createResponse(res, 200, { response: response })
        } catch (error) {
            if (error.response && error.response.status === 404) {
                createResponse(res, error.response.data.code, { message: { id: error.response.data.message } })
                return
            } else {
                createResponse(res, 500, { error: error });
                return
            }
        }
    },

    arvisCRMAccount: async (req, res) => {
        try {
            let paginateOptions = {
                search: req.query.search,
                page: req.query.page ? req.query.page : 1,
                limit: req.query.limit ? (req.query.limit > 50 ? 50 : req.query.limit) : 10,
                sort: req.query.sortBy || "-created_date",
                filters: [],
            };

            if (req.query.type) {
                paginateOptions.filters.push({ 'type_id': [req.query.type] })
            }

            let response = await search('arvis-crm-account', paginateOptions);

            createResponse(res, 200, { response: response })
        } catch (error) {
            if (error.response && error.response.status === 404) {
                createResponse(res, error.response.data.code, { message: { id: error.response.data.message } })
                return
            } else {
                createResponse(res, 500, { error: error });
                return
            }
        }
    },

    arvisCRMContact: async (req, res) => {
        try {
            let paginateOptions = {
                search: req.query.search,
                page: req.query.page ? req.query.page : 1,
                limit: req.query.limit ? (req.query.limit > 50 ? 50 : req.query.limit) : 10,
                sort: req.query.sortBy || "-account_name",
                filters: [],
            };

            let response = await search('arvis-crm-contact', paginateOptions);

            createResponse(res, 200, { response: response })
        } catch (error) {
            if (error.response && error.response.status === 404) {
                createResponse(res, error.response.data.code, { message: { id: error.response.data.message } })
                return
            } else {
                createResponse(res, 500, { error: error });
                return
            }
        }
    },

    arvisCRMOpportunity: async (req, res) => {
        try {
            let paginateOptions = {
                search: req.query.search,
                page: req.query.page ? req.query.page : 1,
                limit: req.query.limit ? (req.query.limit > 50 ? 50 : req.query.limit) : 10,
                sort: req.query.sortBy || "-created_date",
                filters: [],
            };

            let response = await search('arvis-crm-opportunity', paginateOptions);

            createResponse(res, 200, { response: response })
        } catch (error) {
            if (error.response && error.response.status === 404) {
                createResponse(res, error.response.data.code, { message: { id: error.response.data.message } })
                return
            } else {
                createResponse(res, 500, { error: error });
                return
            }
        }
    },

    arvisApprovalTask: async (req, res) => {
        try {
            let paginateOptions = {
                search: req.query.search,
                page: req.query.page ? req.query.page : 1,
                limit: req.query.limit ? (req.query.limit > 50 ? 50 : req.query.limit) : 10,
                sort: req.query.sortBy || "-assigned_date",
                filters: [],
            };

            if (req.query.status) {
                paginateOptions.filters.push({ 'status': [req.query.status] })
            }

            if (req.query.outcome) {
                paginateOptions.filters.push({ 'outcome': [req.query.outcome] })
            }

            let response = await search('arvis-approval-tasks', paginateOptions);

            createResponse(res, 200, { response: response })
        } catch (error) {
            if (error.response && error.response.status === 404) {
                createResponse(res, error.response.data.code, { message: { id: error.response.data.message } })
                return
            } else {
                createResponse(res, 500, { error: error });
                return
            }
        }
    },

    arvisDocumentClassificationsTemplate: async (req, res) => {
        try {
            let paginateOptions = {
                search: req.query.search,
                page: req.query.page ? req.query.page : 1,
                limit: req.query.limit ? req.query.limit : 10,
                sort: req.query.sortBy || "name",
                filters: [],
            };

            let response = await search('arvis-document-template', paginateOptions);

            createResponse(res, 200, { response: response })
        } catch (error) {
            if (error.response && error.response.status === 404) {
                createResponse(res, error.response.data.code, { message: { id: error.response.data.message } })
                return
            } else {
                createResponse(res, 500, { error: error });
                return
            }
        }
    },

    arvisDocument: async (req, res) => {
        try {
            let paginateOptions = {
                search: req.query.search,
                page: req.query.page ? req.query.page : 1,
                limit: req.query.limit ? req.query.limit : 10,
                sort: req.query.sortBy || "-created_date",
                filters: [],
            };

            let response = await search('arvis-document', paginateOptions);

            createResponse(res, 200, { response: response })
        } catch (error) {
            if (error.response && error.response.status === 404) {
                createResponse(res, error.response.data.code, { message: { id: error.response.data.message } })
                return
            } else {
                createResponse(res, 500, { error: error });
                return
            }
        }
    },
}

module.exports = elasicController