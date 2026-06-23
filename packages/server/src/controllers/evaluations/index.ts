import { Request, Response, NextFunction } from 'express'
import evaluationsService from '../../services/evaluations'
import { getPageAndLimitParams } from '../../utils/pagination'
import { requireRequestBody, requireParamId, requireWorkspaceId, requireOrgId } from '../../utils/requestValidation'

const createEvaluation = async (req: Request, res: Response, next: NextFunction) => {
    try {
        requireRequestBody(req, 'evaluationsService.createEvaluation')
        const orgId = requireOrgId(req, 'evaluationsService.createEvaluation')
        const workspaceId = requireWorkspaceId(req, 'evaluationsService.createEvaluation')
        const body = req.body
        body.workspaceId = workspaceId

        const baseURL = `${process.env.APP_URL}`
        const apiResponse = await evaluationsService.createEvaluation(body, baseURL, orgId, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const runAgain = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'evaluationsService.runAgain')
        const orgId = requireOrgId(req, 'evaluationsService.runAgain')
        const workspaceId = requireWorkspaceId(req, 'evaluationsService.runAgain')
        const baseURL = `${process.env.APP_URL}`
        const apiResponse = await evaluationsService.runAgain(id, baseURL, orgId, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const getEvaluation = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'evaluationsService.getEvaluation')
        const workspaceId = requireWorkspaceId(req, 'evaluationsService.getEvaluation')
        const apiResponse = await evaluationsService.getEvaluation(id, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const deleteEvaluation = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'evaluationsService.deleteEvaluation')
        const workspaceId = requireWorkspaceId(req, 'evaluationsService.deleteEvaluation')
        const apiResponse = await evaluationsService.deleteEvaluation(id, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const getAllEvaluations = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { page, limit } = getPageAndLimitParams(req)
        const workspaceId = requireWorkspaceId(req, 'evaluationsService.getAllEvaluations')
        const apiResponse = await evaluationsService.getAllEvaluations(workspaceId, page, limit)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const isOutdated = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'evaluationsService.isOutdated')
        const workspaceId = requireWorkspaceId(req, 'evaluationsService.isOutdated')
        const apiResponse = await evaluationsService.isOutdated(id, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const getVersions = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'evaluationsService.getVersions')
        const workspaceId = requireWorkspaceId(req, 'evaluationsService.getVersions')
        const apiResponse = await evaluationsService.getVersions(id, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const patchDeleteEvaluations = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const ids = req.body.ids ?? []
        const isDeleteAllVersion = req.body.isDeleteAllVersion ?? false
        const workspaceId = requireWorkspaceId(req, 'evaluationsService.patchDeleteEvaluations')
        const apiResponse = await evaluationsService.patchDeleteEvaluations(ids, workspaceId, isDeleteAllVersion)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

export default {
    createEvaluation,
    getEvaluation,
    deleteEvaluation,
    getAllEvaluations,
    isOutdated,
    runAgain,
    getVersions,
    patchDeleteEvaluations
}
