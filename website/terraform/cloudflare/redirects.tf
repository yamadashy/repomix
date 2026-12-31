resource "cloudflare_ruleset" "redirects" {
  zone_id = data.cloudflare_zone.website.id
  name    = "Single Redirects"
  kind    = "zone"
  phase   = "http_request_dynamic_redirect"

  rules = [
    {
      ref         = "redirect_www_to_apex"
      description = "Redirect www.repomix.com to repomix.com"
      expression  = "http.host eq \"www.repomix.com\""
      action      = "redirect"
      enabled     = true

      action_parameters = {
        from_value = {
          target_url = {
            expression = "concat(\"https://repomix.com\", http.request.uri.path)"
          }
          status_code           = 301
          preserve_query_string = true
        }
      }
    }
  ]
}
