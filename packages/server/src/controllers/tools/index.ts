import { NextFunction, Request, Response } from 'express'
import toolsService from '../../services/tools'
import { getPageAndLimitParams } from '../../utils/pagination'
import { requireRequestBody, requireParamId, requireWorkspaceId, requireOrgId } from '../../utils/requestValidation'

const createTool = async (req: Request, res: Response, next: NextFunction) => {
    try {
        requireRequestBody(req, 'toolsController.createTool')
        const orgId = requireOrgId(req, 'toolsController.createTool')
        const workspaceId = requireWorkspaceId(req, 'toolsController.createTool')
        const body = req.body
        // Explicit allowlist — id/workspaceId/timestamps must not be overrideable by client
        const toolBody: Record<string, unknown> = {}
        if (body.name !== undefined) toolBody.name = body.name
        if (body.description !== undefined) toolBody.description = body.description
        if (body.color !== undefined) toolBody.color = body.color
        if (body.iconSrc !== undefined) toolBody.iconSrc = body.iconSrc
        if (body.schema !== undefined) toolBody.schema = body.schema
        if (body.func !== undefined) toolBody.func = body.func
        toolBody.workspaceId = workspaceId

        const apiResponse = await toolsService.createTool(toolBody, orgId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const deleteTool = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'toolsController.deleteTool')
        const workspaceId = requireWorkspaceId(req, 'toolsController.deleteTool')
        const apiResponse = await toolsService.deleteTool(id, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const getAllTools = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { page, limit } = getPageAndLimitParams(req)
        const apiResponse = await toolsService.getAllTools(req.user?.activeWorkspaceId, page, limit)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const getToolById = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'toolsController.getToolById')
        const workspaceId = requireWorkspaceId(req, 'toolsController.getToolById')
        const apiResponse = await toolsService.getToolById(id, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const updateTool = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'toolsController.updateTool')
        requireRequestBody(req, 'toolsController.updateTool')
        const workspaceId = requireWorkspaceId(req, 'toolsController.updateTool')
        const body = req.body
        // Explicit allowlist — id/workspaceId/timestamps must not be overrideable by client
        const toolBody: Record<string, unknown> = {}
        if (body.name !== undefined) toolBody.name = body.name
        if (body.description !== undefined) toolBody.description = body.description
        if (body.color !== undefined) toolBody.color = body.color
        if (body.iconSrc !== undefined) toolBody.iconSrc = body.iconSrc
        if (body.schema !== undefined) toolBody.schema = body.schema
        if (body.func !== undefined) toolBody.func = body.func
        const apiResponse = await toolsService.updateTool(id, toolBody, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

export default {
    createTool,
    deleteTool,
    getAllTools,
    getToolById,
    updateTool
}
