output "network_id" {
  description = "Self-link of the VPC network."
  value       = google_compute_network.this.id
}

output "network_name" {
  value = google_compute_network.this.name
}

output "subnet_id" {
  value = google_compute_subnetwork.primary.id
}

output "vpc_connector_id" {
  description = "Resource id of the Serverless VPC Access connector."
  value       = google_vpc_access_connector.this.id
}

output "private_vpc_connection" {
  description = "The service-networking connection (downstream modules depend_on this)."
  value       = google_service_networking_connection.private_vpc.network
}
