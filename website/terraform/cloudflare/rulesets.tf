resource "cloudflare_ruleset" "firewall" {
  zone_id = data.cloudflare_zone.website.id
  name    = "default"
  kind    = "zone"
  phase   = "http_request_firewall_custom"

  rules = [
    {
      description = "脅威スコア75以上はブロック"
      expression  = "(cf.threat_score ge 75)"
      action      = "block"
      enabled     = true
    },
    {
      description = "脅威スコア50はマネージド"
      expression  = "(cf.threat_score ge 50)"
      action      = "managed_challenge"
      enabled     = true
    },
    {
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
