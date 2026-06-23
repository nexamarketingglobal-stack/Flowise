const mockValidateMimeTypeAndExtensionMatch = jest.fn()
const mockFilterAllowedUploadMimeTypes = jest.fn()

jest.mock(
    'flowise-components',
    () => ({
        validateMimeTypeAndExtensionMatch: mockValidateMimeTypeAndExtensionMatch,
        filterAllowedUploadMimeTypes: mockFilterAllowedUploadMimeTypes
    }),
    { virtual: true }
)

import { validateFileMimeTypeAndExtensionMatch, sanitizeAllowedUploadMimeTypesFromConfig } from './fileValidation'
import { InternalFlowiseError } from '../errors/internalFlowiseError'

beforeEach(() => {
    jest.clearAllMocks()
})

describe('validateFileMimeTypeAndExtensionMatch', () => {
    it('does not throw when underlying validation passes', () => {
        mockValidateMimeTypeAndExtensionMatch.mockImplementation(() => {})
        expect(() => validateFileMimeTypeAndExtensionMatch('doc.pdf', 'application/pdf')).not.toThrow()
        expect(mockValidateMimeTypeAndExtensionMatch).toHaveBeenCalledWith('doc.pdf', 'application/pdf')
    })

    it('throws InternalFlowiseError when underlying validation fails', () => {
        mockValidateMimeTypeAndExtensionMatch.mockImplementation(() => {
            throw new Error('MIME type mismatch')
        })
        expect(() => validateFileMimeTypeAndExtensionMatch('evil.exe', 'image/png')).toThrow(InternalFlowiseError)
    })

    it('wraps the original error message', () => {
        mockValidateMimeTypeAndExtensionMatch.mockImplementation(() => {
            throw new Error('extension does not match')
        })
        try {
            validateFileMimeTypeAndExtensionMatch('file.txt', 'image/jpeg')
        } catch (e: any) {
            expect(e.message).toContain('extension does not match')
            expect(e.statusCode).toBe(400)
        }
    })
})

describe('sanitizeAllowedUploadMimeTypesFromConfig', () => {
    it('returns filtered MIME types as comma-separated string', () => {
        mockFilterAllowedUploadMimeTypes.mockReturnValue(['image/png', 'image/jpeg'])
        const result = sanitizeAllowedUploadMimeTypesFromConfig('image/png, image/jpeg, application/x-msdownload')
        expect(mockFilterAllowedUploadMimeTypes).toHaveBeenCalledWith(['image/png', 'image/jpeg', 'application/x-msdownload'])
        expect(result).toBe('image/png,image/jpeg')
    })

    it('returns empty string for empty input', () => {
        mockFilterAllowedUploadMimeTypes.mockReturnValue([])
        const result = sanitizeAllowedUploadMimeTypesFromConfig('')
        expect(result).toBe('')
    })

    it('returns empty string for non-string input', () => {
        const result = sanitizeAllowedUploadMimeTypesFromConfig(null as unknown as string)
        expect(result).toBe('')
    })

    it('trims whitespace from individual types', () => {
        mockFilterAllowedUploadMimeTypes.mockReturnValue(['text/plain'])
        sanitizeAllowedUploadMimeTypesFromConfig('  text/plain  ,  ')
        expect(mockFilterAllowedUploadMimeTypes).toHaveBeenCalledWith(['text/plain'])
    })
})
