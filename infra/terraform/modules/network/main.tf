resource "google_compute_network" "this" {
  project                 = var.project_id
  name                    = "${var.name_prefix}-vpc"
  auto_create_subnetworks = false
  routing_mode            = "REGIONAL"
}

resource "google_compute_subnetwork" "primary" {
  project                  = var.project_id
  name                     = "${var.name_prefix}-subnet"
  region                   = var.region
  network                  = google_compute_network.this.id
  ip_cidr_range            = var.subnet_cidr
  private_ip_google_access = true
}

# Cloud Router + NAT so anything in the VPC (e.g. the VPC connector) can
# reach the public internet without a public IP.
resource "google_compute_router" "this" {
  project = var.project_id
  name    = "${var.name_prefix}-router"
  region  = var.region
  network = google_compute_network.this.id
}

resource "google_compute_router_nat" "this" {
  project                            = var.project_id
  name                               = "${var.name_prefix}-nat"
  router                             = google_compute_router.this.name
  region                             = var.region
  nat_ip_allocate_option             = "AUTO_ONLY"
  source_subnetwork_ip_ranges_to_nat = "ALL_SUBNETWORKS_ALL_IP_RANGES"

  log_config {
    enable = false
    filter = "ERRORS_ONLY"
  }
}

# Reserved IP range used by Cloud SQL via the Service Networking peering.
resource "google_compute_global_address" "private_services" {
  project       = var.project_id
  name          = "${var.name_prefix}-private-services"
  purpose       = "VPC_PEERING"
  address_type  = "INTERNAL"
  prefix_length = tonumber(split("/", var.private_services_cidr)[1])
  address       = split("/", var.private_services_cidr)[0]
  network       = google_compute_network.this.id
}

resource "google_service_networking_connection" "private_vpc" {
  network                 = google_compute_network.this.id
  service                 = "servicenetworking.googleapis.com"
  reserved_peering_ranges = [google_compute_global_address.private_services.name]
}

# Serverless VPC Access connector lets Cloud Run reach private resources
# (Cloud SQL private IP, Memorystore) inside this VPC.
resource "google_vpc_access_connector" "this" {
  project        = var.project_id
  name           = "${var.name_prefix}-vpc-conn"
  region         = var.region
  network        = google_compute_network.this.name
  ip_cidr_range  = var.vpc_connector_cidr
  min_throughput = 200
  max_throughput = 300
}
