import type { Inside, TagColor } from "@/lib/folders"

const emails = (count: number) => (count === 1 ? "1 email" : `${count} emails`)
const folders = (count: number) => (count === 1 ? "1 folder" : `${count} folders`)

/** Without what there is none of */
const parts = (inside: Inside) =>
  [
    inside.emails && emails(inside.emails),
    inside.folders && folders(inside.folders),
  ].filter(Boolean)

/** "12 emails and 3 folders" */
const all = (inside: Inside) => parts(inside).join(" and ")

/** The words for the folders of the saved emails. */
export const foldersCopy = {
  /** All folders are here. */
  top: "Emails",
  /** The emails that are in no folder */
  uncategorized: "Uncategorized",
  seeAll: "See all",
  path: "Where you are",
  between: "More folders",
  folders: "Folders",
  emails: "Emails",
  all,
  /** On a folder */
  holds: (inside: Inside) => parts(inside).join(", ") || "Empty",

  newFolder: "New folder",
  options: (name: string) => `Options for ${name}`,
  rename: "Rename",
  move: "Move to…",
  tags: "Tags",
  color: "Color",
  delete: "Delete",

  coloring: { normal: "Normal", done: "Color changed", undone: "Color changed back" },

  name: {
    label: "Name",
    create: "Create",
    creating: "Creating…",
    save: "Save",
    saving: "Saving…",
    cancel: "Cancel",
    renameTitle: "Rename folder",
  },

  choose: (name: string) => `Choose ${name}`,
  chosen: {
    label: "What is chosen",
    count: (count: number) => `${count} chosen`,
    done: "Let go",
    most: (most: number) => `You can choose up to ${most} at once.`,
  },

  /** One by its name, more by the first one */
  several: (name: string, count: number) =>
    count > 1 ? `${name} and ${count - 1} more` : name,

  moving: {
    title: (what: string) => `Move ${what}`,
    tree: "Folders",
    open: (name: string) => `Open ${name}`,
    close: (name: string) => `Close ${name}`,
    here: "It is here now",
    itself: "Can't go into itself",
    yes: "Move here",
    moving: "Moving…",
    done: (to: string) => `Moved to ${to}`,
    undo: "Undo",
    undone: "Everything is back where it was.",
  },

  deleting: {
    title: "Confirm deletion",
    yes: "Yes, delete",
    doing: "Deleting…",
    cancel: "Cancel",
    text: (what: string, count: number, inside: Inside) =>
      all(inside)
        ? `Delete ${what}, with ${all(inside)} in ${count > 1 ? "them" : "it"}?`
        : `Delete ${what}?`,
    done: (what: string) => `Deleted ${what}`,
  },

  tagging: {
    title: (name: string) => `Tags on ${name}`,
    list: "Tags",
    none: "No tags yet. Make the first one below.",
    newTag: "New tag",
    editTag: "Change tag",
    name: "Name",
    color: "Color",
    add: "Add",
    save: "Save",
    back: "Cancel",
    edit: (name: string) => `Change ${name}`,
    remove: "Remove",
    removal: (name: string, count: number) =>
      count
        ? `Remove “${name}” from ${folders(count)}? This can't be undone.`
        : `Remove “${name}”? This can't be undone.`,
    yes: "Yes, remove",
    full: (most: number) => `A folder can have up to ${most} tags.`,
    colors: {
      red: "Red",
      orange: "Orange",
      yellow: "Yellow",
      green: "Green",
      blue: "Blue",
      purple: "Purple",
      pink: "Pink",
      gray: "Gray",
    } satisfies Record<TagColor, string>,
  },

  empty: {
    title: "Nothing in here yet",
    text: "Drag emails onto this folder, or start a new one right here.",
  },

  /** In "Uncategorized", after the last one has gone into a folder */
  noneLoose: {
    title: "Nothing in here",
    text: "All your emails are in folders.",
  },

  search: {
    label: "Search emails and folders",
    title: (search: string) => `Results for “${search}”`,
    count: (inside: Inside) => all(inside) || "Nothing found",
    nothing: "Nothing found",
    nothingText: "No name or tag fits your search.",
    clear: "Clear search",
    more: "These are the first 50 folders. Add a word to find fewer.",
    lies: "In",
  },

  /** By the API's code */
  problems: {
    FOLDER_NOT_FOUND: "This folder isn't there any more.",
    NOT_FOUND: "Somebody has already deleted this.",
    FOLDER_IN_ITSELF: "A folder can't go into itself.",
    FOLDER_TOO_DEEP: "Folders can only go 10 levels deep.",
    TOO_MANY_FOLDERS: "There are already 1000 folders. Delete one first.",
    TOO_MANY_TAGS: "There are already 50 tags. Remove one first.",
  } as Record<string, string>,
  /** By the API's field code */
  names: {
    REQUIRED: "Enter a name.",
    TOO_LONG: "This name is too long.",
    INVALID: "Write the name on one line.",
    TAKEN: "There is already a tag with this name.",
  } as Record<string, string>,
}
