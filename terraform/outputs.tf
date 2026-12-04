output "alb_dns_name" {
  value       = aws_lb.app.dns_name
  description = "Public DNS name of the Application Load Balancer"
}

output "app_instance_id" {
  value       = aws_instance.app.id
  description = "EC2 instance ID for SSM/Ansible targeting"
}
