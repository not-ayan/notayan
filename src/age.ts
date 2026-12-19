const indiaDate = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
})

export function getAyanAge(now = new Date()) {
  const parts = indiaDate.formatToParts(now)
  const year = Number(parts.find(({ type }) => type === 'year')?.value)
  const month = Number(parts.find(({ type }) => type === 'month')?.value)
  const day = Number(parts.find(({ type }) => type === 'day')?.value)
  const hasHadBirthday = month > 10 || (month === 10 && day >= 31)
  return year - 2002 - Number(!hasHadBirthday)
}
