output "api_url" {
  description = "Public HTTPS URL of the API Cloud Run service."
  value       = google_cloud_run_v2_service.api.uri
}

output "service_name" {
  value = google_cloud_run_v2_service.api.name
}

output "service_account_email" {
  value = google_service_account.api.email
}
