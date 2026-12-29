import { createPush, type Push } from "./wallPush"
import { wallGrid, wallPitch, wallSettings } from "./wallSettings"

/**
 * The curved wall of emails, drawn with WebGL2. Written for SENDBOX.
 *
 * One rectangle is drawn. For every pixel the shader works out which spot of a
 * flat, endless grid of emails sits behind it once that grid is bent into a
 * dome, and reads that spot from the picture of the emails. A moving mouse bends
 * the grid a little further and smears it, see wallPush.ts.
 */

const VERTEX_SHADER = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`

/** Pictures read for each pixel where the wall is smeared. An odd number. */
const SMEAR_READS = 9

const FRAGMENT_SHADER = `#version 300 es
precision highp float; precision highp sampler2D;
uniform sampler2D emails;
uniform sampler2D push;
uniform bool pushed;
uniform vec2 size, pitch, count, fadeBottom;
uniform float starts[${wallGrid.columns}];
// For every cell of the block, the email that covers it.
uniform vec4 cells[${wallGrid.columns * wallGrid.rows}];
uniform float drop, dpr, gap, radius, curve, centerY, shift, dim, falloff, fadeSide, fadeTop, spacing, smear, waves, waveSize;
out vec4 color;

// Push (xy) and smear (zw) at this place. A cubic curve through the coarse
// points: straight lines between them would show as kinks in the tile edges.
vec4 pushAt(vec2 px){
  vec2 t = px / spacing - .5, i = floor(t), f = t - i, h = 1. - f;
  vec2 w0 = h * h * h / 6., w1 = (4. - 6. * f * f + 3. * f * f * f) / 6.;
  vec2 w3 = f * f * f / 6., low = w0 + w1, high = 1. - low;
  vec2 count = vec2(textureSize(push, 0));
  vec2 a = (i - .5 + w1 / low) / count, b = (i + 1.5 + w3 / high) / count;
  return low.y * (low.x * textureLod(push, a, 0.) + high.x * textureLod(push, vec2(b.x, a.y), 0.))
       + high.y * (low.x * textureLod(push, vec2(a.x, b.y), 0.) + high.x * textureLod(push, b, 0.));
}

// Water-like waves, from about -1 to 1, right and down. Waves of three sizes, each bent
// by the larger ones, so that no regular pattern shows.
vec2 wavesAt(vec2 p){
  p *= 6.2832 / waveSize;
  vec2 large = sin(p.yx * vec2(.52, -.47) + p * vec2(.21, .26));
  vec2 middle = sin(p.yx * vec2(-.93, .86) + p * vec2(.44, -.51) + 1.7 * large.yx);
  vec2 small = sin(p.yx * vec2(1.62, 1.75) - p * vec2(.83, .69) + 1.5 * middle.yx);
  return (.35 * large + .65 * middle + .3 * small) * (1. + .7 * large.y * middle.x);
}

// The flat, endless wall at q: brightness of the email there, how much of the spot it covers, and its rim.
// A spot is as large as dx by dy. "along" is the step between two reads of a smear, zero without one.
vec3 wallAt(vec2 q, vec2 dx, vec2 dy, float edge, vec2 along){
  // Which block, which column, which cell.
  vec2 block = pitch * count;
  float x = q.x + block.x * .5, turn = floor(x / block.x);
  x -= turn * block.x;
  int column = min(int(x / pitch.x), int(count.x) - 1);
  float y = mod(q.y - shift - starts[column] + turn * drop, block.y);
  int row = min(int(y / pitch.y), int(count.y) - 1);

  // The email covering that cell, and the place inside it, from its middle.
  vec4 email = cells[row * int(count.x) + column];
  vec2 tile = email.zw * pitch - gap, middle = (email.xy + email.zw * .5) * pitch;
  vec2 local = vec2(x, y) - middle;

  // Rounded corners and a hairline rim.
  vec2 d = abs(local) - tile * .5 + radius;
  float sd = length(max(d, 0.)) + min(max(d.x, d.y), 0.) - radius;
  edge += .5 * abs(d.x > d.y ? along.x : along.y);
  float shape = 1. - smoothstep(-edge, edge, sd);
  float rim = shape * smoothstep(-1. - edge, -1. + edge, sd);

  // Never read past the edge of this email: its neighbour is in the same picture.
  vec2 at = (middle + clamp(local, -tile * .5, tile * .5)) / block;
  return vec3(textureGrad(emails, at, dx / block, dy / block).r * shape, shape, rim);
}

void main(){
  vec2 px = vec2(gl_FragCoord.x, size.y * dpr - gl_FragCoord.y) / dpr;
  vec2 place = px - vec2(size.x * .5, size.y * centerY);
  vec4 bend = pushed ? pushAt(px) : vec4(0.);
  vec2 p = place - bend.xy;
  if (pushed) {
    // Waves only where the push changes from one place to the next, so at the sides
    // of the way of the mouse, and not inside the streaks. They sit on the pushed
    // wall and travel along with it. Calmer again where circles squeeze the wall.
    vec4 change = vec4(dFdx(bend.xy), dFdy(bend.xy)) * dpr;
    float much = pow(dot(change, change), 2.), calm = max(1. - length(bend.zw) / smear, 0.);
    p -= waves * calm * much / (much + 2. * much * much + .02) * wavesAt(p);
  }

  // Dome: distance on screen becomes an angle, so tiles grow toward the rim.
  float r = max(length(p), .001) / curve;
  vec2 q = p * atan(r) / r;
  vec2 dx = dFdx(q), dy = dFdy(q);
  float edge = .75 * max(length(dx), length(dy));

  // .7 picks a slightly sharper copy of the picture, so small tiles stay legible.
  vec3 wall;
  float streak = length(bend.zw) * dpr;
  if (streak < .5) {
    wall = wallAt(q, .7 * dx, .7 * dy, edge, vec2(0.));
  } else {
    // Several spots along the streak, the middle ones counting most. Each covers
    // the way to the next one, and stays narrow across the streak.
    vec2 way = vec2(bend.z, -bend.w) * dpr / streak;
    vec2 one = dx * way.x + dy * way.y;
    vec2 across = .7 * (dy * way.x - dx * way.y);
    vec2 next = one * streak / ${SMEAR_READS}.;
    vec2 cover = one * max(.7, streak / ${SMEAR_READS}.);
    float sum = 0.;
    for (int i = 0; i < ${SMEAR_READS}; i++) {
      float at = float(i) - ${(SMEAR_READS - 1) / 2}.;
      float weight = 1. - at * at / ${(SMEAR_READS / 2 + 0.5) ** 2}.;
      wall += weight * wallAt(q + next * at, cover, across, edge, next);
      sum += weight;
    }
    wall /= sum;
  }

  float fade = smoothstep(0., fadeSide, min(px.x, size.x - px.x))
             * smoothstep(-40., fadeTop, px.y)
             * smoothstep(fadeBottom.x, fadeBottom.y, size.y - px.y);
  float depth = 1. - falloff * smoothstep(0., 1., length(place / size) * 1.55);
  float light = (wall.x * dim * depth + wall.z * .07) * fade;

  // A pinch of noise keeps the dark fades from showing bands.
  float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5;
  float a = wall.y * fade;
  color = vec4(vec3(max(light + n / 255. * step(.001, a), 0.)), a);
}`

/**
 * Draws the wall inside `host`, and listens to the mouse on its parent because
 * the wall lies under the text. Calls `onUnavailable` when this browser cannot
 * draw it. Returns the cleanup, which also frees the graphics memory.
 */
export function createWall(host: HTMLElement, onUnavailable: () => void) {
  const canvas = document.createElement("canvas")
  canvas.className =
    "block size-full opacity-0 transition-opacity duration-1200 ease-out"
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    depth: false,
    powerPreference: "low-power",
  })
  if (!context) {
    onUnavailable()
    return () => {}
  }
  const gl = context
  const panel = host.parentElement
  host.append(canvas)

  const still = matchMedia("(prefers-reduced-motion: reduce)")
  let uniform: Record<
    "size" | "dpr" | "shift" | "fadeSide" | "fadeTop" | "pushed",
    WebGLUniformLocation | null
  > | null = null
  let frame = 0
  let last = 0
  let shift = 0
  let visible = true
  let stopped = false
  let push: Push | null = null
  /** Where the mouse is and was one frame earlier, in the window. */
  let mouse: { x: number; y: number; time: number } | null = null
  let before: { x: number; y: number } | null = null

  const onSize = new ResizeObserver(resize)
  const onView = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    update()
  })

  function resize() {
    const { clientWidth: width, clientHeight: height } = host
    if (!uniform || !width || !height) return
    const dpr = Math.min(devicePixelRatio || 1, wallSettings.maxPixelRatio)
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(uniform.size, width, height)
    gl.uniform1f(uniform.dpr, dpr)
    gl.uniform1f(
      uniform.fadeSide,
      Math.min(wallSettings.fadeSide, width * 0.32)
    )
    gl.uniform1f(uniform.fadeTop, Math.min(wallSettings.fadeTop, height * 0.36))
    push = createPush(width, height)
    sendPush()
    draw()
  }

  function draw() {
    if (!uniform) return
    gl.uniform1f(uniform.shift, shift)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  function sendPush() {
    if (!uniform || !push) return
    const { columns, rows, values, active } = push
    gl.uniform1i(uniform.pushed, active ? 1 : 0)
    gl.texImage2D(
      gl.TEXTURE_2D, 0, gl.RGBA16F, columns, rows, 0, gl.RGBA, gl.FLOAT, values
    )
  }

  /** Only movement counts, so entering or resting changes nothing. */
  function onMove(event: PointerEvent) {
    if (event.pointerType === "touch" || !moves()) return
    const { clientX: x, clientY: y, timeStamp: time } = event
    if (!mouse || time - mouse.time > 200) startAt(x, y)
    mouse = { x, y, time }
  }

  function startAt(x: number, y: number) {
    before = { x, y }
    push?.forgetSpeed()
  }

  function onLeave() {
    mouse = before = null
  }

  function followMouse(seconds: number) {
    if (!mouse || !before || !seconds) return
    const { left, top } = host.getBoundingClientRect()
    push?.move(
      before.x - left, before.y - top, mouse.x - left, mouse.y - top, seconds
    )
    before = mouse
  }

  function tick(now: number) {
    // Long pauses (another tab, a laptop waking up) must not make the wall jump.
    const passed = Math.max(now - last, 0)
    const seconds = Math.min(passed, 100) / 1000
    shift = (shift + seconds * wallSettings.speed) % wallPitch.blockHeight
    last = now
    followMouse(passed / 1000)
    if (push?.active) {
      push.settle(seconds)
      sendPush()
    }
    draw()
    frame = requestAnimationFrame(tick)
  }

  /** Only while it can be seen and the visitor accepts motion. */
  function moves() {
    return uniform && !stopped && visible && !document.hidden && !still.matches
  }

  function update() {
    cancelAnimationFrame(frame)
    onLeave()
    if (moves()) {
      last = performance.now()
      frame = requestAnimationFrame(tick)
    } else if (still.matches && push?.active) {
      push.clear()
      sendPush()
      draw()
    }
  }

  function stop() {
    stopped = true
    cancelAnimationFrame(frame)
    onSize.disconnect()
    onView.disconnect()
    still.removeEventListener("change", update)
    document.removeEventListener("visibilitychange", update)
    panel?.removeEventListener("pointermove", onMove)
    panel?.removeEventListener("pointerleave", onLeave)
    canvas.removeEventListener("webglcontextlost", giveUp)
    canvas.remove()
  }

  function giveUp() {
    if (stopped) return
    stop()
    onUnavailable()
  }

  canvas.addEventListener("webglcontextlost", giveUp)

  loadPicture()
    .then((picture) => {
      if (!stopped) {
        uniform = setUp(gl, picture)
        resize()
        canvas.classList.replace("opacity-0", "opacity-100")
        update()
        onSize.observe(host)
        onView.observe(host)
        still.addEventListener("change", update)
        document.addEventListener("visibilitychange", update)
        panel?.addEventListener("pointermove", onMove, { passive: true })
        panel?.addEventListener("pointerleave", onLeave)
      }
      picture.close()
    })
    .catch(giveUp)

  return () => {
    stop()
    gl.getExtension("WEBGL_lose_context")?.loseContext()
  }
}

async function loadPicture() {
  const response = await fetch(wallGrid.src)
  if (!response.ok) throw new Error(`Wall picture: ${response.status}`)
  return createImageBitmap(await response.blob())
}

/** For every cell of the block, row by row, the email that covers it. */
function coveringEmails() {
  const cells: (readonly number[])[] = []
  for (const email of wallGrid.emails) {
    const [column, row, wide, tall] = email
    for (let i = 0; i < wide; i++) {
      for (let j = 0; j < tall; j++) {
        cells[(row + j) * wallGrid.columns + column + i] = email
      }
    }
  }
  return cells.flat()
}

function setUp(gl: WebGL2RenderingContext, picture: ImageBitmap) {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX_SHADER],
    [gl.FRAGMENT_SHADER, FRAGMENT_SHADER],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) throw new Error("Wall shader")
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) || "Wall shader")
  }
  gl.useProgram(program)

  // One triangle that covers the whole canvas.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW
  )
  const position = gl.getAttribLocation(program, "a")
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

  // Grey only: one byte per pixel instead of four.
  const target = gl.TEXTURE_2D
  gl.bindTexture(target, gl.createTexture())
  // Only 5 sizes: smaller ones would mix neighbors.
  gl.texStorage2D(target, 5, gl.R8, picture.width, picture.height)
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
  gl.texSubImage2D(target, 0, 0, 0, gl.RED, gl.UNSIGNED_BYTE, picture)
  gl.generateMipmap(target)
  gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  const sharper = gl.getExtension("EXT_texture_filter_anisotropic")
  if (sharper) gl.texParameterf(target, sharper.TEXTURE_MAX_ANISOTROPY_EXT, 4)

  // The push, on its own unit. That unit stays selected: it is sent again often.
  gl.activeTexture(gl.TEXTURE1)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  for (const [name, value] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ]) {
    gl.texParameteri(gl.TEXTURE_2D, name, value)
  }

  const find = (name: string) => gl.getUniformLocation(program, name)
  gl.uniform1i(find("push"), 1)
  for (const name of ["spacing", "smear", "waves", "waveSize"] as const) {
    gl.uniform1f(find(name), wallSettings.push[name])
  }
  gl.uniform2f(find("pitch"), wallPitch.x, wallPitch.y)
  gl.uniform2f(find("count"), wallGrid.columns, wallGrid.rows)
  gl.uniform1f(find("gap"), wallGrid.gap)
  gl.uniform1f(find("drop"), wallGrid.drop)
  gl.uniform1fv(find("starts"), wallGrid.starts)
  gl.uniform4fv(find("cells"), coveringEmails())
  gl.uniform2f(find("fadeBottom"), ...wallSettings.fadeBottom)
  for (const name of [
    "radius", "curve", "centerY", "dim", "falloff",
  ] as const) {
    gl.uniform1f(find(name), wallSettings[name])
  }
  return {
    size: find("size"),
    dpr: find("dpr"),
    shift: find("shift"),
    fadeSide: find("fadeSide"),
    fadeTop: find("fadeTop"),
    pushed: find("pushed"),
  }
}
