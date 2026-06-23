const mockGetChatflowById = jest.fn()
const mockIsValidUUID = jest.fn()

jest.mock('../services/chatflows', () => ({
    __esModule: true,
    default: { getChatflowById: mockGetChatflowById }
}))

jest.mock(
    'flowise-components',
    () => ({
        isValidUUID: mockIsValidUUID
    }),
    { virtual: true }
)

jest.mock('./logger', () => ({
    warn: jest.fn(),
    error: jest.fn()
}))

import {
    isPublicChatflowRequest,
    isTTSGenerateRequest,
    extractChatflowId,
    validateChatflowDomain,
    getUnauthorizedOriginError
} from './domainValidation'

beforeEach(() => {
    jest.clearAllMocks()
    mockIsValidUUID.mockReturnValue(true)
})

describe('isPublicChatflowRequest', () => {
    it('returns true for prediction URL', () => {
        expect(isPublicChatflowRequest('/api/v1/prediction/abc-123')).toBe(true)
    })

    it('returns true for public-chatbotConfig URL', () => {
        expect(isPublicChatflowRequest('/api/v1/public-chatbotConfig/abc-123')).toBe(true)
    })

    it('returns true for chatflows-streaming URL', () => {
        expect(isPublicChatflowRequest('/api/v1/chatflows-streaming/abc-123')).toBe(true)
    })

    it('returns false for a non-public URL', () => {
        expect(isPublicChatflowRequest('/api/v1/chatflows')).toBe(false)
    })

    it('returns false for empty string', () => {
        expect(isPublicChatflowRequest('')).toBe(false)
    })
})

describe('isTTSGenerateRequest', () => {
    it('returns true for exact TTS generate path', () => {
        expect(isTTSGenerateRequest('/api/v1/text-to-speech/generate')).toBe(true)
    })

    it('returns true when query params are present', () => {
        expect(isTTSGenerateRequest('/api/v1/text-to-speech/generate?foo=bar')).toBe(true)
    })

    it('returns false for other paths', () => {
        expect(isTTSGenerateRequest('/api/v1/prediction/abc')).toBe(false)
    })
})

describe('extractChatflowId', () => {
    it('extracts chatflow ID from prediction URL', () => {
        expect(extractChatflowId('/api/v1/prediction/my-flow-id')).toBe('my-flow-id')
    })

    it('extracts chatflow ID from public-chatbotConfig URL', () => {
        expect(extractChatflowId('/api/v1/public-chatbotConfig/cfg-123')).toBe('cfg-123')
    })

    it('strips query params from chatflow ID', () => {
        expect(extractChatflowId('/api/v1/prediction/abc?key=val')).toBe('abc')
    })

    it('returns null for non-matching URLs', () => {
        expect(extractChatflowId('/api/v1/chatflows')).toBeNull()
    })

    it('returns null for empty string', () => {
        expect(extractChatflowId('')).toBeNull()
    })
})

describe('validateChatflowDomain', () => {
    it('returns false for invalid UUID', async () => {
        mockIsValidUUID.mockReturnValue(false)
        const result = await validateChatflowDomain('not-a-uuid', 'https://example.com')
        expect(result).toBe(false)
    })

    it('returns false for empty chatflowId', async () => {
        const result = await validateChatflowDomain('', 'https://example.com')
        expect(result).toBe(false)
    })

    it('returns true when chatflow has no chatbotConfig', async () => {
        mockGetChatflowById.mockResolvedValue({ chatbotConfig: null })
        const result = await validateChatflowDomain('valid-uuid', 'https://example.com')
        expect(result).toBe(true)
    })

    it('returns true when allowedOrigins is empty', async () => {
        mockGetChatflowById.mockResolvedValue({
            chatbotConfig: JSON.stringify({ allowedOrigins: [] })
        })
        const result = await validateChatflowDomain('valid-uuid', 'https://example.com')
        expect(result).toBe(true)
    })

    it('returns true when allowedOrigins first entry is empty string', async () => {
        mockGetChatflowById.mockResolvedValue({
            chatbotConfig: JSON.stringify({ allowedOrigins: [''] })
        })
        const result = await validateChatflowDomain('valid-uuid', 'https://example.com')
        expect(result).toBe(true)
    })

    it('returns true when origin matches an allowed domain', async () => {
        mockGetChatflowById.mockResolvedValue({
            chatbotConfig: JSON.stringify({ allowedOrigins: ['https://example.com', 'https://other.com'] })
        })
        const result = await validateChatflowDomain('valid-uuid', 'https://example.com')
        expect(result).toBe(true)
    })

    it('returns false when origin does not match any allowed domain', async () => {
        mockGetChatflowById.mockResolvedValue({
            chatbotConfig: JSON.stringify({ allowedOrigins: ['https://allowed.com'] })
        })
        const result = await validateChatflowDomain('valid-uuid', 'https://not-allowed.com')
        expect(result).toBe(false)
    })

    it('passes workspaceId to service when provided', async () => {
        mockGetChatflowById.mockResolvedValue({ chatbotConfig: null })
        await validateChatflowDomain('valid-uuid', 'https://example.com', 'ws-1')
        expect(mockGetChatflowById).toHaveBeenCalledWith('valid-uuid', 'ws-1')
    })

    it('returns false when service throws', async () => {
        mockGetChatflowById.mockRejectedValue(new Error('db error'))
        const result = await validateChatflowDomain('valid-uuid', 'https://example.com')
        expect(result).toBe(false)
    })
})

describe('getUnauthorizedOriginError', () => {
    it('returns custom error message from chatbotConfig', async () => {
        mockGetChatflowById.mockResolvedValue({
            chatbotConfig: JSON.stringify({ allowedOriginsError: 'Custom blocked message' })
        })
        const result = await getUnauthorizedOriginError('cf-1')
        expect(result).toBe('Custom blocked message')
    })

    it('returns default message when no custom error is configured', async () => {
        mockGetChatflowById.mockResolvedValue({
            chatbotConfig: JSON.stringify({})
        })
        const result = await getUnauthorizedOriginError('cf-1')
        expect(result).toBe('This site is not allowed to access this chatbot')
    })

    it('returns default message when chatflow has no chatbotConfig', async () => {
        mockGetChatflowById.mockResolvedValue({ chatbotConfig: null })
        const result = await getUnauthorizedOriginError('cf-1')
        expect(result).toBe('This site is not allowed to access this chatbot')
    })

    it('returns default message when service throws', async () => {
        mockGetChatflowById.mockRejectedValue(new Error('db error'))
        const result = await getUnauthorizedOriginError('cf-1')
        expect(result).toBe('This site is not allowed to access this chatbot')
    })

    it('passes workspaceId to service when provided', async () => {
        mockGetChatflowById.mockResolvedValue({ chatbotConfig: null })
        await getUnauthorizedOriginError('cf-1', 'ws-1')
        expect(mockGetChatflowById).toHaveBeenCalledWith('cf-1', 'ws-1')
    })
})
