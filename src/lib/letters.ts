import type { LetterDetails } from './types'

export interface LetterTemplate {
  group: string
  name: string
  body: string
}

// Tokens are filled in as the letter is drawn; other [brackets] are for the writer to replace.
const TOKENS: Record<string, keyof LetterDetails> = {
  'Recipient Name': 'employerName',
  'Recipient Designation': 'employerDesignation',
  'Company Name': 'companyName',
  'Your Name': 'employeeName',
  'Your Title': 'employeeTitle',
}

export function fillLetter(details: LetterDetails, date: string) {
  return details.letterBody.replace(/\[([^\]\n]+)\]/g, (token, key: string) => {
    if (key === 'Date') return date || token
    return Object.hasOwn(TOKENS, key) ? String(details[TOKENS[key]] || token) : token
  })
}

/** Brackets still in the finished letter. */
export function unfilled(text: string) {
  return [...new Set(text.match(/\[[^\]\n]+\]/g))]
}

const letter = (subject: string, ...paragraphs: string[]) =>
  [`[Date]`, `Subject: ${subject}`, `Dear [Recipient Name],`, ...paragraphs, `Sincerely,`].join('\n\n')

const to = (group: string, name: string, subject: string, ...paragraphs: string[]): LetterTemplate => ({
  group,
  name,
  body: letter(subject, ...paragraphs),
})

export const letterTemplates: LetterTemplate[] = [
  to('Hiring', 'Job offer', 'Offer of employment',
    'We are pleased to offer you the position of [Recipient Designation] at [Company Name].',
    'Your start date will be [Start Date] with a monthly salary of [Salary]. Please confirm your acceptance by [Reply Date].'),
  to('Hiring', 'Internship offer', 'Internship offer',
    '[Company Name] is happy to offer you an internship as [Recipient Designation], from [Start Date] to [End Date].',
    'During this time you will work with our team on real projects. Please confirm your acceptance by [Reply Date].'),
  to('Hiring', 'Appointment confirmation', 'Confirmation of appointment',
    'We are delighted to confirm your appointment as [Recipient Designation] at [Company Name].',
    'We look forward to the energy and perspective you will bring to the team.'),
  to('Hiring', 'Interview invitation', 'Interview invitation',
    'Thank you for applying for the role of [Recipient Designation] at [Company Name].',
    'We would like to meet you on [Interview Date] at [Interview Time]. Please let us know whether this suits you.'),
  to('Certificates', 'Experience letter', 'Experience certificate',
    'This is to certify that you worked with [Company Name] as [Recipient Designation] from [Start Date] to [End Date].',
    'During this period you showed dedication and professionalism. We wish you the very best.'),
  to('Certificates', 'Employment verification', 'Proof of employment',
    'This letter confirms that you are employed by [Company Name] as [Recipient Designation] since [Start Date].',
    'It is issued at your request for [Purpose].'),
  to('Certificates', 'Recommendation', 'Letter of recommendation',
    'I am glad to recommend you for the role of [Recipient Designation]. As [Your Title] at [Company Name], I have seen your work closely.',
    'You are skilled, reliable and a pleasure to work with. You would be an asset to any organisation.'),
  to('Career changes', 'Promotion', 'Promotion to [Recipient Designation]',
    'It gives me great pleasure to inform you of your promotion to [Recipient Designation], effective [Effective Date].',
    'This recognises your outstanding performance and commitment to [Company Name]. Congratulations!'),
  to('Career changes', 'Salary revision', 'Salary revision',
    'We are pleased to inform you that your salary as [Recipient Designation] is revised to [New Salary], effective [Effective Date].',
    'This reflects our appreciation for your hard work and results.'),
  to('Conduct and exit', 'Warning', 'Formal warning',
    'This letter is a formal warning regarding [Issue], which occurred on [Incident Date].',
    'We expect this to be corrected by [Review Date]. Please contact us if you wish to discuss it.'),
  to('Conduct and exit', 'Termination', 'End of employment',
    'We regret to inform you that your employment with [Company Name] as [Recipient Designation] will end on [Last Day].',
    'Your final settlement and documents will be arranged by that date.'),
  to('Conduct and exit', 'Resignation', 'Resignation',
    'Please accept my resignation from the position of [Your Title] at [Company Name]. My last working day will be [Last Day].',
    'Thank you for the opportunities and support. I will help make the handover smooth.'),
  to('Conduct and exit', 'Relieving letter', 'Relieving letter',
    'We accept your resignation from the position of [Recipient Designation]. You are relieved of your duties at [Company Name] as of [Last Day].',
    'We confirm that your handover is complete and wish you success.'),
  to('Business', 'Invoice cover', 'Invoice [Invoice Number]',
    'Please find enclosed invoice [Invoice Number] for [Amount], covering [Service].',
    'Payment is due by [Due Date]. Thank you for your business with [Company Name].'),
  to('Business', 'Quotation cover', 'Quotation for [Service]',
    'Thank you for your interest in [Company Name]. Our quotation for [Service] is [Amount].',
    'It is valid until [Valid Until]. We would be glad to answer any questions.'),
  to('Business', 'Payment reminder', 'Payment reminder',
    'Our records show that [Amount] for invoice [Invoice Number] was due on [Due Date] and is still open.',
    'If you have already paid, please ignore this letter. Otherwise we would be grateful for payment soon.'),
]

export const templateGroups = [...new Set(letterTemplates.map((t) => t.group))]
