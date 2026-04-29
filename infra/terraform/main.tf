locals {
  name_prefix = "tendrill-${var.environment}"
}

resource "random_password" "db_password" {
  length  = 32
  special = false
}

module "network" {
  source = "./modules/network"

  name_prefix = local.name_prefix
  vpc_cidr    = var.vpc_cidr
  azs         = var.azs
}

module "database" {
  source = "./modules/database"

  name_prefix          = local.name_prefix
  vpc_id               = module.network.vpc_id
  private_subnet_ids   = module.network.private_subnet_ids
  db_username          = var.db_username
  db_password          = random_password.db_password.result
  db_name              = var.db_name
  instance_class       = var.db_instance_class
  allocated_storage_gb = var.db_allocated_storage_gb
}

module "cache" {
  source = "./modules/cache"

  name_prefix        = local.name_prefix
  vpc_id             = module.network.vpc_id
  private_subnet_ids = module.network.private_subnet_ids
  node_type          = var.redis_node_type
}

module "ecr" {
  source = "./modules/ecr"

  name_prefix = local.name_prefix
}

module "ecs" {
  source = "./modules/ecs"

  name_prefix             = local.name_prefix
  aws_region              = var.aws_region
  vpc_id                  = module.network.vpc_id
  public_subnet_ids       = module.network.public_subnet_ids
  private_subnet_ids      = module.network.private_subnet_ids
  db_security_group_id    = module.database.security_group_id
  cache_security_group_id = module.cache.security_group_id
  api_image               = "${module.ecr.api_repository_url}:${var.api_image_tag}"
  api_desired_count       = var.api_desired_count
  api_cpu                 = var.api_cpu
  api_memory              = var.api_memory
  database_url_secret     = module.database.connection_string_arn
  redis_url_secret        = module.cache.connection_string_arn
  jwt_secret              = var.api_jwt_secret
  goldsky_secret          = var.goldsky_webhook_secret
  environment             = var.environment
}
