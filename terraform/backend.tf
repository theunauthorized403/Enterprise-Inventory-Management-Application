terraform {
  required_version = ">= 1.10.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.80"
    }
  }

  backend "s3" {
    # Pass -backend-config="bucket=..." and -backend-config="key=..." in CI/CD
    encrypt      = true
    use_lockfile = true
  }
}
