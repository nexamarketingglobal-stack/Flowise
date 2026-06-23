import { Request, Response, NextFunction } from 'express'
import { StatusCodes } from 'http-status-codes'
import { InternalFlowiseError } from '../../errors/internalFlowiseError'
import openAIAssistantVectorStoreService from '../../services/openai-assistants-vector-store'
import { validateFileMimeTypeAndExtensionMatch } from '../../utils/fileValidation'
import { requireParamId, requireRequestBody, requireWorkspaceId } from '../../utils/requestValidation'

const getAssistantVectorStore = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'openaiAssistantsVectorStoreController.getAssistantVectorStore')
        if (typeof req.query === 'undefined' || !req.query.credential) {
            throw new InternalFlowiseError(
                StatusCodes.PRECONDITION_FAILED,
                `Error: openaiAssistantsVectorStoreController.getAssistantVectorStore - credential not provided!`
            )
        }
        const workspaceId = requireWorkspaceId(req, 'openaiAssistantsVectorStoreController.getAssistantVectorStore')
        const apiResponse = await openAIAssistantVectorStoreService.getAssistantVectorStore(req.query.credential as string, id, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const listAssistantVectorStore = async (req: Request, res: Response, next: NextFunction) => {
    try {
        if (typeof req.query === 'undefined' || !req.query.credential) {
            throw new InternalFlowiseError(
                StatusCodes.PRECONDITION_FAILED,
                `Error: openaiAssistantsVectorStoreController.listAssistantVectorStore - credential not provided!`
            )
        }
        const workspaceId = requireWorkspaceId(req, 'openaiAssistantsVectorStoreController.listAssistantVectorStore')
        const apiResponse = await openAIAssistantVectorStoreService.listAssistantVectorStore(req.query.credential as string, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const createAssistantVectorStore = async (req: Request, res: Response, next: NextFunction) => {
    try {
        requireRequestBody(req, 'openaiAssistantsVectorStoreController.createAssistantVectorStore')
        if (typeof req.query === 'undefined' || !req.query.credential) {
            throw new InternalFlowiseError(
                StatusCodes.PRECONDITION_FAILED,
                `Error: openaiAssistantsVectorStoreController.createAssistantVectorStore - credential not provided!`
            )
        }
        const workspaceId = requireWorkspaceId(req, 'openaiAssistantsVectorStoreController.createAssistantVectorStore')
        const apiResponse = await openAIAssistantVectorStoreService.createAssistantVectorStore(
            req.query.credential as string,
            req.body,
            workspaceId
        )
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const updateAssistantVectorStore = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'openaiAssistantsVectorStoreController.updateAssistantVectorStore')
        if (typeof req.query === 'undefined' || !req.query.credential) {
            throw new InternalFlowiseError(
                StatusCodes.PRECONDITION_FAILED,
                `Error: openaiAssistantsVectorStoreController.updateAssistantVectorStore - credential not provided!`
            )
        }
        requireRequestBody(req, 'openaiAssistantsVectorStoreController.updateAssistantVectorStore')
        const workspaceId = requireWorkspaceId(req, 'openaiAssistantsVectorStoreController.updateAssistantVectorStore')
        const apiResponse = await openAIAssistantVectorStoreService.updateAssistantVectorStore(
            req.query.credential as string,
            id,
            req.body,
            workspaceId
        )
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const deleteAssistantVectorStore = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'openaiAssistantsVectorStoreController.deleteAssistantVectorStore')
        if (typeof req.query === 'undefined' || !req.query.credential) {
            throw new InternalFlowiseError(
                StatusCodes.PRECONDITION_FAILED,
                `Error: openaiAssistantsVectorStoreController.deleteAssistantVectorStore - credential not provided!`
            )
        }
        const workspaceId = requireWorkspaceId(req, 'openaiAssistantsVectorStoreController.deleteAssistantVectorStore')
        const apiResponse = await openAIAssistantVectorStoreService.deleteAssistantVectorStore(
            req.query.credential as string,
            id,
            workspaceId
        )
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const uploadFilesToAssistantVectorStore = async (req: Request, res: Response, next: NextFunction) => {
    try {
        requireRequestBody(req, 'openaiAssistantsVectorStoreController.uploadFilesToAssistantVectorStore')
        const storeId = requireParamId(req, 'openaiAssistantsVectorStoreController.uploadFilesToAssistantVectorStore')
        if (typeof req.query === 'undefined' || !req.query.credential) {
            throw new InternalFlowiseError(
                StatusCodes.PRECONDITION_FAILED,
                `Error: openaiAssistantsVectorStoreController.uploadFilesToAssistantVectorStore - credential not provided!`
            )
        }
        const files = req.files ?? []
        const uploadFiles: { filePath: string; fileName: string }[] = []

        if (Array.isArray(files)) {
            for (const file of files) {
                // Address file name with special characters: https://github.com/expressjs/multer/issues/1104
                file.originalname = Buffer.from(file.originalname, 'latin1').toString('utf8')

                // Validate file extension, MIME type, and content to prevent security vulnerabilities
                validateFileMimeTypeAndExtensionMatch(file.originalname, file.mimetype)

                uploadFiles.push({
                    filePath: file.path ?? file.key,
                    fileName: file.originalname
                })
            }
        }

        const workspaceId = requireWorkspaceId(req, 'openaiAssistantsVectorStoreController.uploadFilesToAssistantVectorStore')
        const apiResponse = await openAIAssistantVectorStoreService.uploadFilesToAssistantVectorStore(
            req.query.credential as string,
            storeId,
            uploadFiles,
            workspaceId
        )
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const deleteFilesFromAssistantVectorStore = async (req: Request, res: Response, next: NextFunction) => {
    try {
        requireRequestBody(req, 'openaiAssistantsVectorStoreController.deleteFilesFromAssistantVectorStore')
        const storeId = requireParamId(req, 'openaiAssistantsVectorStoreController.deleteFilesFromAssistantVectorStore')
        if (typeof req.query === 'undefined' || !req.query.credential) {
            throw new InternalFlowiseError(
                StatusCodes.PRECONDITION_FAILED,
                `Error: openaiAssistantsVectorStoreController.deleteFilesFromAssistantVectorStore - credential not provided!`
            )
        }
        const workspaceId = requireWorkspaceId(req, 'openaiAssistantsVectorStoreController.deleteFilesFromAssistantVectorStore')
        const apiResponse = await openAIAssistantVectorStoreService.deleteFilesFromAssistantVectorStore(
            req.query.credential as string,
            storeId,
            req.body.file_ids,
            workspaceId
        )
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

export default {
    getAssistantVectorStore,
    listAssistantVectorStore,
    createAssistantVectorStore,
    updateAssistantVectorStore,
    deleteAssistantVectorStore,
    uploadFilesToAssistantVectorStore,
    deleteFilesFromAssistantVectorStore
}
