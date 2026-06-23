import { NextFunction, Request, Response } from 'express'
import { StatusCodes } from 'http-status-codes'
import { InternalFlowiseError } from '../../errors/internalFlowiseError'
import { CustomMcpServerAuthType } from '../../Interface'
import customMcpServersService from '../../services/custom-mcp-servers'
import { getPageAndLimitParams } from '../../utils/pagination'
import { requireRequestBody, requireParamId, requireWorkspaceId, requireOrgId } from '../../utils/requestValidation'

const MAX_PAGE_LIMIT = 500
const DEFAULT_PAGE = 1
const DEFAULT_LIMIT = 50

const assertValidAuthType = (authType: unknown, endpoint: string): void => {
    if (authType === undefined) return
    const allowed = Object.values(CustomMcpServerAuthType) as string[]
    if (typeof authType !== 'string' || !allowed.includes(authType)) {
        throw new InternalFlowiseError(
            StatusCodes.BAD_REQUEST,
            `Error: customMcpServersController.${endpoint} - invalid authType "${String(authType)}"`
        )
    }
}

const createCustomMcpServer = async (req: Request, res: Response, next: NextFunction) => {
    try {
        requireRequestBody(req, 'customMcpServersController.createCustomMcpServer')
        const orgId = requireOrgId(req, 'customMcpServersController.createCustomMcpServer')
        const workspaceId = requireWorkspaceId(req, 'customMcpServersController.createCustomMcpServer')
        const body = req.body
        assertValidAuthType(body.authType, 'createCustomMcpServer')
        // Explicit allowlist — id/workspaceId/timestamps must not be overrideable by client
        const mcpBody: Record<string, unknown> = {}
        if (body.name !== undefined) mcpBody.name = body.name
        if (body.serverUrl !== undefined) mcpBody.serverUrl = body.serverUrl
        if (body.iconSrc !== undefined) mcpBody.iconSrc = body.iconSrc
        if (body.color !== undefined) mcpBody.color = body.color
        if (body.authType !== undefined) mcpBody.authType = body.authType
        if (body.authConfig !== undefined) mcpBody.authConfig = body.authConfig
        mcpBody.workspaceId = workspaceId

        const apiResponse = await customMcpServersService.createCustomMcpServer(mcpBody, orgId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const getAllCustomMcpServers = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const workspaceId = requireWorkspaceId(req, 'customMcpServersController.getAllCustomMcpServers')
        const raw = getPageAndLimitParams(req)
        const page = raw.page > 0 ? raw.page : DEFAULT_PAGE
        const limit = raw.limit > 0 ? Math.min(raw.limit, MAX_PAGE_LIMIT) : DEFAULT_LIMIT
        const apiResponse = await customMcpServersService.getAllCustomMcpServers(workspaceId, page, limit)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const getCustomMcpServerById = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'customMcpServersController.getCustomMcpServerById')
        const workspaceId = requireWorkspaceId(req, 'customMcpServersController.getCustomMcpServerById')
        const apiResponse = await customMcpServersService.getCustomMcpServerById(id, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const updateCustomMcpServer = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'customMcpServersController.updateCustomMcpServer')
        requireRequestBody(req, 'customMcpServersController.updateCustomMcpServer')
        const workspaceId = requireWorkspaceId(req, 'customMcpServersController.updateCustomMcpServer')
        const body = req.body
        assertValidAuthType(body.authType, 'updateCustomMcpServer')
        // Explicit allowlist
        const mcpBody: Record<string, unknown> = {}
        if (body.name !== undefined) mcpBody.name = body.name
        if (body.serverUrl !== undefined) mcpBody.serverUrl = body.serverUrl
        if (body.iconSrc !== undefined) mcpBody.iconSrc = body.iconSrc
        if (body.color !== undefined) mcpBody.color = body.color
        if (body.authType !== undefined) mcpBody.authType = body.authType
        if (body.authConfig !== undefined) mcpBody.authConfig = body.authConfig

        const apiResponse = await customMcpServersService.updateCustomMcpServer(id, mcpBody, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const deleteCustomMcpServer = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'customMcpServersController.deleteCustomMcpServer')
        const workspaceId = requireWorkspaceId(req, 'customMcpServersController.deleteCustomMcpServer')
        const apiResponse = await customMcpServersService.deleteCustomMcpServer(id, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const authorizeCustomMcpServer = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'customMcpServersController.authorizeCustomMcpServer')
        const workspaceId = requireWorkspaceId(req, 'customMcpServersController.authorizeCustomMcpServer')
        const apiResponse = await customMcpServersService.authorizeCustomMcpServer(id, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const getDiscoveredTools = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'customMcpServersController.getDiscoveredTools')
        const workspaceId = requireWorkspaceId(req, 'customMcpServersController.getDiscoveredTools')
        const apiResponse = await customMcpServersService.getDiscoveredTools(id, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

export default {
    createCustomMcpServer,
    getAllCustomMcpServers,
    getCustomMcpServerById,
    updateCustomMcpServer,
    deleteCustomMcpServer,
    authorizeCustomMcpServer,
    getDiscoveredTools
}
