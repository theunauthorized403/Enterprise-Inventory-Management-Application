- Resource: S3
    - Permissions Needed: s3:GetObject, s3:PutObject, s3:DeleteObject, s3:ListBucket
    - For Resource: your Terraform state bucket (optional - KMS permissions if the bucket uses a customer-managed KMS key).
- Resource: EC2
    - 

| Resource | Permissions Needed | To Access Resource | Comments |
| :--- | :--- | :--- | :--- |
| S3 | s3:GetObject, s3:PutObject, s3:DeleteObject, s3:ListBucket | 1) your Terraform state bucket <br> 2) (Optional) KMS permissions - if the bucket uses a customer-managed KMS key|
|EC2|ec2:CreateVpc, ec2:DeleteVpc, ec2:DescribeVpcs, ec2:CreateSubnet, ec2:DeleteSubnet, ec2:DescribeSubnets, ec2:CreateInternetGateway, ec2:AttachInternetGateway, ec2:CreateNatGateway, ec2:AllocateAddress, ec2:CreateRouteTable, ec2:CreateRoute, ec2:AssociateRouteTable, ec2:CreateSecurityGroup, ec2:AuthorizeSecurityGroupIngress, ec2:AuthorizeSecurityGroupEgress, ec2:RevokeSecurityGroupIngress, ec2:RevokeSecurityGroupEgress, ec2:RunInstances, ec2:TerminateInstances, ec2:DescribeInstances, ec2:DescribeImages, ec2:DescribeAvailabilityZones, ec2:CreateTags, ec2:DeleteTags, ec2:DescribeTags|*|
|ELB|elasticloadbalancing:CreateLoadBalancer, elasticloadbalancing:DeleteLoadBalancer, elasticloadbalancing:DescribeLoadBalancers, elasticloadbalancing:CreateTargetGroup, elasticloadbalancing:DeleteTargetGroup, elasticloadbalancing:DescribeTargetGroups, elasticloadbalancing:RegisterTargets, elasticloadbalancing:DeregisterTargets, elasticloadbalancing:CreateListener, elasticloadbalancing:DeleteListener, elasticloadbalancing:ModifyLoadBalancerAttributes, elasticloadbalancing:AddTags|*|
|IAM|iam:CreateRole, iam:DeleteRole, iam:GetRole, iam:AttachRolePolicy, iam:DetachRolePolicy, iam:CreateInstanceProfile, iam:DeleteInstanceProfile, iam:GetInstanceProfile, iam:AddRoleToInstanceProfile, iam:RemoveRoleFromInstanceProfile, and iam:PassRole (scope iam:PassRole to the EC2 role ARN).|1) EC2 <br> 2)scope iam:PassRole to the EC2 role ARN.|
|Ansible Dynamic Inventory|ec2:DescribeInstances, ec2:DescribeTags||so the amazon.aws.aws_ec2 inventory plugin can filter running instances with tag:Role=app and tags.Environment=<APP_ENV>.|
|SSM Deployment|ssm:StartSession, ssm:TerminateSession|scoped to arn:aws:ec2:<REGION>:<ACCOUNT_ID>:instance/* with tag conditions where appropriate|so the amazon.aws.aws_ec2 inventory plugin can filter running instances with tag:Role=app and tags.Environment=<APP_ENV>.|
|SSM Deployment|ec2messages:AcknowledgeMessage, ec2messages:GetEndpoint, ec2messages:GetMessages, ec2messages:SendReply||as required by Session Manager sessions|

## Below is the json IAM policy permissions
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "TerraformStateS3",
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:PutObject",
        "s3:DeleteObject",
        "s3:ListBucket"
      ],
      "Resource": [
        "arn:aws:s3:::edubox-terraform-state-files",
        "arn:aws:s3:::edubox-terraform-state-files/*"
      ]
    },
    {
      "Sid": "TerraformEc2VpcAlb",
      "Effect": "Allow",
      "Action": [
        "ec2:*",
        "elasticloadbalancing:*"
      ],
      "Resource": "*"
    },
    {
      "Sid": "TerraformIamForEc2Ssm",
      "Effect": "Allow",
      "Action": [
        "iam:CreateRole",
        "iam:DeleteRole",
        "iam:GetRole",
        "iam:AttachRolePolicy",
        "iam:DetachRolePolicy",
        "iam:CreateInstanceProfile",
        "iam:DeleteInstanceProfile",
        "iam:GetInstanceProfile",
        "iam:AddRoleToInstanceProfile",
        "iam:RemoveRoleFromInstanceProfile",
        "iam:ListInstanceProfilesForRole",
        "iam:ListAttachedRolePolicies",
        "iam:ListRolePolicies",
        "iam:PassRole"
      ],
      "Resource": "*"
    },
    {
      "Sid": "AnsibleSsmSessionAccess",
      "Effect": "Allow",
      "Action": [
        "ssm:StartSession",
        "ssm:TerminateSession",
        "ssm:DescribeSessions",
        "ssm:GetConnectionStatus"
      ],
      "Resource": [
        "arn:aws:ec2:us-east-1:778312248868:instance/*",
        "arn:aws:ssm:us-east-1:778312248868:document/SSM-SessionManagerRunShell"
      ]
    }
  ]
}
```