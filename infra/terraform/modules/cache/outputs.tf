output "endpoint" {
  value = aws_elasticache_replication_group.this.primary_endpoint_address
}

output "port" {
  value = aws_elasticache_replication_group.this.port
}

output "security_group_id" {
  value = aws_security_group.cache.id
}

output "connection_string_arn" {
  value = aws_secretsmanager_secret.redis_url.arn
}
