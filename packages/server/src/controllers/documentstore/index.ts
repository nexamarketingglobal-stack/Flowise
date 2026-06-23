import { NextFunction, Request, Response } from 'express'
import { StatusCodes } from 'http-status-codes'
import documentStoreService from '../../services/documentstore'
import { DocumentStore } from '../../database/entities/DocumentStore'
import { InternalFlowiseError } from '../../errors/internalFlowiseError'
import { DocumentStoreDTO } from '../../Interface'
import { getRunningExpressApp } from '../../utils/getRunningExpressApp'
import { FLOWISE_COUNTER_STATUS, FLOWISE_METRIC_COUNTERS } from '../../Interface.Metrics'
import { getPageAndLimitParams } from '../../utils/pagination'
import { requireRequestBody, requireParamId, requireParam, requireWorkspaceId, requireOrgId } from '../../utils/requestValidation'

const createDocumentStore = async (req: Request, res: Response, next: NextFunction) => {
    try {
        requireRequestBody(req, 'documentStoreController.createDocumentStore')
        const orgId = requireOrgId(req, 'documentStoreController.createDocumentStore')
        const body = req.body
        const workspaceId = requireWorkspaceId(req, 'documentStoreController.createDocumentStore')
        const docStore = DocumentStoreDTO.toEntity(body)
        docStore.workspaceId = workspaceId
        const apiResponse = await documentStoreService.createDocumentStore(docStore, orgId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const getAllDocumentStores = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { page, limit } = getPageAndLimitParams(req)
        const workspaceId = requireWorkspaceId(req, 'documentStoreController.getAllDocumentStores')
        const apiResponse: any = await documentStoreService.getAllDocumentStores(workspaceId, page, limit)
        if (apiResponse?.total >= 0) {
            return res.json({
                total: apiResponse.total,
                data: DocumentStoreDTO.fromEntities(apiResponse.data)
            })
        } else {
            return res.json(DocumentStoreDTO.fromEntities(apiResponse))
        }
    } catch (error) {
        next(error)
    }
}

const deleteLoaderFromDocumentStore = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const storeId = requireParamId(req, 'documentStoreController.deleteLoaderFromDocumentStore')
        const loaderId = requireParam(req, 'loaderId', 'documentStoreController.deleteLoaderFromDocumentStore')
        const orgId = requireOrgId(req, 'documentStoreController.deleteLoaderFromDocumentStore')
        const workspaceId = requireWorkspaceId(req, 'documentStoreController.deleteLoaderFromDocumentStore')

        const apiResponse = await documentStoreService.deleteLoaderFromDocumentStore(
            storeId,
            loaderId,
            orgId,
            workspaceId,
            getRunningExpressApp().usageCacheManager
        )
        return res.json(DocumentStoreDTO.fromEntity(apiResponse))
    } catch (error) {
        next(error)
    }
}

const getDocumentStoreById = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'documentStoreController.getDocumentStoreById')
        const workspaceId = requireWorkspaceId(req, 'documentStoreController.getDocumentStoreById')
        const apiResponse = await documentStoreService.getDocumentStoreById(id, workspaceId)
        if (apiResponse && apiResponse.whereUsed) {
            apiResponse.whereUsed = JSON.stringify(await documentStoreService.getUsedChatflowNames(apiResponse, workspaceId))
        }
        return res.json(DocumentStoreDTO.fromEntity(apiResponse))
    } catch (error) {
        next(error)
    }
}

const getDocumentStoreFileChunks = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const storeId = requireParam(req, 'storeId', 'documentStoreController.getDocumentStoreFileChunks')
        const fileId = requireParam(req, 'fileId', 'documentStoreController.getDocumentStoreFileChunks')
        const workspaceId = requireWorkspaceId(req, 'documentStoreController.getDocumentStoreFileChunks')
        const appDataSource = getRunningExpressApp().AppDataSource
        const page = req.params.pageNo ? parseInt(req.params.pageNo) : 1
        const apiResponse = await documentStoreService.getDocumentStoreFileChunks(appDataSource, storeId, fileId, workspaceId, page)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const deleteDocumentStoreFileChunk = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const storeId = requireParam(req, 'storeId', 'documentStoreController.deleteDocumentStoreFileChunk')
        const loaderId = requireParam(req, 'loaderId', 'documentStoreController.deleteDocumentStoreFileChunk')
        const chunkId = requireParam(req, 'chunkId', 'documentStoreController.deleteDocumentStoreFileChunk')
        const workspaceId = requireWorkspaceId(req, 'documentStoreController.deleteDocumentStoreFileChunk')
        const apiResponse = await documentStoreService.deleteDocumentStoreFileChunk(storeId, loaderId, chunkId, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const editDocumentStoreFileChunk = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const storeId = requireParam(req, 'storeId', 'documentStoreController.editDocumentStoreFileChunk')
        const loaderId = requireParam(req, 'loaderId', 'documentStoreController.editDocumentStoreFileChunk')
        const chunkId = requireParam(req, 'chunkId', 'documentStoreController.editDocumentStoreFileChunk')
        requireRequestBody(req, 'documentStoreController.editDocumentStoreFileChunk')
        const body = req.body
        const workspaceId = requireWorkspaceId(req, 'documentStoreController.editDocumentStoreFileChunk')
        const apiResponse = await documentStoreService.editDocumentStoreFileChunk(
            storeId,
            loaderId,
            chunkId,
            body.pageContent,
            body.metadata,
            workspaceId
        )
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const saveProcessingLoader = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const appServer = getRunningExpressApp()
        requireRequestBody(req, 'documentStoreController.saveProcessingLoader')
        const body = req.body
        const workspaceId = requireWorkspaceId(req, 'documentStoreController.saveProcessingLoader')
        const apiResponse = await documentStoreService.saveProcessingLoader(appServer.AppDataSource, body, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const processLoader = async (req: Request, res: Response, next: NextFunction) => {
    try {
        requireParam(req, 'loaderId', 'documentStoreController.processLoader')
        requireRequestBody(req, 'documentStoreController.processLoader')
        const orgId = requireOrgId(req, 'documentStoreController.processLoader')
        const workspaceId = requireWorkspaceId(req, 'documentStoreController.processLoader')
        const subscriptionId = req.user?.activeOrganizationSubscriptionId || ''
        const docLoaderId = req.params.loaderId
        const body = req.body
        const isInternalRequest = req.headers['x-request-from'] === 'internal'
        const apiResponse = await documentStoreService.processLoaderMiddleware(
            body,
            docLoaderId,
            orgId,
            workspaceId,
            subscriptionId,
            getRunningExpressApp().usageCacheManager,
            isInternalRequest
        )
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const updateDocumentStore = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'documentStoreController.updateDocumentStore')
        requireRequestBody(req, 'documentStoreController.updateDocumentStore')
        const workspaceId = requireWorkspaceId(req, 'documentStoreController.updateDocumentStore')
        const store = await documentStoreService.getDocumentStoreById(id, workspaceId)
        if (!store) {
            throw new InternalFlowiseError(
                StatusCodes.NOT_FOUND,
                `Error: documentStoreController.updateDocumentStore - DocumentStore ${id} not found in the database`
            )
        }
        const body = req.body
        const updateDocStore = new DocumentStore()
        // Explicit allowlist — id/workspaceId/timestamps must not be overrideable by client
        if (body.name !== undefined) updateDocStore.name = body.name
        if (body.description !== undefined) updateDocStore.description = body.description
        if (body.vectorStoreConfig !== undefined) updateDocStore.vectorStoreConfig = body.vectorStoreConfig
        if (body.embeddingConfig !== undefined) updateDocStore.embeddingConfig = body.embeddingConfig
        if (body.recordManagerConfig !== undefined) updateDocStore.recordManagerConfig = body.recordManagerConfig
        if (body.loaders !== undefined) updateDocStore.loaders = body.loaders
        if (body.whereUsed !== undefined) updateDocStore.whereUsed = body.whereUsed
        const apiResponse = await documentStoreService.updateDocumentStore(store, updateDocStore)
        return res.json(DocumentStoreDTO.fromEntity(apiResponse))
    } catch (error) {
        next(error)
    }
}

const deleteDocumentStore = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'documentStoreController.deleteDocumentStore')
        const orgId = requireOrgId(req, 'documentStoreController.deleteDocumentStore')
        const workspaceId = requireWorkspaceId(req, 'documentStoreController.deleteDocumentStore')
        const apiResponse = await documentStoreService.deleteDocumentStore(id, orgId, workspaceId, getRunningExpressApp().usageCacheManager)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const previewFileChunks = async (req: Request, res: Response, next: NextFunction) => {
    try {
        requireRequestBody(req, 'documentStoreController.previewFileChunks')
        const orgId = requireOrgId(req, 'documentStoreController.previewFileChunks')
        const workspaceId = requireWorkspaceId(req, 'documentStoreController.previewFileChunks')
        const subscriptionId = req.user?.activeOrganizationSubscriptionId || ''
        const body = req.body
        if (body.storeId) {
            const store = await documentStoreService.getDocumentStoreById(body.storeId as string, workspaceId)
            if (!store) {
                throw new InternalFlowiseError(StatusCodes.NOT_FOUND, 'Document store not found')
            }
        }
        body.preview = true
        const apiResponse = await documentStoreService.previewChunksMiddleware(
            body,
            orgId,
            workspaceId,
            subscriptionId,
            getRunningExpressApp().usageCacheManager
        )
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const getDocumentLoaders = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const apiResponse = await documentStoreService.getDocumentLoaders()
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const insertIntoVectorStore = async (req: Request, res: Response, next: NextFunction) => {
    try {
        requireRequestBody(req, 'documentStoreController.insertIntoVectorStore')
        const orgId = requireOrgId(req, 'documentStoreController.insertIntoVectorStore')
        const workspaceId = requireWorkspaceId(req, 'documentStoreController.insertIntoVectorStore')
        const subscriptionId = req.user?.activeOrganizationSubscriptionId || ''
        const body = req.body
        const isStrictSave = body.isStrictSave ?? false
        const apiResponse = await documentStoreService.insertIntoVectorStoreMiddleware(
            body,
            isStrictSave,
            orgId,
            workspaceId,
            subscriptionId,
            getRunningExpressApp().usageCacheManager
        )
        getRunningExpressApp().metricsProvider?.incrementCounter(FLOWISE_METRIC_COUNTERS.VECTORSTORE_UPSERT, {
            status: FLOWISE_COUNTER_STATUS.SUCCESS
        })
        return res.json(DocumentStoreDTO.fromEntity(apiResponse))
    } catch (error) {
        getRunningExpressApp().metricsProvider?.incrementCounter(FLOWISE_METRIC_COUNTERS.VECTORSTORE_UPSERT, {
            status: FLOWISE_COUNTER_STATUS.FAILURE
        })
        next(error)
    }
}

const queryVectorStore = async (req: Request, res: Response, next: NextFunction) => {
    try {
        requireRequestBody(req, 'documentStoreController.queryVectorStore')
        const body = req.body
        const apiResponse = await documentStoreService.queryVectorStore(body)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const deleteVectorStoreFromStore = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const storeId = requireParam(req, 'storeId', 'documentStoreController.deleteVectorStoreFromStore')
        const workspaceId = requireWorkspaceId(req, 'documentStoreController.deleteVectorStoreFromStore')
        const apiResponse = await documentStoreService.deleteVectorStoreFromStore(
            storeId,
            workspaceId,
            (req.query.docId as string) || undefined
        )
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const saveVectorStoreConfig = async (req: Request, res: Response, next: NextFunction) => {
    try {
        requireRequestBody(req, 'documentStoreController.saveVectorStoreConfig')
        const body = req.body
        const appDataSource = getRunningExpressApp().AppDataSource
        const workspaceId = requireWorkspaceId(req, 'documentStoreController.saveVectorStoreConfig')
        const apiResponse = await documentStoreService.saveVectorStoreConfig(appDataSource, body, true, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const updateVectorStoreConfigOnly = async (req: Request, res: Response, next: NextFunction) => {
    try {
        requireRequestBody(req, 'documentStoreController.updateVectorStoreConfigOnly')
        const body = req.body
        const workspaceId = requireWorkspaceId(req, 'documentStoreController.updateVectorStoreConfigOnly')
        const apiResponse = await documentStoreService.updateVectorStoreConfigOnly(body, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const getEmbeddingProviders = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const apiResponse = await documentStoreService.getEmbeddingProviders()
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const getVectorStoreProviders = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const apiResponse = await documentStoreService.getVectorStoreProviders()
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const getRecordManagerProviders = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const apiResponse = await documentStoreService.getRecordManagerProviders()
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const upsertDocStoreMiddleware = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const storeId = requireParamId(req, 'documentStoreController.upsertDocStoreMiddleware')
        requireRequestBody(req, 'documentStoreController.upsertDocStoreMiddleware')
        const orgId = requireOrgId(req, 'documentStoreController.upsertDocStoreMiddleware')
        const workspaceId = requireWorkspaceId(req, 'documentStoreController.upsertDocStoreMiddleware')
        const subscriptionId = req.user?.activeOrganizationSubscriptionId || ''
        const body = req.body
        const files = (req.files as Express.Multer.File[]) || []
        const apiResponse = await documentStoreService.upsertDocStoreMiddleware(
            storeId,
            body,
            files,
            orgId,
            workspaceId,
            subscriptionId,
            getRunningExpressApp().usageCacheManager
        )
        getRunningExpressApp().metricsProvider?.incrementCounter(FLOWISE_METRIC_COUNTERS.VECTORSTORE_UPSERT, {
            status: FLOWISE_COUNTER_STATUS.SUCCESS
        })
        return res.json(apiResponse)
    } catch (error) {
        getRunningExpressApp().metricsProvider?.incrementCounter(FLOWISE_METRIC_COUNTERS.VECTORSTORE_UPSERT, {
            status: FLOWISE_COUNTER_STATUS.FAILURE
        })
        next(error)
    }
}

const refreshDocStoreMiddleware = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const storeId = requireParamId(req, 'documentStoreController.refreshDocStoreMiddleware')
        const orgId = requireOrgId(req, 'documentStoreController.refreshDocStoreMiddleware')
        const workspaceId = requireWorkspaceId(req, 'documentStoreController.refreshDocStoreMiddleware')
        const subscriptionId = req.user?.activeOrganizationSubscriptionId || ''
        const body = req.body
        const apiResponse = await documentStoreService.refreshDocStoreMiddleware(
            storeId,
            body,
            orgId,
            workspaceId,
            subscriptionId,
            getRunningExpressApp().usageCacheManager
        )
        getRunningExpressApp().metricsProvider?.incrementCounter(FLOWISE_METRIC_COUNTERS.VECTORSTORE_UPSERT, {
            status: FLOWISE_COUNTER_STATUS.SUCCESS
        })
        return res.json(apiResponse)
    } catch (error) {
        getRunningExpressApp().metricsProvider?.incrementCounter(FLOWISE_METRIC_COUNTERS.VECTORSTORE_UPSERT, {
            status: FLOWISE_COUNTER_STATUS.FAILURE
        })
        next(error)
    }
}

const generateDocStoreToolDesc = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'documentStoreController.generateDocStoreToolDesc')
        requireRequestBody(req, 'documentStoreController.generateDocStoreToolDesc')
        const apiResponse = await documentStoreService.generateDocStoreToolDesc(id, req.body.selectedChatModel)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const getDocStoreConfigs = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'documentStoreController.getDocStoreConfigs')
        const loaderId = requireParam(req, 'loaderId', 'documentStoreController.getDocStoreConfigs')
        const apiResponse = await documentStoreService.findDocStoreAvailableConfigs(id, loaderId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

export default {
    deleteDocumentStore,
    createDocumentStore,
    getAllDocumentStores,
    deleteLoaderFromDocumentStore,
    getDocumentStoreById,
    getDocumentStoreFileChunks,
    updateDocumentStore,
    processLoader,
    previewFileChunks,
    getDocumentLoaders,
    deleteDocumentStoreFileChunk,
    editDocumentStoreFileChunk,
    insertIntoVectorStore,
    getEmbeddingProviders,
    getVectorStoreProviders,
    getRecordManagerProviders,
    saveVectorStoreConfig,
    queryVectorStore,
    deleteVectorStoreFromStore,
    updateVectorStoreConfigOnly,
    upsertDocStoreMiddleware,
    refreshDocStoreMiddleware,
    saveProcessingLoader,
    generateDocStoreToolDesc,
    getDocStoreConfigs
}
