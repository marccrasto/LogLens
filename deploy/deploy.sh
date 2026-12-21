#!/usr/bin/env bash
# TODO (yours, deploy): zero-downtime deploy of the Node API on EC2
#
# Runs on the instance with the image tag as its argument: ./deploy.sh <git-sha>
# Start with: set -euo pipefail
#
# Carry-overs
#   C5  Blue/green with Nginx (see nginx/nginx.conf, N1):
#       - Work out which colour is live (from the upstream file or docker ps).
#       - Pull the new image and start it as the OTHER colour, on the same Docker
#         network as Nginx, publishing no host port.
#       - Health check it (C6). On failure: stop and remove the NEW container,
#         leave the old one serving, exit 1.
#       - Switch Nginx to the new colour: rewrite upstream.conf, nginx -t, nginx -s reload.
#       - docker stop the OLD container (SIGTERM, so server.js's graceful
#         shutdown runs), THEN docker rm it.
#   C6  Retry the health check instead of `sleep 5`:
#       up to N attempts, a short sleep between them, success on HTTP 200 from
#       /health. Check from inside the network, e.g.
#       docker run --rm --network <net> curlimages/curl -fsS http://api-node-green:3000/health
#       (or docker exec into nginx). Log each attempt so a failed deploy explains itself.
#   C8  Don't read an env file from disk. Fetch secrets at start-up from Secrets
#       Manager / Parameter Store (see infra/terraform/secrets.tf), e.g. with
#       aws secretsmanager get-secret-value, using the instance's IAM role, not stored keys.
#   C7  Pass DB_SSL=true and DB_CA_PATH so the app verifies the RDS certificate.
#
# The FastAPI container: simpler, since only Node calls it. Replace it the same
# way, or accept a few seconds of 502s from /api/analytics during deploys and
# note that as a known trade-off.
