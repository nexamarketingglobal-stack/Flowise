import { Request, Response, NextFunction } from 'express'
import flowConfigsService from '../../services/flow-configs'
import { requireParamId, requireWorkspaceId } from '../../utils/requestValidation'

const getSingleFlowConfig = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = requireParamId(req, 'flowConfigsController.getSingleFlowConfig')
        const workspaceId = requireWorkspaceId(req, 'flowConfigsController.getSingleFlowConfig')
        const apiResponse = await flowConfigsService.getSingleFlowConfig(id, workspaceId)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

export default {
    getSingleFlowConfig
}
