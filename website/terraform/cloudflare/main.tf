terraform {
  required_version = ">= 1.17.3"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "~> 5.30"
    }
  }

  backend "gcs" {
    bucket = "repomix-tfstate"
    prefix = "cloudflare"
  }
}

provider "cloudflare" {}

data "cloudflare_zone" "website" {
  filter = {
    name = "repomix.com"
  }
}

locals {
  zone_settings = {
    ssl                      = "strict"
    min_tls_version          = "1.2"
    always_use_https         = "on"
    automatic_https_rewrites = "off"
    ipv6                     = "on"
  }
}

resource "cloudflare_zone_setting" "website" {
  for_each = local.zone_settings

  zone_id    = data.cloudflare_zone.website.id
  setting_id = each.key
  value      = each.value
}
