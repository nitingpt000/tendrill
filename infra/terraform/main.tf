locals {
  name_prefix = "tendrill-${var.environment}"

  required_apis = [
    "compute.googleapis.com",
    "servicenetworking.googleapis.com",
    "vpcaccess.googleapis.com",
    "sqladmin.googleapis.com",
    "redis.googleapis.com",
    "artifactregistry.googleapis.com",
    "run.googleapis.com",
    "secretmanager.googleapis.com",
    "iam.googleapis.com",
  ]
}

resource "google_project_service" "enabled" {
  for_each = toset(local.required_apis)

  project            = var.project_id
  service            = each.value
  disable_on_destroy = false
}

resource "random_password" "db_password" {
  length  = 32
  special = false
}

module "network" {
  source = "./modules/network"

  project_id            = var.project_id
  name_prefix           = local.name_prefix
  region                = var.region
  subnet_cidr           = var.subnet_cidr
  vpc_connector_cidr    = var.vpc_connector_cidr
  private_services_cidr = var.private_services_cidr

  depends_on = [google_project_service.enabled]
}

module "database" {
  source = "./modules/database"

  project_id             = var.project_id
  name_prefix            = local.name_prefix
  region                 = var.region
  network_id             = module.network.network_id
  private_vpc_connection = module.network.private_vpc_connection
  db_username            = var.db_username
  db_password            = random_password.db_password.result
  db_name                = var.db_name
  tier                   = var.db_tier
  disk_size_gb           = var.db_disk_size_gb

  depends_on = [google_project_service.enabled]
}

module "cache" {
  source = "./modules/cache"

  project_id     = var.project_id
  name_prefix    = local.name_prefix
  region         = var.region
  network_id     = module.network.network_id
  tier           = var.redis_tier
  memory_size_gb = var.redis_memory_size_gb

  depends_on = [google_project_service.enabled]
}

module "artifact_registry" {
  source = "./modules/artifact-registry"

  project_id  = var.project_id
  name_prefix = local.name_prefix
  region      = var.region

  depends_on = [google_project_service.enabled]
}

module "cloud_run" {
  source = "./modules/cloud-run"

  project_id          = var.project_id
  name_prefix         = local.name_prefix
  region              = var.region
  vpc_connector_id    = module.network.vpc_connector_id
  api_image           = "${module.artifact_registry.api_image_base}:${var.api_image_tag}"
  api_min_instances   = var.api_min_instances
  api_max_instances   = var.api_max_instances
  api_cpu             = var.api_cpu
  api_memory          = var.api_memory
  api_allow_public    = var.api_allow_public
  database_url_secret = module.database.connection_string_secret_id
  redis_url_secret    = module.cache.connection_string_secret_id
  jwt_secret          = var.api_jwt_secret
  goldsky_secret      = var.goldsky_webhook_secret
  cloudsql_instance   = module.database.instance_connection_name

  depends_on = [google_project_service.enabled]
}
