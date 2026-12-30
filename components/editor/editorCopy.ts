import type { SaveState } from "@/lib/editor/saving"
import type { Part } from "@/lib/editor/parts"
import type { Block } from "@/lib/email/model"

export type PartName = Block["type"] | "heading" | "stripe" | "structure" | "container"

/** A heading is a text for the model, but not for people. */
export const partName = (part: Part): PartName =>
  part.type === "text" && part.level ? "heading" : part.type

/** In the names of the steps */
const one: Record<PartName, string> = {
  stripe: "a section",
  structure: "a section",
  container: "a column",
  image: "a picture",
  text: "a text",
  heading: "a heading",
  button: "a button",
  spacer: "a space",
  divider: "a line",
  social: "social links",
  menu: "a menu",
  video: "a video",
  html: "own HTML",
}

/** People only see blocks and sections. An empty column belongs to its section. */
const parts: Record<PartName, string> = {
  stripe: "Section",
  structure: "Section",
  container: "Column",
  image: "Image",
  text: "Text",
  heading: "Heading",
  button: "Button",
  spacer: "Space",
  divider: "Line",
  social: "Social",
  menu: "Menu",
  video: "Video",
  html: "Own HTML",
}

/** The words of the editor. */
export const editorCopy = {
  canvas: "Email",
  back: "Go back",
  undo: "Undo",
  redo: "Redo",
  steps: "Steps",
  history: { open: "History", hint: "Click to go back" },
  screens: { label: "Screen", computer: "Computer", phone: "Phone" },

  parts,
  nameOf: (part: Part) => parts[partName(part)],
  columns: "Columns",
  shapes: [
    "One column",
    "Two columns",
    "Three columns",
    "Four columns",
    "One third and two thirds",
    "Two thirds and one third",
  ],

  preview: "Preview",
  export: {
    open: "Export",
    copy: "Copy the HTML",
    copied: "Copied",
    notCopied: "The browser didn't let us copy it. Download it instead.",
    download: "Download it as a file",
    long: (size: number, most: number) =>
      `This email has ${size} KB. Gmail only shows the first ${most} KB, then people have to click to see the rest. Take something out of it.`,
    localPictures:
      "SENDBOX runs on this computer only, so nobody else can see the pictures in this HTML. They work once SENDBOX is online.",
  },

  /** Every step in the history, by its name */
  did: {
    opened: "Opened",
    added: (part: PartName) => `Added ${one[part]}`,
    moved: (part: PartName) => `Moved ${one[part]}`,
    copied: (part: PartName) => `Copied ${one[part]}`,
    removed: (part: PartName) => `Removed ${one[part]}`,
    wrote: "Changed the text",
    kind: "Changed the kind of text",
    columns: "Changed the columns",
    widths: "Changed the column widths",
    showOn: "Changed where it is shown",
    phone: "Changed the columns on phones",
    picture: "Changed the picture",
    pictureRemoved: "Removed a picture",
    alt: "Changed what a picture shows",
    videoLink: "Changed the video",
    link: "Changed a link",
    menu: "Changed the menu",
    networks: "Changed the social links",
    color: "Changed a color",
    letters: "Changed the letters",
    look: "Changed the look",
    size: "Changed the size",
    width: "Changed the width",
    corners: "Changed the corners",
    align: "Changed the alignment",
    space: "Changed the space",
    html: "Changed the HTML",
    page: "Changed the whole email",
    replaced: "Used a finished email",
  },

  panel: {
    label: "Tools and settings",
    tabs: {
      elements: "Elements",
      controls: "Controls",
      page: "Page",
      preBuilt: "Pre-built",
    },
  },

  elements: {
    tip: "Click one to add it below, or drag it onto the email.",
    landing: "Click one to add it at the blue line.",
    basic: "Basic",
  },

  keep: {
    open: "Keep for later",
    name: "Name of this section",
    keep: "Keep for later",
    keeping: "Keeping…",
    done: "Kept for later",
    show: "Show it in Elements",
    again: "This didn't work. Try it once more.",
    tooBig: "This section is too big to be kept. Take something out of it.",
  },
  kept: {
    group: "Kept for later",
    more: "Show more",
    remove: "Remove",
    removeOne: (name: string) => `Remove ${name}`,
    removal: (name: string) =>
      `Do you want to remove “${name}”? It goes away for your whole team. Emails that use it stay as they are.`,
  },

  preBuilt: {
    search: "Search by name",
    nothing: "No email has this name.",
    use: "Use it",
    ask: {
      title: "Replace this email?",
      text: (name: string) =>
        `Everything in it makes room for “${name}”. You can undo it.`,
      keep: "Keep mine",
      replace: "Replace it",
    },
  },

  controls: {
    nothing: "Click something in the email",
    nothingText: "Then you can change it here.",
    way: "Where it is",
    kind: "Kind",
    kinds: {
      heading1: "Title",
      heading2: "Subtitle",
      heading3: "Small title",
      text: "Text",
    },
    letters: "Letters",
    fonts: { sans: "Sans", serif: "Serif", mono: "Mono" },
    weight: "Weight",
    weights: { normal: "Normal", bold: "Bold" },
    size: "Size",
    quickSizes: "Quick sizes",
    color: "Color",
    linkColor: "Color of links",
    align: "Align",
    aligns: { left: "Left", center: "Middle", right: "Right" },
    line: "Height of a line",
    spacing: "Between letters",
    space: "Space around it",
    look: "Look",
    corners: "Corners",
    cornersOf: { square: "Square", soft: "Soft", round: "Round" },
    words: "Words",
    wordsColor: "Color of the words",
    wordsSize: "Size of the words",
    wide: "As wide as the column",
    link: "Link",
    picture: "Picture",
    alt: "What it shows",
    altNote: "For people who can't see it",
    width: "Width",
    height: "Height",
    thickness: "Thickness",
    networks: "Networks",
    links: "Links",
    betweenLinks: "Between links",
    videoLink: "Link to the video",
    videoNote: "From YouTube, the picture comes by itself",
    html: "Your HTML",
    htmlNote: "Scripts and forms don't work in emails",
    columns: "Columns",
    background: "Background",
    spaces: {
      above: "Space above",
      below: "Space below",
      beside: "Space at the sides",
    },
    between: "Between columns",
    start: "Columns start",
    starts: { top: "At the top", middle: "In the middle" },
    onPhone: "On phones",
    onPhones: { stack: "Below", keep: "Beside" },
    round: "Round corners",
  },

  page: {
    title: "Whole email",
    background: "Background",
    color: "Color of texts",
    linkColor: "Color of links",
    buttons: "Buttons",
    buttonColor: "Color of buttons",
    buttonWords: "Words on buttons",
    width: "Width",
    note: "New blocks take these letters and colors. What you changed yourself stays.",
  },

  buttonLooks: {
    round: "Round",
    soft: "Soft corners",
    square: "Square",
    light: "Light",
    roundOutline: "Round outline",
    outline: "Outline",
    edge: "Thick edge",
    underlined: "Underlined",
  },
  socialLooks: {
    circles: "Circles",
    rounded: "Rounded",
    ownColors: "Their own colors",
    outline: "Outline",
    squareOutline: "Square outline",
    signs: "Only the signs",
  },

  /** Only where somebody has changed what the whole email says */
  backToNormal: "Back to normal",
  less: "Less",
  more: "More",
  sides: { allSame: "All sides the same", names: ["Top", "Right", "Bottom", "Left"] },
  link: { open: "Open the link", notWhole: "This isn't a whole link yet." },
  colors: {
    inEmail: "In this email",
    ready: "Ready colors",
    none: "None",
    noColor: "No color",
    own: "Your own color",
    field: "Strength and brightness",
    fieldValue: (full: string, bright: string) => `${full} strong, ${bright} bright`,
    hue: "Kind of color",
    code: "Color as a code",
  },
  items: {
    words: "Words",
    unnamed: "a link without words",
    linkOf: (name: string) => `Link of ${name}`,
    move: (name: string) => `Move ${name}`,
    remove: "Take out",
    removeOne: (name: string) => `Take out ${name}`,
    addLink: "Add a link",
    addNetwork: "Add a network",
    newLink: "New link",
  },
  showOn: {
    label: "Show on",
    computer: "Computer",
    phone: "Phone",
    last: "One of the two stays on",
    only: { computer: "Only on computers", phone: "Only on phones" },
  },

  /** Written over parts that have nothing to show yet */
  empty: {
    container: "Drop here",
    image: "Image",
    social: "Social",
    menu: "Menu",
    video: "Video",
    html: "Own HTML",
  } as Partial<Record<PartName, string>>,
  /** Pale, in place of a text without words. Never in the email that is sent. */
  emptyText: "Write something",
  emptyEmail: {
    title: "Drop something here",
    text: "or start with a finished email",
    button: "Pre-built",
  },

  picture: {
    choose: "Choose a picture",
    other: "Choose another picture",
    remove: "Take it out",
    yours: "Your picture",
    coming: "Getting the picture…",
    /** By what the API says about the file, or about all of it */
    problems: {
      INVALID: "This isn't a picture we can use. Choose a PNG, JPG or GIF.",
      REQUIRED: "This file is empty. Choose another one.",
      TOO_MANY_PIXELS: "This picture is too large. Make it smaller first.",
      CONTENT_TOO_LARGE: "This picture is over 4 MB. Make it smaller first.",
      VIDEO_NOT_FOUND: "YouTube has no such video. Check the link.",
      VIDEO_UNREACHABLE:
        "YouTube doesn't give us the picture right now. Choose one yourself, or try later.",
    } as Record<string, string>,
  },
  video: {
    /** Read out in place of its picture */
    alt: "Play the video",
  },

  move: "Drag to move",
  drop: "Drop here",
  toSection: "Select the section",
  copy: "Copy",
  remove: "Remove",
  width: "Width of the columns",
  plus: {
    open: "Add a section here",
    ready: "Ready-made section",
    empty: "Or an empty one",
    lands: "It lands here",
  },

  /** The text that somebody writes in, and the bar for it */
  writing: "Text",
  write: "Write",
  looks: { bold: "Bold", italic: "Italic", underline: "Underline" },
  wordsColor: "Color of these words",
  wordsLink: { open: "Link", label: "Where it leads", remove: "Take the link out" },

  name: "Name",
  untitled: "New email",
  save: {
    states: {
      new: "Not saved yet",
      saved: "Saved",
      saving: "Saving…",
      failed: "Not saved",
    } satisfies Record<SaveState, string>,
    again: "Try again",
    leftUnsaved:
      "Your last changes aren't saved yet. They are kept in this browser: open the email again to save them.",
    tooBig: "This email is too big to be saved. Take something out of it.",
    refused:
      "Something in this email can't be saved. Undo your last change, then go on.",
    changed: {
      title: "This email was changed somewhere else",
      text: "Keep your version as an email of its own, or open the other version. Then your last changes are gone.",
      keep: "Keep mine too",
      letGo: "Open the other",
    },
    deleted: {
      title: "This email was deleted",
      text: "Somebody deleted it while you had it open. You can save your version as a new email.",
      keep: "Save as new",
      letGo: "Let it go",
    },
    /** The name of a version that was kept */
    mine: (name: string) => `${name} (mine)`,
  },
  open: {
    gone: "This email isn't there",
    goneText: "Maybe somebody deleted it.",
    back: "Back to your emails",
    problem: "This email can't be opened",
    again: "Try again",
  },
}
