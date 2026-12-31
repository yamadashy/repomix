locals {
  revision_filter = <<-EOT
    resource.type="cloud_run_revision"
    resource.labels.service_name="${local.service}"
  EOT
  pack_filter     = "${local.revision_filter}jsonPayload.event=\"pack_completed\"\n"
  success_filter  = "${local.pack_filter}jsonPayload.outcome=\"success\"\n"

  # Use the Logging API field names so the existing Turnstile definitions work unchanged.
  metrics = {
    container_killed = {
      description = <<-EOT
        Cloud Run containers killed by the platform for using too much memory.
        Related to but distinct from `oom_terminations` — this one fires on the
        runtime-detected kill path.
      EOT
      filter      = "${local.revision_filter}textPayload=~\"container instance was found to be using too much memory\"\n"
    }

    direct_access = {
      description = <<-EOT
        Requests blocked by the Cloudflare origin guard or logged as direct
        at request start (no cf-ray header), excluding GET /health checks.
      EOT
      filter      = <<-EOT
        ${chomp(local.revision_filter)}
        (
          jsonPayload.message="Cloudflare origin guard blocked request"
          OR (
            jsonPayload.source="direct"
            AND jsonPayload.message=~"^[^ ]+ /.* started$"
            AND jsonPayload.message!~"^GET /health started$"
          )
        )
      EOT
    }

    oom_terminations = {
      description = <<-EOT
        Cloud Run OOM termination count. Cloud Run emits this textPayload when a
        container exceeds its memory limit. Alert on any non-zero rate — pack
        requests that triggered the OOM failed mid-flight from the user's perspective.
      EOT
      filter      = "${local.revision_filter}textPayload=~\"Memory limit of .* exceeded\"\n"
    }

    pack_duration = {
      description    = <<-EOT
        Distribution of pack durations (ms) for successful packs. Use for latency
        SLIs (P50/P95/P99) and cache hit speedup analysis.
      EOT
      filter         = "${local.success_filter}jsonPayload.durationMs>=0\n"
      valueExtractor = "EXTRACT(jsonPayload.durationMs)"
      labelExtractors = {
        cached     = "EXTRACT(jsonPayload.cached)"
        input_type = "EXTRACT(jsonPayload.inputType)"
      }
      metricDescriptor = {
        valueType = "DISTRIBUTION"
        unit      = "ms"
        labels    = [{ key = "cached" }, { key = "input_type" }]
      }
      bucketOptions = {
        exponentialBuckets = { numFiniteBuckets = 20, growthFactor = 2, scale = 10 }
      }
    }

    pack_options_usage = {
      description = <<-EOT
        Count of successful packs keyed by which boolean options were enabled.
        Tracks adoption of the differentiating features (compress via Tree-sitter,
        removeComments, outputParsable, hasIncludePatterns).
      EOT
      filter      = local.success_filter
      labelExtractors = {
        remove_comments      = "EXTRACT(jsonPayload.packOptions.removeComments)"
        output_parsable      = "EXTRACT(jsonPayload.packOptions.outputParsable)"
        has_include_patterns = "EXTRACT(jsonPayload.packOptions.hasIncludePatterns)"
        compress             = "EXTRACT(jsonPayload.packOptions.compress)"
      }
      metricDescriptor = {
        labels = [
          { key = "remove_comments" },
          { key = "output_parsable" },
          { key = "has_include_patterns" },
          { key = "compress" },
        ]
      }
    }

    pack_output_files = {
      description     = <<-EOT
        Distribution of file counts per successful pack. Complements pack_output_tokens
        for identifying monorepo / wide-but-shallow packs.
      EOT
      filter          = "${local.success_filter}jsonPayload.metrics.totalFiles>=0\n"
      valueExtractor  = "EXTRACT(jsonPayload.metrics.totalFiles)"
      labelExtractors = { input_type = "EXTRACT(jsonPayload.inputType)" }
      metricDescriptor = {
        valueType = "DISTRIBUTION"
        labels    = [{ key = "input_type" }]
      }
      bucketOptions = {
        exponentialBuckets = { numFiniteBuckets = 20, growthFactor = 2, scale = 1 }
      }
    }

    pack_output_tokens = {
      description     = <<-EOT
        Distribution of output token counts per successful pack. Identifies long-tail
        large repos that drive OOM risk and shows whether users hit LLM context windows.
      EOT
      filter          = "${local.success_filter}jsonPayload.metrics.totalTokens>=0\n"
      valueExtractor  = "EXTRACT(jsonPayload.metrics.totalTokens)"
      labelExtractors = { input_type = "EXTRACT(jsonPayload.inputType)" }
      metricDescriptor = {
        valueType = "DISTRIBUTION"
        labels    = [{ key = "input_type" }]
      }
      bucketOptions = {
        exponentialBuckets = { numFiniteBuckets = 24, growthFactor = 2, scale = 100 }
      }
    }

    pack_requests = {
      description = <<-EOT
        Counter of pack requests keyed by terminal outcome. Sourced from the unified
        `event=pack_completed` log entry emitted by packAction and rateLimitMiddleware.
        Use for QPS, outcome breakdown, cache hit rate, and source (cloudflare vs direct).
      EOT
      filter      = local.pack_filter
      labelExtractors = {
        source     = "EXTRACT(jsonPayload.source)"
        format     = "EXTRACT(jsonPayload.format)"
        cached     = "EXTRACT(jsonPayload.cached)"
        outcome    = "EXTRACT(jsonPayload.outcome)"
        input_type = "EXTRACT(jsonPayload.inputType)"
      }
      metricDescriptor = {
        labels = [
          { key = "source", description = "cloudflare | direct (cf-ray presence)" },
          { key = "format", description = "xml | markdown | plain" },
          { key = "cached", description = "true | false (cache hit for remote repo)" },
          { key = "outcome", description = "success | validation_error | pack_error | rate_limited" },
          { key = "input_type", description = "file | url" },
        ]
      }
    }

    pack_requests_by_country = {
      description     = <<-EOT
        Count of /api/pack requests by origin country. Uses the cloudLogger
        "POST /api/pack completed" log where Cloudflare's cf.country is attached.
      EOT
      filter          = "${local.revision_filter}jsonPayload.message=\"POST /api/pack completed\"\n"
      labelExtractors = { country = "EXTRACT(jsonPayload.cf.country)" }
      metricDescriptor = {
        labels = [{ key = "country", description = "Cloudflare cf-ipcountry (ISO 3166-1 alpha-2)" }]
      }
    }

    pack_validation_errors = {
      description     = <<-EOT
        Count of validation errors keyed by rejectReason. Surfaces input patterns
        that are being refused (e.g. non-github hosts, oversized files), which is
        both a security signal and a feature-request signal.
      EOT
      filter          = "${local.pack_filter}jsonPayload.outcome=\"validation_error\"\n"
      labelExtractors = { reject_reason = "EXTRACT(jsonPayload.rejectReason)" }
      metricDescriptor = {
        labels = [{
          key         = "reject_reason"
          description = <<-EOT
            missing_input | both_provided | invalid_url | url_too_long | url_empty |
            invalid_file | not_zip | file_too_large | invalid_ignore_chars |
            include_too_long | ignore_too_long | invalid_json | invalid_format |
            other | unknown
          EOT
        }]
      }
    }

    turnstile_siteverify_duration = yamldecode(file("${path.module}/../../server/monitoring/metrics/turnstile_siteverify_duration.yaml"))
    turnstile_siteverify_outcomes = yamldecode(file("${path.module}/../../server/monitoring/metrics/turnstile_siteverify_outcomes.yaml"))
  }
}

resource "google_logging_metric" "server" {
  for_each = local.metrics

  name             = each.key
  description      = each.value.description
  filter           = each.value.filter
  value_extractor  = try(each.value.valueExtractor, null)
  label_extractors = try(each.value.labelExtractors, null)

  metric_descriptor {
    metric_kind = try(each.value.metricDescriptor.metricKind, "DELTA")
    value_type  = try(each.value.metricDescriptor.valueType, "INT64")
    unit        = try(each.value.metricDescriptor.unit, "1")

    dynamic "labels" {
      for_each = try(each.value.metricDescriptor.labels, [])
      content {
        key         = labels.value.key
        value_type  = try(labels.value.valueType, "STRING")
        description = try(labels.value.description, null)
      }
    }
  }

  dynamic "bucket_options" {
    for_each = try([each.value.bucketOptions.exponentialBuckets], [])
    content {
      exponential_buckets {
        num_finite_buckets = bucket_options.value.numFiniteBuckets
        growth_factor      = bucket_options.value.growthFactor
        scale              = bucket_options.value.scale
      }
    }
  }
}
