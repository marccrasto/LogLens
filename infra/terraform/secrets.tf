# TODO TF2 (new, carry-over C8): secrets in AWS Secrets Manager or Parameter Store
#
# WHAT: Store the database password (or the whole DATABASE_URL) in AWS, and have
#   the app or deploy script fetch it at start-up using the EC2 instance's IAM role.
# WHY NOT AN ENV FILE ON THE INSTANCE: anyone with shell access can read it, it
#   ends up in backups and AMIs, it's easy to commit by accident, rotating it
#   means editing files by hand, and there's no record of who read it. Secrets
#   Manager encrypts it with KMS, controls access through IAM, and logs every
#   read in CloudTrail (which you used in the NextWork project).
# SECRETS MANAGER vs PARAMETER STORE
#   Parameter Store SecureString: free for standard parameters, simple. Good for this project.
#   Secrets Manager: about $0.40 per secret per month, but has automatic rotation
#   (including for RDS passwords). RDS can also manage the master password in
#   Secrets Manager for you: manage_master_user_password = true on aws_db_instance.
# STEPS
#   1. Generate the password: resource "random_password" "db" { length = 32, special = false }
#      (special characters in a password inside a URL need escaping, so avoid them here.)
#   2. Store it: aws_ssm_parameter (type = "SecureString") or
#      aws_secretsmanager_secret + aws_secretsmanager_secret_version.
#   3. IAM: a policy allowing ONLY ssm:GetParameter (or secretsmanager:GetSecretValue)
#      on that one ARN, attached to the EC2 instance's role. Least privilege.
#   4. In deploy.sh: fetch it with the AWS CLI and pass it to `docker run -e`.
#      Note: it's still visible in `docker inspect` on the box. Fetching inside the
#      app at start-up avoids that; a fine follow-up improvement.
#   Gotcha: the password also lands in Terraform state, which is why state must stay private.
# CHECK: aws ssm get-parameter --name /loglens/database-url --with-decryption
#   works from the instance, and fails from a role without the policy.
#
# INTERVIEW Q: How do you manage secrets in a deployed app?
# A: Never in Git or the image. Use a secrets manager (AWS Secrets Manager or
#    Parameter Store, Vault), access through IAM roles rather than long-lived
#    keys, least-privilege policies, rotation, and audit logs of who read what.
