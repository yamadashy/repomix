terraform {
  required_version = ">= 1.17.3"

  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 7.46"
    }
  }

  backend "gcs" {
    bucket = "repomix-tfstate"
    prefix = "gcp"
  }
}

locals {
  project = "repomix"
  region  = "us-central1"
  service = "repomix-server-us"
  apis = toset([
    "artifactregistry.googleapis.com",
    "cloudbuild.googleapis.com",
    "iam.googleapis.com",
    "logging.googleapis.com",
    "monitoring.googleapis.com",
    "run.googleapis.com",
    "secretmanager.googleapis.com",
  ])
}

provider "google" {
  project                         = local.project
  region                          = local.region
  add_terraform_attribution_label = false
}

data "google_project" "website" {
  project_id = local.project
}

resource "google_project_service" "website" {
  for_each = local.apis

  project            = local.project
  service            = each.key
  disable_on_destroy = false
}

resource "google_artifact_registry_repository" "images" {
  location        = local.region
  repository_id   = "repomix"
  format          = "DOCKER"
  deletion_policy = "PREVENT"

  cleanup_policy_dry_run = true

  cleanup_policies {
    id     = "delete-older-than-30-days"
    action = "DELETE"

    condition {
      tag_state  = "ANY"
      older_than = "30d"
    }
  }

  cleanup_policies {
    id     = "keep-30-most-recent"
    action = "KEEP"

    most_recent_versions {
      keep_count = 30
    }
  }

  # Cloud Build caches from latest, which can fall outside the newest 30 if deployments fail.
  cleanup_policies {
    id     = "keep-latest"
    action = "KEEP"

    condition {
      tag_state    = "TAGGED"
      tag_prefixes = ["latest"]
    }
  }

  lifecycle {
    prevent_destroy = true
  }
}

resource "google_cloudbuild_trigger" "deploy" {
  name            = "repomix-website-deploy"
  location        = local.region
  filename        = "website/server/cloudbuild.yaml"
  included_files  = ["website/server/**", "src/**"]
  ignored_files   = ["website/server/monitoring/**"]
  service_account = "projects/${local.project}/serviceAccounts/${local.compute_email}"

  repository_event_config {
    repository = "projects/${local.project}/locations/${local.region}/connections/repomix-github/repositories/yamadashy-repomix"

    push {
      branch = "^main$"
    }
  }
}

resource "google_cloud_run_domain_mapping" "api" {
  name            = "api.repomix.com"
  location        = local.region
  deletion_policy = "PREVENT"

  metadata {
    # The provider keeps the namespace from the import ID, even when Cloud Run returns a number.
    namespace = local.project
  }

  spec {
    route_name       = local.service
    certificate_mode = "AUTOMATIC"
  }

  lifecycle {
    prevent_destroy = true
  }
}
