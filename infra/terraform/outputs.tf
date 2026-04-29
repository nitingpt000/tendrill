output "network_id" {
  description = "VPC network self-link."
  value       = module.network.network_id
}

output "api_url" {
  description = "Public HTTPS URL of the API Cloud Run service."
  value       = module.cloud_run.api_url
}

output "api_image_base" {
  description = "Artifact Registry image base for the API (push :tag here)."
  value       = module.artifact_registry.api_image_base
}

output "web_image_base" {
  description = "Artifact Registry image base for the web app."
  value       = module.artifact_registry.web_image_base
}

output "cloudsql_connection_name" {
  description = "Cloud SQL instance connection name (project:region:instance)."
  value       = module.database.instance_connection_name
}

output "cloudsql_private_ip" {
  description = "Cloud SQL private IP address."
  value       = module.database.private_ip
}

output "redis_host" {
  description = "Memorystore Redis host."
  value       = module.cache.host
}

output "redis_port" {
  description = "Memorystore Redis port."
  value       = module.cache.port
}
