import { getPageAndLimitParams } from './pagination'
import { Request } from 'express'
import { InternalFlowiseError } from '../errors/internalFlowiseError'

const makeReq = (query: Record<string, string> = {}): Request =>
    ({
        query
    } as unknown as Request)

describe('getPageAndLimitParams', () => {
    it('returns defaults (-1, -1) when no query params are provided', () => {
        const result = getPageAndLimitParams(makeReq())
        expect(result).toEqual({ page: -1, limit: -1 })
    })

    it('parses page from query', () => {
        const result = getPageAndLimitParams(makeReq({ page: '3' }))
        expect(result.page).toBe(3)
        expect(result.limit).toBe(-1)
    })

    it('parses limit from query', () => {
        const result = getPageAndLimitParams(makeReq({ limit: '25' }))
        expect(result.page).toBe(-1)
        expect(result.limit).toBe(25)
    })

    it('parses both page and limit from query', () => {
        const result = getPageAndLimitParams(makeReq({ page: '2', limit: '10' }))
        expect(result).toEqual({ page: 2, limit: 10 })
    })

    it('allows page=0', () => {
        const result = getPageAndLimitParams(makeReq({ page: '0' }))
        expect(result.page).toBe(0)
    })

    it('allows limit=0', () => {
        const result = getPageAndLimitParams(makeReq({ limit: '0' }))
        expect(result.limit).toBe(0)
    })

    it('throws InternalFlowiseError for negative page', () => {
        expect(() => getPageAndLimitParams(makeReq({ page: '-1' }))).toThrow(InternalFlowiseError)
        expect(() => getPageAndLimitParams(makeReq({ page: '-1' }))).toThrow('page cannot be negative')
    })

    it('throws InternalFlowiseError for negative limit', () => {
        expect(() => getPageAndLimitParams(makeReq({ limit: '-5' }))).toThrow(InternalFlowiseError)
        expect(() => getPageAndLimitParams(makeReq({ limit: '-5' }))).toThrow('limit cannot be negative')
    })
})
