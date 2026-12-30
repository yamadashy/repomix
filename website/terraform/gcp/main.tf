terraform {
  required_version = ">= 1.7"

  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 7.0"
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

  lifecycle {
    prevent_destroy = true
  }
}

resource "google_cloudbuild_trigger" "deploy" {
  name            = "repomix-website-deploy"
  location        = local.region
  filename        = "website/server/cloudbuild.yaml"
  included_files  = ["website/server/**", "src/**"]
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
