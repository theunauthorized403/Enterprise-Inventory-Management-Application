# Enterprise-Inventory-Management-Application
It is a simple enterprise inventory management application build with Node.js, TypeScript, and Express and deployed on AWS cloud. It uses terraform to build the infrastructure and ansible (SSM) to build the configuration. It uses Github Actions for CI/CD pipeline and will trigger when the code is pushed.

## Run the application locally
1. Clone the github repository
2. Enter the `app` directory and run below command
```bash
cd enterprise-aws-ts/app

# Install dependencies
npm ci

# check ts
tsc --noEmit

# Compile typescript
npm run lint && npm run build

# Start the server
APP_ENV=local PORT=3000 npm start

# Verify the working
curl -i http://127.0.0.1:3000/health
curl -s http://127.0.0.1:3000/api/v1/items
```

## Run the application in AWS Cloud
### 1. One-time initial setup
1. Create an S3 bucket for Terraform state (with versioning, encryption, and public access block enabled) and update `TF_STATE_BUCKET` in `.github/workflows/ci-cd.yml`.
    - [Permissions Required Details](Permissions.md)
2. Configure an AWS IAM OIDC identity provider for GitHub Actions and an IAM role with permissions to manage your Terraform resources and SSM sessions on the target EC2 instance (`Role: app`, `Environment: <APP_ENV>`).
    - [Setup AWS OIDC Details](OIDCSetup.md)
3. Add the GitHub Actions variable and environment:
    - Set the repository or environment variable `AWS_OIDC_ROLE_ARN` to your IAM role ARN.
    - Ensure the GitHub environment matching `APP_ENV` (default `dev` in `.github/workflows/ci-cd.yml`) exists.
    - [Github Variables Screenshot](files/github-variables.png)

### 2. 

### Use Github Actions pipeline to deploy code in future
```bash
# go to the app directory
cd app

# Check local build before pushing it to github
npm run lint && npm run build

# If all good, then push changes to github
git add .
git commit -m "Update inventory application logic"
git push origin main
```

- This will trigger the `.github/workflows/ci-cd.yml` workflow on main branch.
- The workflow will look for the branch name, and fetch the environment based on the branch name
    - if branch = "main" => then set `env:"production"`
    - if branch = "stage" => then set `env:"staging"`
    - else set `env:"staging"`

- Monitor Github Actions pipeline logs for status and any error
- Verify the live deployment via the ALB
- Retrieve alb_dns_name from terraform output and check the endpoint
```
curl -i "http://<ALB_DNS_NAME>/health"
```
---
### Homepage screenshot
![Homepage-Screenshot](files/homepage-screenshot.png)