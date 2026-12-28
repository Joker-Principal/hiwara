/**
 * 系统栏（状态栏/导航栏）唤出滑动的边缘保留宽度，单位 CSS px。
 * Android WebView 下 CSS px 等同 dp，三键导航栏厚度约 48dp。
 */
export const SYSTEM_BAR_SWIPE_EDGE = 48

export interface PanEdgeSample {
  originX: number
  originY: number
  deltaX: number
  deltaY: number
  width: number
  height: number
}

/**
 * 横向为主的滑动从左右边缘开始时，可能是侧边导航栏的唤出滑动；
 * 纵向为主的滑动从上下边缘开始时，可能是底部导航栏或顶部状态栏的唤出滑动。
 */
export function isSystemBarRevealSwipe(sample: PanEdgeSample): boolean {
  const { originX, originY, deltaX, deltaY, width, height } = sample
  const horizontal = Math.abs(deltaX) >= Math.abs(deltaY)
  if (horizontal) {
    return originX < SYSTEM_BAR_SWIPE_EDGE || originX > width - SYSTEM_BAR_SWIPE_EDGE
  }
  return originY < SYSTEM_BAR_SWIPE_EDGE || originY > height - SYSTEM_BAR_SWIPE_EDGE
}
