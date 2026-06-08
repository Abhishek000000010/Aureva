/**
 * MFapi returns dates as "dd-mm-yyyy" strings, newest first.
 * This function parses and sorts them oldest → newest for charting.
 */
export function parseNavData(rawData) {
  return rawData
    .map((entry) => {
      const [dd, mm, yyyy] = entry.date.split('-');
      return {
        date: new Date(`${yyyy}-${mm}-${dd}`),
        nav: parseFloat(entry.nav),
      };
    })
    .filter((e) => !isNaN(e.nav) && !isNaN(e.date.getTime()))
    .sort((a, b) => a.date - b.date); // oldest first
}

export function filterByRange(data, range) {
  if (range === 'All') return data;
  const yearsMap = { '1Y': 1, '3Y': 3, '5Y': 5 };
  const years = yearsMap[range] || 5;
  const cutoff = new Date();
  cutoff.setFullYear(cutoff.getFullYear() - years);
  return data.filter((e) => e.date >= cutoff);
}

export function formatDateForChart(date) {
  return date.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
}
