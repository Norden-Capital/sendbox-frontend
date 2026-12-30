import { type ApiResult, failure } from "./apiResult"
import { postApi } from "./callApi"

/** What the API gives for a picture. Explained in notes/designs-api.md. */
export type Picture = { url: string; width: number; height: number }

export const pictureTypes = "image/png,image/jpeg,image/gif"

const mostBytes = 4 * 1024 * 1024
/** Twice as wide as an email, for sharp screens. More only makes it slow. */
const mostWidth = 1600

/** Never throws, like every other call. */
export async function uploadPicture(file: File): Promise<ApiResult<Picture>> {
  const picture = (await isJpg(file)) ? await redraw(file) : file
  if (!picture) return refused("INVALID")
  // The site stops reading there, and then the answer might not arrive.
  if (picture.size > mostBytes) {
    return failure(413, "CONTENT_TOO_LARGE", "Content Too Large", "Over 4 MB.")
  }
  const form = new FormData()
  form.append("file", picture, "picture")
  return postApi<Picture>("/api/pictures", form)
}

/** The picture of a YouTube video, with a play sign on it. Takes up to 13 seconds. */
export const videoPicture = (youtubeId: string) =>
  postApi<Picture>("/api/pictures/video", { youtubeId })

function refused(code: string) {
  const { error } = failure(400, "VALIDATION_FAILED", "Bad Request", "Not a picture.")
  return { ok: false as const, error: { ...error, errors: { file: code } } }
}

/** The bytes decide, not the name of the file. */
async function isJpg(file: File) {
  try {
    const start = new Uint8Array(await file.slice(0, 3).arrayBuffer())
    return start[0] === 0xff && start[1] === 0xd8 && start[2] === 0xff
  } catch {
    // Moved or deleted since it was chosen. Sending it says so.
    return false
  }
}

/**
 * Photos of phones lie on their side with a note how to turn them, which not every
 * mail program reads. They are far too big, and say where they were taken.
 */
async function redraw(file: File) {
  try {
    const photo = await createImageBitmap(file, { imageOrientation: "from-image" })
    const canvas = document.createElement("canvas")
    const scale = Math.min(1, mostWidth / photo.width)
    canvas.width = Math.round(photo.width * scale)
    canvas.height = Math.max(Math.round(photo.height * scale), 1)
    const pen = canvas.getContext("2d")!
    pen.imageSmoothingQuality = "high"
    pen.drawImage(photo, 0, 0, canvas.width, canvas.height)
    photo.close()
    return await new Promise<Blob | null>((done) =>
      canvas.toBlob(done, "image/jpeg", 0.86)
    )
  } catch {
    return null
  }
}
