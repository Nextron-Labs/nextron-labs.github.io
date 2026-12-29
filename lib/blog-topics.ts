/**
 * The topics readers can filter the blog by. A post belongs to every topic that lists one of its tags, so authors
 * only write tags. Topics without a post are hidden. The order here is the order on the page.
 */
export const BLOG_TOPICS = [
  { slug: "thor", name: "THOR", tags: ["thor", "thor-lite", "thor-cloud", "thunderstorm", "valhalla"] },
  {
    slug: "threat-hunting",
    name: "Threat hunting",
    tags: ["threat-hunting", "threat-intel", "censys", "hunt-io", "athar", "open-directory"],
  },
  { slug: "malware-analysis", name: "Malware analysis", tags: ["malware-analysis", "malware", "reverse-engineering"] },
  {
    slug: "incident-response",
    name: "Incident response",
    tags: ["incident-response", "compromise-assessment", "dfir", "forensics"],
  },
  {
    slug: "detection-engineering",
    name: "Detection engineering",
    tags: ["detection-engineering", "yara", "sigma", "false-positives"],
  },
  { slug: "ai", name: "AI", tags: ["ai", "llm", "ai-agents"] },
]

export type BlogTopic = (typeof BLOG_TOPICS)[number]

export function topicsOf(tags: string[]): BlogTopic[] {
  return BLOG_TOPICS.filter((topic) => topic.tags.some((tag) => tags.includes(tag)))
}
