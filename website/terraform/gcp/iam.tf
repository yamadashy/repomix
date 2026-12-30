locals {
  compute_email = "${data.google_project.website.number}-compute@developer.gserviceaccount.com"
  legacy_build  = "serviceAccount:${data.google_project.website.number}@cloudbuild.gserviceaccount.com"

  # The legacy account starts every triggered build and must keep cloudbuild.builds.create.
  build_roles = toset([
    "roles/cloudbuild.builds.editor",
    "roles/iam.serviceAccountUser",
  ])

  secrets = toset([
    "upstash-redis-rest-url",
    "upstash-redis-rest-token",
    "cloudflare-origin-secret",
    "turnstile-secret-key",
  ])
}

resource "google_project_iam_member" "build" {
  for_each = local.build_roles

  project = local.project
  role    = each.key
  member  = local.legacy_build
}

resource "google_service_account" "runtime" {
  account_id      = "repomix-server-run"
  display_name    = "Repomix website server (Cloud Run runtime)"
  deletion_policy = "PREVENT"

  lifecycle {
    prevent_destroy = true
  }
}

resource "google_service_account_iam_member" "deploy" {
  service_account_id = google_service_account.runtime.name
  role               = "roles/iam.serviceAccountUser"
  member             = "serviceAccount:${local.compute_email}"
}

resource "google_secret_manager_secret" "runtime" {
  for_each = local.secrets

  secret_id = each.key

  # Deleting a secret deletes every version. This guard stays in state even
  # if the resource block and its prevent_destroy rule are removed.
  deletion_policy = "PREVENT"

  replication {
    auto {}
  }

  lifecycle {
    prevent_destroy = true
  }
}

resource "google_secret_manager_secret_iam_member" "runtime" {
  for_each = google_secret_manager_secret.runtime

  secret_id = each.value.id
  role      = "roles/secretmanager.secretAccessor"
  member    = google_service_account.runtime.member
}
