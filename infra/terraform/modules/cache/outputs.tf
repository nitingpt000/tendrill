output "host" {
  value = google_redis_instance.this.host
}

output "port" {
  value = google_redis_instance.this.port
}

output "connection_string_secret_id" {
  description = "Secret Manager secret id holding the REDIS_URL."
  value       = google_secret_manager_secret.redis_url.secret_id
}
