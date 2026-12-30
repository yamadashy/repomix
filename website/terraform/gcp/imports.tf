import {
  for_each = local.apis
  to       = google_project_service.website[each.key]
  id       = "${local.project}/${each.key}"
}

import {
  to = google_service_account.runtime
  id = "projects/${local.project}/serviceAccounts/repomix-server-run@${local.project}.iam.gserviceaccount.com"
}

import {
  to = google_service_account_iam_member.deploy
  id = "${google_service_account.runtime.name} roles/iam.serviceAccountUser serviceAccount:${local.compute_email}"
}

import {
  for_each = local.secrets
  to       = google_secret_manager_secret.runtime[each.key]
  id       = "projects/${local.project}/secrets/${each.key}"
}

import {
  for_each = local.secrets
  to       = google_secret_manager_secret_iam_member.runtime[each.key]
  id       = "projects/${local.project}/secrets/${each.key} roles/secretmanager.secretAccessor ${google_service_account.runtime.member}"
}

import {
  for_each = local.build_roles
  to       = google_project_iam_member.build[each.key]
  id       = "${local.project} ${each.key} ${local.legacy_build}"
}

import {
  to = google_artifact_registry_repository.images
  id = "projects/${local.project}/locations/${local.region}/repositories/repomix"
}

import {
  to = google_cloudbuild_trigger.deploy
  id = "projects/${local.project}/locations/${local.region}/triggers/074be428-586a-45b9-82b1-64fa06e59478"
}

import {
  to = google_cloud_run_domain_mapping.api
  id = "locations/${local.region}/namespaces/${local.project}/domainmappings/api.repomix.com"
}

import {
  for_each = local.metrics
  to       = google_logging_metric.server[each.key]
  id       = "${local.project} ${each.key}"
}

import {
  to = google_monitoring_dashboard.server
  id = "projects/${local.project}/dashboards/f291b07c-1800-4796-8f92-0d920cc991b6"
}

import {
  to = google_monitoring_uptime_check_config.server
  id = "projects/${local.project}/uptimeCheckConfigs/repomix-us-cmiTxUVmfPA"
}

import {
  to = google_monitoring_alert_policy.uptime
  id = "projects/${local.project}/alertPolicies/16602889858322304269"
}
