# TODO TF1 (new, carry-over C12): infrastructure as code with Terraform. Do this LAST (stage 10).
#
# WHAT: You describe the AWS resources you want (EC2, RDS, security groups,
#   alarms) in .tf files. `terraform plan` shows what would change;
#   `terraform apply` makes AWS match the files. Terraform records what it
#   created in a STATE file, so next time it knows what already exists.
# WHY: Clicking through the console can't be reviewed, repeated or undone
#   reliably. With code, the whole environment is in Git: you can review
#   changes in a PR, rebuild it in another region, and `terraform destroy`
#   when you're done so nothing keeps billing you.
#
# THE WORKFLOW
#   terraform init      download the AWS provider (once, and after adding providers)
#   terraform fmt       format the files
#   terraform validate  check the syntax
#   terraform plan      PREVIEW the changes. Read it every time.
#   terraform apply     make the changes (asks for confirmation)
#   terraform destroy   delete everything this config created
#
# STEPS (one at a time: plan and apply after each)
#   1. terraform { required_providers { aws = { source = "hashicorp/aws", version = "~> 6.0" } } }
#      provider "aws" { region = var.region }    (pin versions: same idea as C11)
#   2. Look up the default VPC and an Ubuntu or Amazon Linux AMI with `data` blocks
#      (data sources READ existing things; resources CREATE things).
#   3. Security groups:
#      - web: allow 80/443 from anywhere, 22 only from your IP (var.my_ip)
#      - db: allow 5432 ONLY from the web security group (reference the SG, not an IP range)
#   4. aws_db_instance: postgres, db.t4g.micro, publicly_accessible = false,
#      the db security group, storage_encrypted = true, skip_final_snapshot = true
#      (fine for a learning project), and the password from secrets.tf (C8).
#   5. aws_instance for the app: the web security group, an IAM instance profile
#      that can read the secret (C8) and write CloudWatch logs, and user_data
#      that installs Docker.
#   6. Then secrets.tf (C8) and monitoring.tf (C9).
# IMPORTANT
#   - Never commit terraform.tfstate or *.tfvars (already in .gitignore). State
#     can contain secrets in plain text.
#   - Later: keep state in an S3 bucket (with locking) instead of on your laptop,
#     so CI and other people share one copy.
#   - Import what you already clicked into existence (terraform import), or build
#     fresh and delete the clicked version.
#
# INTERVIEW Q: What is Terraform state, and why does it matter?
# A: A JSON record mapping each resource in your code to the real AWS resource
#    ID. Terraform compares code, state and reality to plan changes. Lose it and
#    Terraform no longer knows it manages those resources; share it badly and two
#    people can apply at once. Hence remote state with locking.
# INTERVIEW Q: Declarative vs imperative infrastructure?
# A: Declarative (Terraform, CloudFormation): you describe the end state and the
#    tool works out the steps. Imperative (shell scripts, AWS CLI): you write the
#    steps. Declarative is idempotent: applying twice changes nothing the second time.
# INTERVIEW Q: What is configuration drift?
# A: Someone changes a resource in the console, so reality no longer matches the
#    code. `terraform plan` shows the drift; the fix is to make every change in code.
