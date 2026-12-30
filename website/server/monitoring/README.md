# Repomix server monitoring

[Terraform](../../terraform/gcp/) manages the Cloud Monitoring dashboard and
all 12 log-based metrics for `repomix-server-us`. Edit [dashboard.json](dashboard.json)
for the dashboard, the [YAML files](metrics/) for the two Turnstile metrics,
or [metrics.tf](../../terraform/gcp/metrics.tf) for the other ten metrics,
including `oom_terminations` and `container_killed`.

Follow the [Terraform workflow](../../terraform/README.md#review-and-apply-a-change)
to review and apply changes. Direct edits in the Google Cloud console or with
gcloud cause drift.

The [Google provider](https://registry.terraform.io/providers/hashicorp/google/7.46.2/docs/resources/monitoring_dashboard#argument-reference)
ignores keys missing from `dashboard.json` when comparing it with the live
dashboard. Removing only a `thresholds` key gives `No changes` and leaves the
thresholds in place. Change a widget title in the same edit so Terraform
plans the removal too.

Each key in `local.metrics` is also the metric name. Renaming a key makes
Terraform plan to delete the existing metric and create a new one. The new
metric starts without the old metric's history. Update `dashboard.json` in
the same change because it references metrics by name.

## Turnstile siteverify metrics

The "Turnstile siteverify latency" and "Turnstile siteverify outcomes" widgets
use `turnstile_siteverify_duration` and `turnstile_siteverify_outcomes`.
Both metrics filter on the presence of `siteverifyDurationMs` to capture
successful and failed calls. The counter's `outcome` and `reason` labels drive
the breakdown in the outcomes widget.

Pre-network rejections (`secret_missing`, `missing_token`, `token_too_long`)
happen before the timer starts, so they have no `siteverifyDurationMs` and
are excluded from both metrics. The `pack_requests` metric still counts
these requests under `outcome=turnstile_failed`.

Both filters pin `service_name="repomix-server-us"`. When adding another
region, broaden the filters or define separate metrics for the new service
so its requests also appear in monitoring.
