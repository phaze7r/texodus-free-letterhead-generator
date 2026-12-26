import assert from 'node:assert/strict'
import { fillLetter, letterTemplates, unfilled } from '../src/lib/letters.ts'

const details = {
  employerName: 'Ann $& Lee', employerDesignation: 'Analyst', companyName: 'Acme',
  employeeName: 'Bo', employeeTitle: 'CEO', letterBody: '[Date] [Recipient Name], [Company Name] [Salary] [constructor]',
}
assert.equal(fillLetter(details, '1 May 2027'), '1 May 2027 Ann $& Lee, Acme [Salary] [constructor]')
assert.deepEqual(unfilled('[A] x [A] [B]'), ['[A]', '[B]'])
assert.equal(new Set(letterTemplates.map((t) => t.name)).size, letterTemplates.length)
console.log('letters ok')

const { clean, limits } = await import('../src/lib/limits.ts')
assert.equal(clean('employeePhone', '+92 (302) abc 981-1396!'), '+92 (302)  981-1396')
assert.equal(clean('employeeName', "Zoë O'Brien 3rd <b>"), "Zoë O'Brien rd b")
assert.equal(clean('employerName', 'محمد علي'), 'محمد علي')
assert.equal(clean('letterBody', 'a'.repeat(5000)).length, limits.letterBody.max)
assert.ok(letterTemplates.every((t) => t.body.length < limits.letterBody.max))
console.log('limits ok')
