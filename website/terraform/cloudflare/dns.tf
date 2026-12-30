resource "cloudflare_dns_record" "api" {
  zone_id = data.cloudflare_zone.website.id
  name    = "api.repomix.com"
  type    = "CNAME"
  content = "ghs.googlehosted.com"
  proxied = true
  ttl     = 1

  lifecycle {
    prevent_destroy = true
  }
}

resource "cloudflare_dns_record" "google_site_verification" {
  zone_id = data.cloudflare_zone.website.id
  name    = "repomix.com"
  type    = "TXT"
  content = "\"google-site-verification=CjE78A9hmtXwEHK40Vz6iaos9u2hLKovMrUMSdp63js\""
  proxied = false
  ttl     = 3600

  lifecycle {
    prevent_destroy = true
  }
}
