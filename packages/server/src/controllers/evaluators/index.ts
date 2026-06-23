import { Request, Response, NextFunction } from 'express'
import evaluatorService from '../../services/evaluator'
import { getPageAndLimitParams } from '../../utils/pagination'
import { requireRequestBody, requireParamId, requireWorkspaceId } from '../../utils/requestValidation'

const getAllEvaluators = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { page, limit } = getPageAndLimitParams(req)
        const workspaceId = requireWorkspaceId(req, 'evaluatorService.getAllEvaluators')
        const apiResponse = await evaluatorService.getAllEvaluators(workspaceId, page, limit)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const getEvaluator = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'evaluatorService.getEvaluator')
        const workspaceId = requireWorkspaceId(req, 'evaluatorService.getEvaluator')
        const apiResponse = await evaluatorService.getEvaluator(id, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const createEvaluator = async (req: Request, res: Response, next: NextFunction) => {
    try {
        requireRequestBody(req, 'evaluatorService.createEvaluator')
        const body = req.body
        body.workspaceId = req.user?.activeWorkspaceId
        const apiResponse = await evaluatorService.createEvaluator(body)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const updateEvaluator = async (req: Request, res: Response, next: NextFunction) => {
    try {
        requireRequestBody(req, 'evaluatorService.updateEvaluator')
        const id = requireParamId(req, 'evaluatorService.updateEvaluator')
        const workspaceId = requireWorkspaceId(req, 'evaluatorService.updateEvaluator')
        const apiResponse = await evaluatorService.updateEvaluator(id, req.body, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const deleteEvaluator = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'evaluatorService.deleteEvaluator')
        const workspaceId = requireWorkspaceId(req, 'evaluatorService.deleteEvaluator')
        const apiResponse = await evaluatorService.deleteEvaluator(id, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

export default {
    getAllEvaluators,
    getEvaluator,
    createEvaluator,
    updateEvaluator,
    deleteEvaluator
}
