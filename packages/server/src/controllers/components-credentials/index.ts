import { Request, Response, NextFunction } from 'express'
import componentsCredentialsService from '../../services/components-credentials'
import { requireParam } from '../../utils/requestValidation'

// Get all component credentials
const getAllComponentsCredentials = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const apiResponse = await componentsCredentialsService.getAllComponentsCredentials()
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

// Get component credential via name
const getComponentByName = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const name = requireParam(req, 'name', 'componentsCredentialsController.getComponentByName')
        const apiResponse = await componentsCredentialsService.getComponentByName(name)
        return res.json(apiResponse)
    } catch (error) {
        next(error)
    }
}

// Returns specific component credential icon via name
const getSingleComponentsCredentialIcon = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const name = requireParam(req, 'name', 'componentsCredentialsController.getSingleComponentsCredentialIcon')
        const apiResponse = await componentsCredentialsService.getSingleComponentsCredentialIcon(name)
        return res.sendFile(apiResponse)
    } catch (error) {
        next(error)
    }
}

export default {
    getAllComponentsCredentials,
    getComponentByName,
    getSingleComponentsCredentialIcon
}
