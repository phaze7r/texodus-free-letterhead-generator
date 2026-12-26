// What each field accepts: a length limit, and the characters to drop as they are typed or pasted.
const PERSON = /[^\p{L}\p{M} .'’-]/gu // letters of any language
const ROLE = /[^\p{L}\p{M}\p{N} .,'’&/()-]/gu

export const limits = {
  companyName: { max: 60 },
  companyAddress: { max: 120 },
  employeeName: { max: 50, drop: PERSON },
  employeeTitle: { max: 60, drop: ROLE },
  employeeEmail: { max: 80, drop: /\s/g },
  employeePhone: { max: 20, drop: /[^0-9+ ()-]/g },
  employeeWebsite: { max: 80, drop: /\s/g },
  employerName: { max: 50, drop: PERSON },
  employerDesignation: { max: 60, drop: ROLE },
  letterBody: { max: 1800 },
} as const

export function clean(field: string, value: string) {
  const rule: { max: number; drop?: RegExp } | undefined = limits[field as keyof typeof limits]
  if (!rule) return value
  return (rule.drop ? value.replace(rule.drop, '') : value).slice(0, rule.max)
}
