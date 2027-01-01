export type Device = {
  name: string
  /**
   * Of a web page on it, in CSS px, held upright. On a computer: of its screen.
   * Without one, the page is as wide as there is room for.
   */
  width?: number
}
export type DeviceKind = "desktop" | "tablet" | "mobile"

/** The first of each kind is the one it starts with. */
export const devices: Record<DeviceKind, readonly [Device, ...Device[]]> = {
  desktop: [
    { name: "Full width" },
    // The two most common screens (StatCounter, 2026)
    { name: "Laptop", width: 1536 },
    { name: "Large screen", width: 1920 },
  ],
  tablet: [
    { name: "iPad mini", width: 744 }, // 6 and A17 Pro
    { name: "iPad", width: 820 }, // 10 and A16
    { name: "iPad Pro 13″", width: 1032 }, // M4 and M5
    { name: "Galaxy Tab", width: 800 }, // S9 and A9+
  ],
  mobile: [
    { name: "iPhone", width: 402 }, // 16 Pro and 17
    { name: "iPhone Pro Max", width: 440 }, // 16 and 17
    { name: "Galaxy S", width: 360 }, // S24 to S26
    { name: "Pixel", width: 412 }, // 9 and 10
  ],
}
