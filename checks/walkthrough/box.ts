export interface Box {
  x: number
  y: number
  width: number
  height: number
}

export function union(boxes: Box[]): Box | null {
  if (!boxes.length) return null
  const left = Math.min(...boxes.map((box) => box.x))
  const top = Math.min(...boxes.map((box) => box.y))
  const right = Math.max(...boxes.map((box) => box.x + box.width))
  const bottom = Math.max(...boxes.map((box) => box.y + box.height))
  return { x: left, y: top, width: right - left, height: bottom - top }
}

export function padded(box: Box, pad: number, bounds: { width: number; height: number }): Box {
  const even = (value: number) => Math.floor(value / 2) * 2
  const x = even(Math.max(0, box.x - pad))
  const y = even(Math.max(0, box.y - pad))
  const right = Math.min(bounds.width, box.x + box.width + pad)
  const bottom = Math.min(bounds.height, box.y + box.height + pad)
  return { x, y, width: even(right - x), height: even(bottom - y) }
}
