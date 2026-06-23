import { Request, Response, NextFunction } from 'express'
import variablesService from '../../services/variables'
import { Variable } from '../../database/entities/Variable'
import { getPageAndLimitParams } from '../../utils/pagination'
import { requireRequestBody, requireParamId, requireWorkspaceId, requireOrgId } from '../../utils/requestValidation'

const createVariable = async (req: Request, res: Response, next: NextFunction) => {
    try {
        requireRequestBody(req, 'variablesController.createVariable')
        const orgId = requireOrgId(req, 'variablesController.createVariable')
        const workspaceId = requireWorkspaceId(req, 'variablesController.createVariable')
        const body = req.body
        // Explicit allowlist — id/workspaceId/timestamps must not be overrideable by client
        const newVariable = new Variable()
        if (body.name !== undefined) newVariable.name = body.name
        if (body.value !== undefined) newVariable.value = body.value
        if (body.type !== undefined) newVariable.type = body.type
        newVariable.workspaceId = workspaceId
        const apiResponse = await variablesService.createVariable(newVariable, orgId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const deleteVariable = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'variablesController.deleteVariable')
        const workspaceId = requireWorkspaceId(req, 'variablesController.deleteVariable')
        const apiResponse = await variablesService.deleteVariable(id, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const getAllVariables = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { page, limit } = getPageAndLimitParams(req)
        const workspaceId = requireWorkspaceId(req, 'variablesController.getAllVariables')
        const apiResponse = await variablesService.getAllVariables(workspaceId, page, limit)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const updateVariable = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'variablesController.updateVariable')
        requireRequestBody(req, 'variablesController.updateVariable')
        const workspaceId = requireWorkspaceId(req, 'variablesController.updateVariable')
        const variable = await variablesService.getVariableById(id, workspaceId)
        if (!variable) {
            return res.status(404).send('Variable not found in the database')
        }
        const body = req.body
        // Explicit allowlist — id/workspaceId/timestamps must not be overrideable by client
        const updatedVariable = new Variable()
        if (body.name !== undefined) updatedVariable.name = body.name
        if (body.value !== undefined) updatedVariable.value = body.value
        if (body.type !== undefined) updatedVariable.type = body.type
        const apiResponse = await variablesService.updateVariable(variable, updatedVariable)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

export default {
    createVariable,
    deleteVariable,
    getAllVariables,
    updateVariable
}
