import { NextFunction, Request, Response } from 'express'
import { AssistantType } from '../../Interface'
import assistantsService from '../../services/assistants'
import { getRunningExpressApp } from '../../utils/getRunningExpressApp'
import { checkUsageLimit } from '../../utils/quotaUsage'
import { requireRequestBody, requireParamId, requireWorkspaceId, requireOrgId } from '../../utils/requestValidation'

const createAssistant = async (req: Request, res: Response, next: NextFunction) => {
    try {
        requireRequestBody(req, 'assistantsController.createAssistant')
        const body = req.body
        const orgId = requireOrgId(req, 'assistantsController.createAssistant')
        const workspaceId = requireWorkspaceId(req, 'assistantsController.createAssistant')
        const subscriptionId = req.user?.activeOrganizationSubscriptionId || ''

        const existingAssistantCount = await assistantsService.getAssistantsCountByOrganization(body.type, orgId)
        const newAssistantCount = 1
        await checkUsageLimit('flows', subscriptionId, getRunningExpressApp().usageCacheManager, existingAssistantCount + newAssistantCount)

        const apiResponse = await assistantsService.createAssistant(body, orgId, workspaceId)

        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const deleteAssistant = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'assistantsController.deleteAssistant')
        const workspaceId = requireWorkspaceId(req, 'assistantsController.deleteAssistant')
        const apiResponse = await assistantsService.deleteAssistant(id, req.query.isDeleteBoth, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const getAllAssistants = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const type = req.query.type as AssistantType
        const workspaceId = requireWorkspaceId(req, 'assistantsController.getAllAssistants')
        const apiResponse = await assistantsService.getAllAssistants(workspaceId, type)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const getAssistantById = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'assistantsController.getAssistantById')
        const workspaceId = requireWorkspaceId(req, 'assistantsController.getAssistantById')
        const apiResponse = await assistantsService.getAssistantById(id, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const updateAssistant = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'assistantsController.updateAssistant')
        requireRequestBody(req, 'assistantsController.updateAssistant')
        const workspaceId = requireWorkspaceId(req, 'assistantsController.updateAssistant')
        const apiResponse = await assistantsService.updateAssistant(id, req.body, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const getChatModels = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const apiResponse = await assistantsService.getChatModels()
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const getDocumentStores = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const workspaceId = requireWorkspaceId(req, 'assistantsController.getDocumentStores')
        const apiResponse = await assistantsService.getDocumentStores(workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const getTools = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const apiResponse = await assistantsService.getTools()
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const generateAssistantInstruction = async (req: Request, res: Response, next: NextFunction) => {
    try {
        requireRequestBody(req, 'assistantsController.generateAssistantInstruction')
        const apiResponse = await assistantsService.generateAssistantInstruction(req.body.task, req.body.selectedChatModel)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

export default {
    createAssistant,
    deleteAssistant,
    getAllAssistants,
    getAssistantById,
    updateAssistant,
    getChatModels,
    getDocumentStores,
    getTools,
    generateAssistantInstruction
}
