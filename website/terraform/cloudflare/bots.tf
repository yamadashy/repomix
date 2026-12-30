# We intentionally allow AI crawlers and agents to read the documentation.
# "disabled" means Cloudflare applies no block or robots.txt rule for that category.
resource "cloudflare_bot_management" "website" {
  zone_id = data.cloudflare_zone.website.id

  fight_mode              = false
  ai_bots_protection      = "disabled"
  content_bots_protection = "disabled"
  crawler_protection      = "disabled"
  is_robots_txt_managed   = false
  ai_training             = "disabled"
  aisearch                = "disabled"
  ai_user                 = "disabled"

  ai_agents = {
    anthropic_agent = "disabled"
    google_agent    = "disabled"
    instinct        = "disabled"
    muse            = "disabled"
    openai_agent    = "disabled"
  }
}
