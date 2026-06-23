import { getErrorMessage } from './error'

describe('getErrorMessage', () => {
    it('returns the message from a standard Error', () => {
        expect(getErrorMessage(new Error('something broke'))).toBe('something broke')
    })

    it('returns the message from a plain object with a message property', () => {
        expect(getErrorMessage({ message: 'custom error object' })).toBe('custom error object')
    })

    it('JSON-stringifies a non-Error object without a message property', () => {
        expect(getErrorMessage({ code: 42 })).toBe('{"code":42}')
    })

    it('JSON-stringifies a primitive number', () => {
        expect(getErrorMessage(404)).toBe('404')
    })

    it('JSON-stringifies a primitive string', () => {
        expect(getErrorMessage('raw string')).toBe('"raw string"')
    })

    it('returns "null" for null input', () => {
        expect(getErrorMessage(null)).toBe('null')
    })

    it('returns empty string for undefined input', () => {
        expect(getErrorMessage(undefined)).toBe('')
    })

    it('handles a boolean value', () => {
        expect(getErrorMessage(false)).toBe('false')
    })

    it('falls back to String() for circular references', () => {
        const circular: Record<string, unknown> = {}
        circular.self = circular
        const msg = getErrorMessage(circular)
        expect(typeof msg).toBe('string')
        expect(msg).toBe('[object Object]')
    })

    it('ignores a non-string message property', () => {
        const result = getErrorMessage({ message: 123 })
        expect(result).toBe('{"message":123}')
    })

    it('handles an array input', () => {
        expect(getErrorMessage([1, 2, 3])).toBe('[1,2,3]')
    })
})
