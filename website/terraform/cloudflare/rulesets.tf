# Keep each ref unchanged. Cloudflare assigns a new rule ID if the ref is missing or changed.
resource "cloudflare_ruleset" "firewall" {
  zone_id = data.cloudflare_zone.website.id
  name    = "default"
  kind    = "zone"
  phase   = "http_request_firewall_custom"

  rules = [
    {
      ref         = "2d6b0ed76e834640a4bc7b0a03dc87d5"
      description = "脅威スコア75以上はブロック"
      expression  = "(cf.threat_score ge 75)"
      action      = "block"
      enabled     = true
    },
    {
      ref         = "eff0ded02ad24604b90a9b09599a8105"
      description = "脅威スコア50はマネージド"
      expression  = "(cf.threat_score ge 50)"
      action      = "managed_challenge"
      enabled     = true
    },
    {
      ref         = "cd94ad6874d24d278388a377788e73e3"
      description = "ボットをブロック"
      expression  = "(cf.client.bot)"
      action      = "block"
      enabled     = false
    }
  ]
}

resource "cloudflare_ruleset" "rate_limit" {
  zone_id = data.cloudflare_zone.website.id
  name    = "default"
  kind    = "zone"
  phase   = "http_ratelimit"

  rules = [
    {
      ref         = "3d41a64f70ab40f79667b3a51352ef13"
      description = "All Rate Limit"
      expression  = "(http.request.uri.path wildcard \"/*\")"
      action      = "block"
      enabled     = false
      ratelimit = {
        characteristics     = ["ip.src", "cf.colo.id"]
        mitigation_timeout  = 10
        period              = 10
        requests_per_period = 10
      }
    }
  ]
}

resource "cloudflare_ruleset" "redirect" {
  zone_id = data.cloudflare_zone.website.id
  name    = "default"
  kind    = "zone"
  phase   = "http_request_dynamic_redirect"

  rules = [
    {
      ref         = "62f983b70a8c48678a40b354bdc0ff19"
      description = "リダイレクト"
      expression  = "true"
      action      = "redirect"
      enabled     = false
      action_parameters = {
        from_value = {
          preserve_query_string = false
          status_code           = 302
          target_url = {
            value = "https://github.com/yamadashy/repomix"
          }
        }
      }
    }
  ]
}
