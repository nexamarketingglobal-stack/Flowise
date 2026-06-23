import { Request, Response, NextFunction } from 'express'
import credentialsService from '../../services/credentials'
import { requireRequestBody, requireParamId, requireWorkspaceId } from '../../utils/requestValidation'

const createCredential = async (req: Request, res: Response, next: NextFunction) => {
    try {
        requireRequestBody(req, 'credentialsController.createCredential')
        const body = req.body
        body.workspaceId = req.user?.activeWorkspaceId
        const apiResponse = await credentialsService.createCredential(body)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const deleteCredentials = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'credentialsController.deleteCredentials')
        const workspaceId = requireWorkspaceId(req, 'credentialsController.deleteCredentials')
        const apiResponse = await credentialsService.deleteCredentials(id, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const getAllCredentials = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const workspaceId = requireWorkspaceId(req, 'credentialsController.getAllCredentials')
        const apiResponse = await credentialsService.getAllCredentials(req.query.credentialName, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const getCredentialById = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'credentialsController.getCredentialById')
        const workspaceId = requireWorkspaceId(req, 'credentialsController.getCredentialById')
        const apiResponse = await credentialsService.getCredentialById(id, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const revealCredentialById = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'credentialsController.revealCredentialById')
        const workspaceId = requireWorkspaceId(req, 'credentialsController.revealCredentialById')
        const apiResponse = await credentialsService.revealCredentialById(id, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const updateCredential = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'credentialsController.updateCredential')
        requireRequestBody(req, 'credentialsController.updateCredential')
        const workspaceId = requireWorkspaceId(req, 'credentialsController.updateCredential')
        const apiResponse = await credentialsService.updateCredential(id, req.body, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

export default {
    createCredential,
    deleteCredentials,
    getAllCredentials,
    getCredentialById,
    revealCredentialById,
    updateCredential
}
