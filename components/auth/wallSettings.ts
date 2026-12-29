/** Everything adjustable about the moving wall of emails. Sizes in px. */
export const wallSettings = {
  /** Corners of the emails. */
  radius: 6,
  /** Radius of the dome. Smaller bends more. */
  curve: 430,
  /** Resting point of the dome, from the top of the panel (0 to 1). */
  centerY: 0.44,
  /** Per second, downward. */
  speed: 12,
  /** Brightness of the emails at the center (0 to 1). */
  dim: 0.38,
  /** How much darker they are at the corners (0 to 1). */
  falloff: 0.68,
  /** Left and right edges, at most 32% of the panel width. */
  fadeSide: 190,
  /** At most 36% of the panel height. */
  fadeTop: 250,
  /** From the bottom: fully hidden below the first, fully shown above the second. */
  fadeBottom: [130, 400],
  maxPixelRatio: 2,
  /** Emails near a moving mouse are pushed along with it, then flow back. */
  push: {
    /** They come close to this, and never pass it. */
    limit: 42,
    /** How quickly the push builds up along the way of the mouse. */
    strength: 0.02,
    /** The most it can build up. More holds longer before flowing back. */
    most: 2.7,
    /** How far around the mouse it is felt. */
    radius: 205,
    /** Speed of the mouse, per second: nothing below the first, all of it from the second. */
    startSpeed: 140,
    fullSpeed: 175,
    /** Speed at which the push builds up to half of the most. */
    halfSpeed: 165,
    /** Seconds in which the push shrinks to about a third. */
    settle: 0.8,
    /** Seconds the emails lag behind it. */
    delay: 0.08,
    /** How long the streaks are while the mouse moves. */
    smear: 38,
    /** Seconds in which the streaks shrink to about a third. */
    smearSettle: 0.35,
    /** How far the emails wobble at the sides of the way of the mouse. 0 is off. */
    waves: 1.8,
    /** From one wave to the next, on average. */
    waveSize: 30,
    /** Distance between the points where this is worked out. */
    spacing: 32,
  },
} as const

/**
 * The block of emails that repeats without end, and its picture. The picture
 * shows exactly this block, at twice the size. An email takes one cell, two
 * rows, two columns, or both.
 */
export const wallGrid = {
  src: "/login/email-tiles.webp",
  /** At the center of the dome, 4:5. */
  cellWidth: 104,
  cellHeight: 130,
  gap: 10,
  columns: 8,
  rows: 7,
  /** How much higher the next block to the right sits. */
  drop: 444,
  /** How far down each column starts. */
  starts: [0, 0, 56, 56, 56, 104, 104, 46],
  /** Column, row, columns wide, rows tall. */
  emails: [
    [2, 4, 2, 2], // Record player
    [5, 0, 2, 2], // Homes
    [5, 4, 2, 2], // Mountain trip
    [3, 3, 2, 1], // Parcel update
    [0, 3, 2, 1], // Concert ticket
    [0, 0, 2, 1], // Coupon
    [3, 6, 2, 1], // Shoe basket
    [2, 2, 2, 1], // Gift card
    [3, 1, 2, 1], // Boarding pass
    [2, 0, 2, 1], // Weekly report
    [1, 1, 1, 2], // Recipe
    [7, 2, 1, 2], // Lamp launch
    [1, 4, 1, 2], // Skin care
    [4, 4, 1, 2], // Order receipt
    [5, 2, 1, 2], // Phone app
    [0, 1, 1, 2], // Watch launch
    [0, 4, 1, 2], // Newsletter
    [7, 5, 1, 2], // Bread shop
    [4, 0, 1, 1], // Coffee is back
    [7, 0, 1, 1], // Reading list
    [2, 1, 1, 1], // Short note
    [7, 1, 1, 1], // Reminder
    [4, 2, 1, 1], // Password reset
    [6, 2, 1, 1], // Sign-in code
    [2, 3, 1, 1], // Review stars
    [6, 3, 1, 1], // Invoice
    [7, 4, 1, 1], // Welcome
    [0, 6, 1, 1], // Invitation
    [1, 6, 1, 1], // Founder letter
    [2, 6, 1, 1], // Clinic survey
    [5, 6, 1, 1], // Thank you
    [6, 6, 1, 1], // Trial ending
  ],
} as const

/** From one cell to the next, and from one block to the next. */
export const wallPitch = {
  x: wallGrid.cellWidth + wallGrid.gap,
  y: wallGrid.cellHeight + wallGrid.gap,
  blockHeight: (wallGrid.cellHeight + wallGrid.gap) * wallGrid.rows,
}
