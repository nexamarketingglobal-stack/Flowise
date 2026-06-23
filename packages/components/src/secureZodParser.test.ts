import { SecureZodSchemaParser } from './secureZodParser'

describe('SecureZodSchemaParser', () => {
    describe('basic types', () => {
        it('parses z.object with z.string()', () => {
            const schema = SecureZodSchemaParser.parseZodSchema('z.object({ name: z.string() })')
            const result = schema.parse({ name: 'Alice' })
            expect(result).toEqual({ name: 'Alice' })
        })

        it('parses z.object with z.number()', () => {
            const schema = SecureZodSchemaParser.parseZodSchema('z.object({ age: z.number() })')
            const result = schema.parse({ age: 30 })
            expect(result).toEqual({ age: 30 })
        })

        it('parses z.object with z.boolean()', () => {
            const schema = SecureZodSchemaParser.parseZodSchema('z.object({ active: z.boolean() })')
            const result = schema.parse({ active: true })
            expect(result).toEqual({ active: true })
        })

        it('parses z.object with z.date()', () => {
            const schema = SecureZodSchemaParser.parseZodSchema('z.object({ createdAt: z.date() })')
            const date = new Date()
            const result = schema.parse({ createdAt: date })
            expect(result).toEqual({ createdAt: date })
        })
    })

    describe('modifiers', () => {
        it('handles .optional() modifier', () => {
            const schema = SecureZodSchemaParser.parseZodSchema('z.object({ name: z.string().optional() })')
            expect(schema.parse({})).toEqual({})
            expect(schema.parse({ name: 'Bob' })).toEqual({ name: 'Bob' })
        })

        it('handles .max() modifier on string', () => {
            const schema = SecureZodSchemaParser.parseZodSchema('z.object({ name: z.string().max(5) })')
            expect(() => schema.parse({ name: 'toolong' })).toThrow()
            expect(schema.parse({ name: 'ok' })).toEqual({ name: 'ok' })
        })

        it('handles .min() modifier on string', () => {
            const schema = SecureZodSchemaParser.parseZodSchema('z.object({ name: z.string().min(3) })')
            expect(() => schema.parse({ name: 'ab' })).toThrow()
            expect(schema.parse({ name: 'abc' })).toEqual({ name: 'abc' })
        })

        it('handles .describe() modifier', () => {
            const schema = SecureZodSchemaParser.parseZodSchema('z.object({ name: z.string().describe("user name") })')
            const result = schema.parse({ name: 'test' })
            expect(result).toEqual({ name: 'test' })
        })

        it('handles .default() modifier', () => {
            const schema = SecureZodSchemaParser.parseZodSchema('z.object({ count: z.number().default(0) })')
            expect(schema.parse({})).toEqual({ count: 0 })
        })

        it('handles chained modifiers', () => {
            const schema = SecureZodSchemaParser.parseZodSchema('z.object({ name: z.string().min(1).max(10).optional() })')
            expect(schema.parse({})).toEqual({})
            expect(schema.parse({ name: 'hello' })).toEqual({ name: 'hello' })
        })
    })

    describe('enum type', () => {
        it('parses z.enum with string values', () => {
            const schema = SecureZodSchemaParser.parseZodSchema('z.object({ status: z.enum(["active", "inactive"]) })')
            expect(schema.parse({ status: 'active' })).toEqual({ status: 'active' })
            expect(() => schema.parse({ status: 'unknown' })).toThrow()
        })
    })

    describe('nested objects', () => {
        it('parses nested z.object', () => {
            const schema = SecureZodSchemaParser.parseZodSchema('z.object({ user: z.object({ name: z.string(), age: z.number() }) })')
            const result = schema.parse({ user: { name: 'Alice', age: 30 } })
            expect(result).toEqual({ user: { name: 'Alice', age: 30 } })
        })

        it('parses nested object with optional modifier', () => {
            const schema = SecureZodSchemaParser.parseZodSchema('z.object({ data: z.object({ value: z.string() }).optional() })')
            expect(schema.parse({})).toEqual({})
        })
    })

    describe('arrays', () => {
        it('parses z.array of simple types', () => {
            const schema = SecureZodSchemaParser.parseZodSchema('z.object({ tags: z.array(z.string()) })')
            expect(schema.parse({ tags: ['a', 'b'] })).toEqual({ tags: ['a', 'b'] })
        })

        it('parses z.array of objects', () => {
            const schema = SecureZodSchemaParser.parseZodSchema('z.object({ items: z.array(z.object({ name: z.string() })) })')
            const result = schema.parse({ items: [{ name: 'item1' }] })
            expect(result).toEqual({ items: [{ name: 'item1' }] })
        })

        it('parses z.array with modifiers', () => {
            const schema = SecureZodSchemaParser.parseZodSchema('z.object({ items: z.array(z.string()).optional() })')
            expect(schema.parse({})).toEqual({})
        })
    })

    describe('multiple properties', () => {
        it('parses multiple fields of mixed types', () => {
            const schema = SecureZodSchemaParser.parseZodSchema('z.object({ name: z.string(), age: z.number(), active: z.boolean() })')
            const result = schema.parse({ name: 'Bob', age: 25, active: true })
            expect(result).toEqual({ name: 'Bob', age: 25, active: true })
        })
    })

    describe('error handling', () => {
        it('throws for schema not starting with z.object()', () => {
            expect(() => SecureZodSchemaParser.parseZodSchema('z.string()')).toThrow('Schema must start with z.object()')
        })

        it('throws for unsupported type', () => {
            expect(() => SecureZodSchemaParser.parseZodSchema('z.object({ x: z.bigint() })')).toThrow('Unsupported')
        })

        it('throws for missing z. prefix', () => {
            expect(() => SecureZodSchemaParser.parseZodSchema('z.object({ x: string() })')).toThrow()
        })

        it('handles comments in schema string', () => {
            const schema = SecureZodSchemaParser.parseZodSchema(
                `z.object({
                    // name field
                    name: z.string()
                })`
            )
            expect(schema.parse({ name: 'test' })).toEqual({ name: 'test' })
        })

        it('handles multi-line comments', () => {
            const schema = SecureZodSchemaParser.parseZodSchema(
                `z.object({
                    /* the name */
                    name: z.string()
                })`
            )
            expect(schema.parse({ name: 'test' })).toEqual({ name: 'test' })
        })
    })

    describe('int modifier on number', () => {
        it('applies .int() modifier', () => {
            const schema = SecureZodSchemaParser.parseZodSchema('z.object({ count: z.number().int() })')
            expect(schema.parse({ count: 5 })).toEqual({ count: 5 })
            expect(() => schema.parse({ count: 5.5 })).toThrow()
        })
    })
})
