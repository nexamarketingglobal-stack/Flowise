jest.mock('flowise-components', () => ({}), { virtual: true })

import { SSEStreamer } from './SSEStreamer'
import { Response } from 'express'

const mockResponse = (): Response => {
    const res: Partial<Response> = {
        write: jest.fn().mockReturnValue(true),
        end: jest.fn()
    }
    return res as Response
}

let streamer: SSEStreamer

beforeEach(() => {
    streamer = new SSEStreamer()
})

describe('SSEStreamer', () => {
    describe('client management', () => {
        it('hasClient returns false for unknown chatId', () => {
            expect(streamer.hasClient('unknown')).toBe(false)
        })

        it('hasClient returns true after adding a client', () => {
            streamer.addClient('chat-1', mockResponse())
            expect(streamer.hasClient('chat-1')).toBe(true)
        })

        it('addExternalClient registers a client', () => {
            streamer.addExternalClient('ext-1', mockResponse())
            expect(streamer.hasClient('ext-1')).toBe(true)
        })

        it('removeClient removes the client and sends end event', () => {
            const res = mockResponse()
            streamer.addClient('chat-1', res)
            streamer.removeClient('chat-1')
            expect(streamer.hasClient('chat-1')).toBe(false)
            expect(res.write).toHaveBeenCalled()
            expect(res.end).toHaveBeenCalled()
        })

        it('removeClient is safe when chatId does not exist', () => {
            expect(() => streamer.removeClient('nonexistent')).not.toThrow()
        })
    })

    describe('observer management', () => {
        it('hasClientOrObserver returns true for observers', () => {
            const observerRes = mockResponse()
            streamer.addClient('observer-1', observerRes)
            streamer.addObserver('source-chat', 'observer-1')
            expect(streamer.hasClientOrObserver('source-chat')).toBe(true)
        })

        it('hasClientOrObserver returns false when no client or observer', () => {
            expect(streamer.hasClientOrObserver('unknown')).toBe(false)
        })

        it('removeObserver removes a specific observer', () => {
            streamer.addClient('obs-1', mockResponse())
            streamer.addObserver('src', 'obs-1')
            expect(streamer.hasClientOrObserver('src')).toBe(true)
            streamer.removeObserver('src', 'obs-1')
            expect(streamer.hasClientOrObserver('src')).toBe(false)
        })

        it('clearObservers removes all observers for a source', () => {
            streamer.addClient('obs-1', mockResponse())
            streamer.addClient('obs-2', mockResponse())
            streamer.addObserver('src', 'obs-1')
            streamer.addObserver('src', 'obs-2')
            streamer.clearObservers('src')
            expect(streamer.hasClientOrObserver('src')).toBe(false)
        })
    })

    describe('streaming events', () => {
        it('streamTokenEvent writes token data to client', () => {
            const res = mockResponse()
            streamer.addClient('chat-1', res)
            streamer.streamTokenEvent('chat-1', 'hello')
            expect(res.write).toHaveBeenCalledTimes(1)
            const written = (res.write as jest.Mock).mock.calls[0][0]
            expect(written).toContain('"event":"token"')
            expect(written).toContain('"data":"hello"')
        })

        it('streamStartEvent only fires once per client', () => {
            const res = mockResponse()
            streamer.addClient('chat-1', res)
            streamer.streamStartEvent('chat-1', 'start-data')
            streamer.streamStartEvent('chat-1', 'start-data-2')
            expect(res.write).toHaveBeenCalledTimes(1)
        })

        it('streamCustomEvent writes with custom event type', () => {
            const res = mockResponse()
            streamer.addClient('chat-1', res)
            streamer.streamCustomEvent('chat-1', 'myEvent', { foo: 'bar' })
            const written = (res.write as jest.Mock).mock.calls[0][0]
            expect(written).toContain('"event":"myEvent"')
        })

        it('streamSourceDocumentsEvent writes sourceDocuments event', () => {
            const res = mockResponse()
            streamer.addClient('chat-1', res)
            streamer.streamSourceDocumentsEvent('chat-1', [{ doc: 1 }])
            const written = (res.write as jest.Mock).mock.calls[0][0]
            expect(written).toContain('"event":"sourceDocuments"')
        })

        it('streamAgentReasoningEvent writes agentReasoning event', () => {
            const res = mockResponse()
            streamer.addClient('chat-1', res)
            streamer.streamAgentReasoningEvent('chat-1', { step: 1 })
            const written = (res.write as jest.Mock).mock.calls[0][0]
            expect(written).toContain('"event":"agentReasoning"')
        })

        it('streamThinkingEvent writes thinking event with duration', () => {
            const res = mockResponse()
            streamer.addClient('chat-1', res)
            streamer.streamThinkingEvent('chat-1', 'thinking...', 500)
            const written = (res.write as jest.Mock).mock.calls[0][0]
            expect(written).toContain('"event":"thinking"')
            expect(written).toContain('"duration":500')
        })
    })

    describe('observer fan-out', () => {
        it('fans out writes to observers', () => {
            const clientRes = mockResponse()
            const observerRes = mockResponse()
            streamer.addClient('chat-1', clientRes)
            streamer.addClient('observer-1', observerRes)
            streamer.addObserver('chat-1', 'observer-1')
            streamer.streamTokenEvent('chat-1', 'data')
            expect(clientRes.write).toHaveBeenCalledTimes(1)
            expect(observerRes.write).toHaveBeenCalledTimes(1)
        })

        it('removes observer that throws on write', () => {
            const clientRes = mockResponse()
            const badObserverRes = mockResponse()
            ;(badObserverRes.write as jest.Mock).mockImplementation(() => {
                throw new Error('disconnected')
            })
            streamer.addClient('chat-1', clientRes)
            streamer.addClient('bad-obs', badObserverRes)
            streamer.addObserver('chat-1', 'bad-obs')
            streamer.streamTokenEvent('chat-1', 'data')
            expect(streamer.hasClient('bad-obs')).toBe(false)
        })
    })

    describe('disconnection handling', () => {
        it('removes client when write throws', () => {
            const res = mockResponse()
            ;(res.write as jest.Mock).mockImplementation(() => {
                throw new Error('client disconnected')
            })
            streamer.addClient('chat-1', res)
            streamer.streamTokenEvent('chat-1', 'data')
            expect(streamer.hasClient('chat-1')).toBe(false)
        })
    })
})
