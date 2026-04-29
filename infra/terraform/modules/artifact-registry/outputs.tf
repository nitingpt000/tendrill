output "repository_id" {
  value = google_artifact_registry_repository.main.repository_id
}

output "api_image_base" {
  description = "Image base for the API (push :tag here)."
  value       = "${local.base}/api"
}

output "web_image_base" {
  description = "Image base for the web app."
  value       = "${local.base}/web"
}
