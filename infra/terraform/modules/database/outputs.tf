output "instance_name" {
  value = google_sql_database_instance.this.name
}

output "instance_connection_name" {
  description = "project:region:instance — for Cloud SQL Auth Proxy / Cloud Run connectors."
  value       = google_sql_database_instance.this.connection_name
}

output "private_ip" {
  value = google_sql_database_instance.this.private_ip_address
}

output "connection_string_secret_id" {
  description = "Secret Manager secret id holding the DATABASE_URL."
  value       = google_secret_manager_secret.db_url.secret_id
}
