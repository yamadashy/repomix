resource "cloudflare_ruleset" "response_headers" {
  zone_id = data.cloudflare_zone.website.id
  name    = "Response Header Transform Rules"
  kind    = "zone"
  phase   = "http_response_headers_transform"

  rules = [
    # Caching a 404 during deployment could leave a visitor with a broken page for a year.
    # Include 304 so returning visitors also get the new header.
    {
      ref         = "cache_hashed_assets_for_one_year"
      description = "Let browsers cache hashed assets for one year"
      expression  = "http.host eq \"repomix.com\" and starts_with(http.request.uri.path, \"/assets/\") and http.response.code in {200 304}"
      action      = "rewrite"
      enabled     = true

      action_parameters = {
        headers = {
          "Cache-Control" = {
            operation = "set"
            value     = "public, max-age=31536000, immutable"
          }
        }
      }
    }
  ]
}
