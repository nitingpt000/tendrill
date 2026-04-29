output "vpc_id" {
  description = "VPC id."
  value       = module.network.vpc_id
}

output "alb_dns_name" {
  description = "Public DNS name of the API Application Load Balancer."
  value       = module.ecs.alb_dns_name
}

output "api_repository_url" {
  description = "ECR repository URL for the API image."
  value       = module.ecr.api_repository_url
}

output "web_repository_url" {
  description = "ECR repository URL for the web image."
  value       = module.ecr.web_repository_url
}

output "rds_endpoint" {
  description = "RDS Postgres endpoint."
  value       = module.database.endpoint
}

output "redis_endpoint" {
  description = "ElastiCache Redis primary endpoint."
  value       = module.cache.endpoint
}
