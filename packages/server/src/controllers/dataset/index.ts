import { Request, Response, NextFunction } from 'express'
import { InternalFlowiseError } from '../../errors/internalFlowiseError'
import datasetService from '../../services/dataset'
import { StatusCodes } from 'http-status-codes'
import { getPageAndLimitParams } from '../../utils/pagination'
import { stripProtectedFields } from '../../utils/stripProtectedFields'
import { requireRequestBody, requireParamId, requireWorkspaceId } from '../../utils/requestValidation'

const getAllDatasets = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { page, limit } = getPageAndLimitParams(req)
        const workspaceId = requireWorkspaceId(req, 'datasetController.getAllDatasets')
        const apiResponse = await datasetService.getAllDatasets(workspaceId, page, limit)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const getDataset = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'datasetController.getDataset')
        const { page, limit } = getPageAndLimitParams(req)
        const workspaceId = requireWorkspaceId(req, 'datasetController.getDataset')
        const apiResponse = await datasetService.getDataset(id, workspaceId, page, limit)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const createDataset = async (req: Request, res: Response, next: NextFunction) => {
    try {
        requireRequestBody(req, 'datasetController.createDataset')
        const workspaceId = requireWorkspaceId(req, 'datasetController.createDataset')
        const body = { ...stripProtectedFields(req.body), workspaceId }
        const apiResponse = await datasetService.createDataset(body, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const updateDataset = async (req: Request, res: Response, next: NextFunction) => {
    try {
        requireRequestBody(req, 'datasetController.updateDataset')
        const id = requireParamId(req, 'datasetController.updateDataset')
        const workspaceId = requireWorkspaceId(req, 'datasetController.updateDataset')
        const apiResponse = await datasetService.updateDataset(id, stripProtectedFields(req.body), workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const deleteDataset = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'datasetController.deleteDataset')
        const workspaceId = requireWorkspaceId(req, 'datasetController.deleteDataset')
        const apiResponse = await datasetService.deleteDataset(id, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const addDatasetRow = async (req: Request, res: Response, next: NextFunction) => {
    try {
        requireRequestBody(req, 'datasetController.addDatasetRow')
        if (!req.body.datasetId) {
            throw new InternalFlowiseError(
                StatusCodes.PRECONDITION_FAILED,
                `Error: datasetController.addDatasetRow - datasetId not provided!`
            )
        }
        const workspaceId = requireWorkspaceId(req, 'datasetController.addDatasetRow')
        const body = { ...stripProtectedFields(req.body), workspaceId }
        const apiResponse = await datasetService.addDatasetRow(body)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const updateDatasetRow = async (req: Request, res: Response, next: NextFunction) => {
    try {
        requireRequestBody(req, 'datasetController.updateDatasetRow')
        const id = requireParamId(req, 'datasetController.updateDatasetRow')
        const workspaceId = requireWorkspaceId(req, 'datasetController.updateDatasetRow')
        const body = { ...stripProtectedFields(req.body), workspaceId }
        const apiResponse = await datasetService.updateDatasetRow(id, body)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const deleteDatasetRow = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'datasetController.deleteDatasetRow')
        const workspaceId = requireWorkspaceId(req, 'datasetController.deleteDatasetRow')
        const apiResponse = await datasetService.deleteDatasetRow(id, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const patchDeleteRows = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const ids = req.body.ids ?? []
        const workspaceId = requireWorkspaceId(req, 'datasetController.patchDeleteRows')
        const apiResponse = await datasetService.patchDeleteRows(ids, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const reorderDatasetRow = async (req: Request, res: Response, next: NextFunction) => {
    try {
        requireRequestBody(req, 'datasetController.reorderDatasetRow')
        const workspaceId = requireWorkspaceId(req, 'datasetController.reorderDatasetRow')
        const apiResponse = await datasetService.reorderDatasetRow(req.body.datasetId, req.body.rows, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}
export default {
    getAllDatasets,
    getDataset,
    createDataset,
    updateDataset,
    deleteDataset,
    addDatasetRow,
    updateDatasetRow,
    deleteDatasetRow,
    patchDeleteRows,
    reorderDatasetRow
}
