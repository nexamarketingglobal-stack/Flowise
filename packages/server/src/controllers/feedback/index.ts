import { Request, Response, NextFunction } from 'express'
import feedbackService from '../../services/feedback'
import { validateFeedbackForCreation, validateFeedbackForUpdate } from '../../services/feedback/validation'
import { requireRequestBody, requireParamId } from '../../utils/requestValidation'

const getAllChatMessageFeedback = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const chatflowid = requireParamId(req, 'feedbackController.getAllChatMessageFeedback')
        const chatId = req.query?.chatId as string | undefined
        const sortOrder = req.query?.order as string | undefined
        const startDate = req.query?.startDate as string | undefined
        const endDate = req.query?.endDate as string | undefined
        const apiResponse = await feedbackService.getAllChatMessageFeedback(chatflowid, chatId, sortOrder, startDate, endDate)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const createChatMessageFeedbackForChatflow = async (req: Request, res: Response, next: NextFunction) => {
    try {
        requireRequestBody(req, 'feedbackController.createChatMessageFeedbackForChatflow')
        await validateFeedbackForCreation(req.body)
        const apiResponse = await feedbackService.createChatMessageFeedbackForChatflow(req.body)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

const updateChatMessageFeedbackForChatflow = async (req: Request, res: Response, next: NextFunction) => {
    try {
        requireRequestBody(req, 'feedbackController.updateChatMessageFeedbackForChatflow')
        const id = requireParamId(req, 'feedbackController.updateChatMessageFeedbackForChatflow')
        await validateFeedbackForUpdate(id, req.body)
        const apiResponse = await feedbackService.updateChatMessageFeedbackForChatflow(id, req.body)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

export default {
    getAllChatMessageFeedback,
    createChatMessageFeedbackForChatflow,
    updateChatMessageFeedbackForChatflow
}
