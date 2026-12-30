import {
  to = cloudflare_dns_record.api
  id = "${data.cloudflare_zone.website.id}/613b5e991abf8811cccdd33b4d5dd336"
}

import {
  to = cloudflare_dns_record.google_site_verification
  id = "${data.cloudflare_zone.website.id}/b40e8d5ee40424a6af03ebf748058b0d"
}

import {
  for_each = local.zone_settings
  to       = cloudflare_zone_setting.website[each.key]
  id       = "${data.cloudflare_zone.website.id}/${each.key}"
}

import {
  to = cloudflare_ruleset.firewall
  id = "zones/${data.cloudflare_zone.website.id}/38dc2d027bbb42a39a96f9c052b6404c"
}

import {
  to = cloudflare_ruleset.rate_limit
  id = "zones/${data.cloudflare_zone.website.id}/5c67a446a46a47a18ff12256056f05f8"
}

import {
  to = cloudflare_ruleset.redirect
  id = "zones/${data.cloudflare_zone.website.id}/2e4a2af3a2ca4cfabb8e71b160629a5a"
}
