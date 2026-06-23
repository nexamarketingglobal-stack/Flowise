import { Request } from 'express'
import { StatusCodes } from 'http-status-codes'
import { InternalFlowiseError } from '../errors/internalFlowiseError'

export const requireRequestBody = (req: Request, context: string): void => {
    if (!req.body) {
        throw new InternalFlowiseError(StatusCodes.PRECONDITION_FAILED, `Error: ${context} - body not provided!`)
    }
}

export const requireParamId = (req: Request, context: string): string => {
    if (typeof req.params === 'undefined' || !req.params.id) {
        throw new InternalFlowiseError(StatusCodes.PRECONDITION_FAILED, `Error: ${context} - id not provided!`)
    }
    return req.params.id
}

export const requireParam = (req: Request, paramName: string, context: string): string => {
    if (typeof req.params === 'undefined' || !req.params[paramName]) {
        throw new InternalFlowiseError(StatusCodes.PRECONDITION_FAILED, `Error: ${context} - ${paramName} not provided!`)
    }
    return req.params[paramName]
}

export const requireWorkspaceId = (req: Request, context: string): string => {
    const workspaceId = req.user?.activeWorkspaceId
    if (!workspaceId) {
        throw new InternalFlowiseError(StatusCodes.NOT_FOUND, `Error: ${context} - workspace not found!`)
    }
    return workspaceId
}

export const requireOrgId = (req: Request, context: string): string => {
    const orgId = req.user?.activeOrganizationId
    if (!orgId) {
        throw new InternalFlowiseError(StatusCodes.NOT_FOUND, `Error: ${context} - organization not found!`)
    }
    return orgId
}
