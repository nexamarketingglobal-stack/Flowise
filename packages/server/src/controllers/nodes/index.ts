import { Request, Response, NextFunction } from 'express'
import _ from 'lodash'
import nodesService from '../../services/nodes'
import { ClientType, VALID_CLIENT_TYPES } from 'flowise-components'
import { getWorkspaceSearchOptionsFromReq } from '../../enterprise/utils/ControllerServiceUtils'
import { requireParam, requireRequestBody } from '../../utils/requestValidation'

// if req.query.client does not contain a valid client type, then return undefined so it won't filter the nodes unnecessarily
const parseClientParam = (req: Request): ClientType | undefined => {
    const raw = req.query.client as ClientType | undefined
    return raw && VALID_CLIENT_TYPES.has(raw) ? (raw as ClientType) : undefined
}

const getAllNodes = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const apiResponse = await nodesService.getAllNodes(parseClientParam(req))
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const getNodeByName = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const name = requireParam(req, 'name', 'nodesController.getNodeByName')
        const apiResponse = await nodesService.getNodeByName(name, parseClientParam(req))
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const getNodesByCategory = async (req: Request, res: Response, next: NextFunction) => {
    try {
        requireParam(req, 'name', 'nodesController.getNodesByCategory')
        const name = _.unescape(req.params.name)
        const apiResponse = await nodesService.getAllNodesForCategory(name, parseClientParam(req))
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const getSingleNodeIcon = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const name = requireParam(req, 'name', 'nodesController.getSingleNodeIcon')
        const apiResponse = await nodesService.getSingleNodeIcon(name)
        return res.sendFile(apiResponse)
    } catch (error) {
        next(error)
    }
}

const getSingleNodeAsyncOptions = async (req: Request, res: Response, next: NextFunction) => {
    try {
        requireRequestBody(req, 'nodesController.getSingleNodeAsyncOptions')
        const paramName = requireParam(req, 'name', 'nodesController.getSingleNodeAsyncOptions')
        const body = req.body
        body.searchOptions = getWorkspaceSearchOptionsFromReq(req)
        const apiResponse = await nodesService.getSingleNodeAsyncOptions(paramName, body)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const executeCustomFunction = async (req: Request, res: Response, next: NextFunction) => {
    try {
        requireRequestBody(req, 'nodesController.executeCustomFunction')
        const orgId = req.user?.activeOrganizationId
        const workspaceId = req.user?.activeWorkspaceId
        const canViewVariables = !!(req.user?.isOrganizationAdmin || req.user?.permissions?.includes('variables:view'))
        const apiResponse = await nodesService.executeCustomFunction(req.body, workspaceId, orgId, canViewVariables)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

export default {
    getAllNodes,
    getNodeByName,
    getSingleNodeIcon,
    getSingleNodeAsyncOptions,
    executeCustomFunction,
    getNodesByCategory
}
