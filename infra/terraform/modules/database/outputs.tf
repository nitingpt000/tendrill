output "endpoint" {
  value = aws_db_instance.this.address
}

output "port" {
  value = aws_db_instance.this.port
}

output "security_group_id" {
  value = aws_security_group.db.id
}

output "connection_string_arn" {
  description = "Secrets Manager ARN holding the DATABASE_URL."
  value       = aws_secretsmanager_secret.db_url.arn
}
