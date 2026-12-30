import { Node } from "@tiptap/react"

const MAX_EMBED_LENGTH = 12_000
const MAX_URL_LENGTH = 2_048
const videoHosts = [
  "youtube.com",
  "youtube-nocookie.com",
  "youtu.be",
  "vimeo.com",
  "twitch.tv",
  "loom.com",
  "wistia.net",
  "wistia.com",
  "shopify.com",
]

export type VideoEmbedAttributes = {
  src: string
  width: number
  height: number
  title: string
}

function videoAttributesFromIframe(
  iframe: Element
): VideoEmbedAttributes | false {
  const src = iframe.getAttribute("src")
  if (!src || src.length > MAX_URL_LENGTH) return false

  let url: URL
  try {
    url = new URL(src)
  } catch {
    return false
  }

  const allowedHost = videoHosts.some(
    (host) => url.hostname === host || url.hostname.endsWith(`.${host}`)
  )

  if (
    url.protocol !== "https:" ||
    !allowedHost ||
    url.username ||
    url.password ||
    (typeof window !== "undefined" && url.origin === window.location.origin)
  ) {
    return false
  }

  const dimension = (name: "width" | "height", fallback: number) => {
    const value = Number(iframe.getAttribute(name))
    return Number.isInteger(value) ? Math.max(160, Math.min(value, 1920)) : fallback
  }

  return {
    src: url.href,
    width: dimension("width", 640),
    height: dimension("height", 360),
    title: (iframe.getAttribute("title") || "Video tersemat").slice(0, 120),
  }
}

export function parseVideoEmbedSnippet(
  source: string
): VideoEmbedAttributes | null {
  if (!source.trim() || source.length > MAX_EMBED_LENGTH) return null

  const document = new DOMParser().parseFromString(source, "text/html")
  const iframes = document.querySelectorAll("iframe")
  if (iframes.length !== 1) return null

  const attributes = videoAttributesFromIframe(iframes[0])
  return attributes || null
}

export const VideoEmbed = Node.create({
  name: "videoEmbed",
  group: "block",
  atom: true,
  selectable: true,

  addAttributes() {
    return {
      src: { default: null },
      width: { default: 640 },
      height: { default: 360 },
      title: { default: "Video tersemat" },
    }
  },

  parseHTML() {
    return [
      {
        tag: "div[data-video-embed]",
        getAttrs: (element) => {
          if (typeof element === "string") return false
          const iframe = element.querySelector("iframe")
          return iframe ? videoAttributesFromIframe(iframe) : false
        },
      },
      {
        tag: "iframe[src]",
        getAttrs: (element) =>
          typeof element === "string"
            ? false
            : videoAttributesFromIframe(element),
      },
    ]
  },

  renderHTML({ node }) {
    return [
      "div",
      { "data-video-embed": "", class: "video-embed" },
      [
        "iframe",
        {
          src: node.attrs.src,
          title: node.attrs.title,
          width: node.attrs.width,
          height: node.attrs.height,
          loading: "lazy",
          referrerpolicy: "strict-origin-when-cross-origin",
          sandbox: "allow-scripts allow-same-origin allow-presentation",
          allow:
            "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
          allowfullscreen: "true",
        },
      ],
    ]
  },
})

export default VideoEmbed
