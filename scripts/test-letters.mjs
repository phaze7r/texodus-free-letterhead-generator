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
