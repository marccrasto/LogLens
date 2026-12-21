# TODO (yours, Docker): image for the Node API
# - Build context is the repo root (the image also needs frontend/); set FRONTEND_DIR to match
# - Install production dependencies only, with npm ci
# - Run as a non-root user
# - Start with CMD ["node", "src/server.js"], not "npm start": npm doesn't pass
#   SIGTERM on to Node, so graceful shutdown (C5) wouldn't run
# - Copy the RDS CA bundle in for C7
# - Optional: a HEALTHCHECK that hits /health
