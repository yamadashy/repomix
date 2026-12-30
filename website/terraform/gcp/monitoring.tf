locals {
  dashboard = jsondecode(file("${path.module}/../../server/monitoring/dashboard.json"))
}

resource "google_monitoring_dashboard" "server" {
  # Monitoring omits zero coordinates. Preserve all other fields from the dashboard file.
  dashboard_json = jsonencode(merge(local.dashboard, {
    mosaicLayout = merge(local.dashboard.mosaicLayout, {
      tiles = [for tile in local.dashboard.mosaicLayout.tiles : {
        for key, value in tile : key => value if !contains(["xPos", "yPos"], key) || value != 0
      }]
    })
  }))
}

resource "google_monitoring_uptime_check_config" "server" {
  display_name       = "repomix us 稼働時間チェック"
  period             = "600s"
  timeout            = "10s"
  checker_type       = "STATIC_IP_CHECKERS"
  log_check_failures = true

  monitored_resource {
    type = "cloud_run_revision"
    labels = {
      project_id         = local.project
      location           = local.region
      service_name       = local.service
      revision_name      = ""
      configuration_name = ""
    }
  }

  http_check {
    path           = "/health"
    port           = 443
    use_ssl        = true
    request_method = "GET"

    accepted_response_status_codes {
      status_class = "STATUS_CLASS_2XX"
    }
  }
}

# The direct Cloud Run check bypasses public DNS, Cloudflare and its TLS certificate.
resource "google_monitoring_uptime_check_config" "public_api" {
  display_name       = "api.repomix.com via Cloudflare"
  period             = "600s"
  timeout            = "10s"
  checker_type       = "STATIC_IP_CHECKERS"
  log_check_failures = true

  monitored_resource {
    type = "uptime_url"
    labels = {
      project_id = local.project
      host       = "api.repomix.com"
    }
  }

  http_check {
    path           = "/health"
    port           = 443
    use_ssl        = true
    validate_ssl   = true
    request_method = "GET"

    accepted_response_status_codes {
      status_class = "STATUS_CLASS_2XX"
    }
  }
}

data "google_monitoring_notification_channel" "alerts" {
  display_name = "repomix alerts"
}

resource "google_monitoring_alert_policy" "uptime" {
  display_name          = "${google_monitoring_uptime_check_config.server.display_name} uptime failure"
  combiner              = "OR"
  enabled               = true
  notification_channels = [data.google_monitoring_notification_channel.alerts.name]

  conditions {
    display_name = "Failure of uptime check_id ${google_monitoring_uptime_check_config.server.uptime_check_id}"

    condition_threshold {
      filter = join(" AND ", [
        "metric.type=\"monitoring.googleapis.com/uptime_check/check_passed\"",
        "metric.label.check_id=\"${google_monitoring_uptime_check_config.server.uptime_check_id}\"",
        "resource.type=\"cloud_run_revision\"",
      ])
      comparison      = "COMPARISON_GT"
      threshold_value = 1
      duration        = "60s"

      trigger {
        count = 1
      }

      aggregations {
        alignment_period     = "1200s"
        per_series_aligner   = "ALIGN_NEXT_OLDER"
        cross_series_reducer = "REDUCE_COUNT_FALSE"
        group_by_fields      = ["resource.label.*"]
      }
    }
  }
}

resource "google_monitoring_alert_policy" "public_api" {
  display_name          = "${google_monitoring_uptime_check_config.public_api.display_name} uptime failure"
  combiner              = "OR"
  enabled               = true
  notification_channels = [data.google_monitoring_notification_channel.alerts.name]

  conditions {
    display_name = "Public API health checks failed from multiple locations"

    condition_threshold {
      filter = join(" AND ", [
        "metric.type=\"monitoring.googleapis.com/uptime_check/check_passed\"",
        "metric.label.check_id=\"${google_monitoring_uptime_check_config.public_api.uptime_check_id}\"",
        "resource.type=\"uptime_url\"",
      ])
      comparison      = "COMPARISON_GT"
      threshold_value = 1
      duration        = "60s"

      trigger {
        count = 1
      }

      aggregations {
        alignment_period     = "1200s"
        per_series_aligner   = "ALIGN_NEXT_OLDER"
        cross_series_reducer = "REDUCE_COUNT_FALSE"
        group_by_fields      = ["resource.label.*"]
      }
    }
  }
}
