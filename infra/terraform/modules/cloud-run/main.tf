# ----------------------------------------------------------------------------
# Service account for the API runtime
# ----------------------------------------------------------------------------

resource "google_service_account" "api" {
  project      = var.project_id
  account_id   = "${var.name_prefix}-api"
  display_name = "Tendrill API runtime (${var.name_prefix})"
}

# ----------------------------------------------------------------------------
# JWT + Goldsky secrets (DATABASE_URL and REDIS_URL come from other modules)
# ----------------------------------------------------------------------------

resource "google_secret_manager_secret" "jwt_secret" {
  project   = var.project_id
  secret_id = "${var.name_prefix}-jwt-secret"

  replication {
    auto {}
  }
}

resource "google_secret_manager_secret_version" "jwt_secret" {
  secret      = google_secret_manager_secret.jwt_secret.id
  secret_data = var.jwt_secret
}

resource "google_secret_manager_secret" "goldsky_secret" {
  project   = var.project_id
  secret_id = "${var.name_prefix}-goldsky-webhook-secret"

  replication {
    auto {}
  }
}

resource "google_secret_manager_secret_version" "goldsky_secret" {
  secret      = google_secret_manager_secret.goldsky_secret.id
  secret_data = var.goldsky_secret
}

# ----------------------------------------------------------------------------
# Grant the runtime SA read access to every secret it consumes
# ----------------------------------------------------------------------------

locals {
  api_secrets = {
    database_url   = var.database_url_secret
    redis_url      = var.redis_url_secret
    jwt_secret     = google_secret_manager_secret.jwt_secret.secret_id
    goldsky_secret = google_secret_manager_secret.goldsky_secret.secret_id
  }
}

resource "google_secret_manager_secret_iam_member" "api_can_read" {
  for_each = local.api_secrets

  project   = var.project_id
  secret_id = each.value
  role      = "roles/secretmanager.secretAccessor"
  member    = "serviceAccount:${google_service_account.api.email}"
}

resource "google_project_iam_member" "api_cloudsql_client" {
  project = var.project_id
  role    = "roles/cloudsql.client"
  member  = "serviceAccount:${google_service_account.api.email}"
}

# ----------------------------------------------------------------------------
# Cloud Run v2 service
# ----------------------------------------------------------------------------

resource "google_cloud_run_v2_service" "api" {
  project  = var.project_id
  name     = "${var.name_prefix}-api"
  location = var.region

  ingress = "INGRESS_TRAFFIC_ALL"

  template {
    service_account = google_service_account.api.email

    scaling {
      min_instance_count = var.api_min_instances
      max_instance_count = var.api_max_instances
    }

    vpc_access {
      connector = var.vpc_connector_id
      egress    = "PRIVATE_RANGES_ONLY"
    }

    volumes {
      name = "cloudsql"
      cloud_sql_instance {
        instances = [var.cloudsql_instance]
      }
    }

    containers {
      image = var.api_image

      ports {
        container_port = 3001
      }

      resources {
        limits = {
          cpu    = var.api_cpu
          memory = var.api_memory
        }
        cpu_idle          = true
        startup_cpu_boost = true
      }

      env {
        name  = "NODE_ENV"
        value = "production"
      }
      env {
        name  = "PORT"
        value = "3001"
      }
      env {
        name  = "LOG_LEVEL"
        value = "info"
      }
      env {
        name  = "JWT_ISSUER"
        value = "tendril.fi"
      }
      env {
        name  = "JWT_AUDIENCE"
        value = "tendril-app"
      }

      env {
        name = "DATABASE_URL"
        value_source {
          secret_key_ref {
            secret  = var.database_url_secret
            version = "latest"
          }
        }
      }
      env {
        name = "REDIS_URL"
        value_source {
          secret_key_ref {
            secret  = var.redis_url_secret
            version = "latest"
          }
        }
      }
      env {
        name = "JWT_SECRET"
        value_source {
          secret_key_ref {
            secret  = google_secret_manager_secret.jwt_secret.secret_id
            version = "latest"
          }
        }
      }
      env {
        name = "GOLDSKY_WEBHOOK_SECRET"
        value_source {
          secret_key_ref {
            secret  = google_secret_manager_secret.goldsky_secret.secret_id
            version = "latest"
          }
        }
      }

      startup_probe {
        http_get {
          path = "/v1/health"
        }
        initial_delay_seconds = 5
        period_seconds        = 10
        timeout_seconds       = 3
        failure_threshold     = 6
      }

      liveness_probe {
        http_get {
          path = "/v1/health"
        }
        period_seconds    = 30
        timeout_seconds   = 3
        failure_threshold = 3
      }

      volume_mounts {
        name       = "cloudsql"
        mount_path = "/cloudsql"
      }
    }
  }

  traffic {
    type    = "TRAFFIC_TARGET_ALLOCATION_TYPE_LATEST"
    percent = 100
  }

  depends_on = [
    google_secret_manager_secret_iam_member.api_can_read,
    google_project_iam_member.api_cloudsql_client,
  ]
}

# ----------------------------------------------------------------------------
# Optional public access (toggle via var.api_allow_public)
# ----------------------------------------------------------------------------

resource "google_cloud_run_v2_service_iam_member" "public" {
  count = var.api_allow_public ? 1 : 0

  project  = var.project_id
  location = google_cloud_run_v2_service.api.location
  name     = google_cloud_run_v2_service.api.name
  role     = "roles/run.invoker"
  member   = "allUsers"
}
