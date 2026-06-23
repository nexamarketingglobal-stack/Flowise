const mockGetApiKeyById = jest.fn()
const mockGetApiKey = jest.fn()
const mockCompareKeys = jest.fn()

jest.mock('../services/apikey', () => ({
    __esModule: true,
    default: {
        getApiKeyById: mockGetApiKeyById,
        getApiKey: mockGetApiKey
    }
}))

jest.mock('./apiKey', () => ({
    compareKeys: mockCompareKeys
}))

import { validateFlowAPIKey, validateAPIKey } from './validateKey'
import { Request } from 'express'
import { ChatFlow } from '../database/entities/ChatFlow'

const makeReq = (authHeader?: string): Request =>
    ({
        headers: authHeader ? { authorization: authHeader } : {}
    } as unknown as Request)

const makeChatFlow = (apikeyid?: string, workspaceId = 'ws-1'): ChatFlow =>
    ({
        id: 'cf-1',
        apikeyid,
        workspaceId
    } as unknown as ChatFlow)

beforeEach(() => {
    jest.clearAllMocks()
})

describe('validateFlowAPIKey', () => {
    it('returns true when chatflow has no apikeyid configured', async () => {
        const result = await validateFlowAPIKey(makeReq(), makeChatFlow(undefined))
        expect(result).toBe(true)
    })

    it('returns false when apikeyid is set but no authorization header is provided', async () => {
        const result = await validateFlowAPIKey(makeReq(), makeChatFlow('key-1'))
        expect(result).toBe(false)
    })

    it('returns false when Bearer token is empty', async () => {
        const result = await validateFlowAPIKey(makeReq('Bearer '), makeChatFlow('key-1'))
        expect(result).toBe(false)
    })

    it('returns false when api key is not found', async () => {
        mockGetApiKeyById.mockResolvedValue(null)
        const result = await validateFlowAPIKey(makeReq('Bearer test-key'), makeChatFlow('key-1'))
        expect(result).toBe(false)
    })

    it('returns false when api key has no workspaceId', async () => {
        mockGetApiKeyById.mockResolvedValue({ apiSecret: 'secret', workspaceId: null })
        const result = await validateFlowAPIKey(makeReq('Bearer test-key'), makeChatFlow('key-1'))
        expect(result).toBe(false)
    })

    it('returns false when workspaceIds do not match', async () => {
        mockGetApiKeyById.mockResolvedValue({ apiSecret: 'secret', workspaceId: 'ws-other' })
        const result = await validateFlowAPIKey(makeReq('Bearer test-key'), makeChatFlow('key-1', 'ws-1'))
        expect(result).toBe(false)
    })

    it('returns false when compareKeys returns false', async () => {
        mockGetApiKeyById.mockResolvedValue({ apiSecret: 'secret', workspaceId: 'ws-1' })
        mockCompareKeys.mockReturnValue(false)
        const result = await validateFlowAPIKey(makeReq('Bearer wrong-key'), makeChatFlow('key-1', 'ws-1'))
        expect(result).toBe(false)
    })

    it('returns true when everything matches', async () => {
        mockGetApiKeyById.mockResolvedValue({ apiSecret: 'secret', workspaceId: 'ws-1' })
        mockCompareKeys.mockReturnValue(true)
        const result = await validateFlowAPIKey(makeReq('Bearer valid-key'), makeChatFlow('key-1', 'ws-1'))
        expect(result).toBe(true)
    })

    it('returns false when service throws', async () => {
        mockGetApiKeyById.mockRejectedValue(new Error('db error'))
        const result = await validateFlowAPIKey(makeReq('Bearer test-key'), makeChatFlow('key-1'))
        expect(result).toBe(false)
    })
})

describe('validateAPIKey', () => {
    it('returns isValid false when no authorization header', async () => {
        const result = await validateAPIKey(makeReq())
        expect(result).toEqual({ isValid: false })
    })

    it('returns isValid false when Bearer token is empty', async () => {
        const result = await validateAPIKey(makeReq('Bearer '))
        expect(result).toEqual({ isValid: false })
    })

    it('returns isValid false when api key is not found', async () => {
        mockGetApiKey.mockResolvedValue(null)
        const result = await validateAPIKey(makeReq('Bearer some-key'))
        expect(result).toEqual({ isValid: false })
    })

    it('returns isValid false when api key has no workspaceId', async () => {
        mockGetApiKey.mockResolvedValue({ apiSecret: 'secret', workspaceId: null })
        const result = await validateAPIKey(makeReq('Bearer some-key'))
        expect(result).toEqual({ isValid: false })
    })

    it('returns isValid false with apiKey when compareKeys fails', async () => {
        const apiKey = { apiSecret: 'secret', workspaceId: 'ws-1' }
        mockGetApiKey.mockResolvedValue(apiKey)
        mockCompareKeys.mockReturnValue(false)
        const result = await validateAPIKey(makeReq('Bearer wrong-key'))
        expect(result).toEqual({ isValid: false, apiKey })
    })

    it('returns isValid true with apiKey on success', async () => {
        const apiKey = { apiSecret: 'secret', workspaceId: 'ws-1' }
        mockGetApiKey.mockResolvedValue(apiKey)
        mockCompareKeys.mockReturnValue(true)
        const result = await validateAPIKey(makeReq('Bearer correct-key'))
        expect(result).toEqual({ isValid: true, apiKey })
    })

    it('returns isValid false when service throws', async () => {
        mockGetApiKey.mockRejectedValue(new Error('db error'))
        const result = await validateAPIKey(makeReq('Bearer some-key'))
        expect(result).toEqual({ isValid: false })
    })
})
