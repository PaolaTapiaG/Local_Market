export function buildCircularSegments<TItem extends { label: string }>(
  items: TItem[],
  circumference: number,
  readPercent: (item: TItem) => number,
) {
  let offset = 0

  return items.map((item, index) => {
    const percent = clampPercent(readPercent(item))
    const dash = (percent / 100) * circumference
    const segment = {
      dash,
      gap: Math.max(0, circumference - dash),
      item,
      key: `${item.label}-${index}`,
      offset,
      percent,
    }
    offset += dash
    return segment
  })
}

export function clampPercent(value: number) {
  return Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0
}
