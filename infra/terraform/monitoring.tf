# TODO TF3 (carry-over C9): CloudWatch retention and alarms
#
# You did logs, metric filters, an alarm and a dashboard in the Job Tracker.
# The carry-overs:
#
# 1. LOG RETENTION: aws_cloudwatch_log_group for each service with
#    retention_in_days = 14 (or 30). The default is "never expire", and you pay
#    for storage forever.
#
# 2. "APP IS DOWN" ALARM (new): an error-rate alarm can't fire when the app is
#    completely dead, because a dead app writes no logs at all. Options:
#    a. Route 53 health check on http://<instance>/health, plus a CloudWatch alarm
#       on its HealthCheckStatus metric (it lives in us-east-1). Simplest.
#    b. A CloudWatch Synthetics canary: a small script AWS runs every few minutes
#       that requests /health (and can click through the UI). More powerful,
#       small cost per run.
#    Either way: treat_missing_data = "breaching", because no data should alarm here.
#
# 3. LATENCY ALARM (new): from the durationMs field in your JSON logs:
#    - a metric filter that extracts durationMs as a metric value
#      (pattern { $.durationMs = * }, value $.durationMs)
#    - an alarm on extended_statistic = "p95" above e.g. 1000 ms for 3 of 5 periods.
#      p95, not average (see P3 for why).
#
# 4. SNS topic + email subscription (var.alarm_email) as every alarm's alarm_actions.
#    You'll have to confirm the subscription email once.
#
# Because both services log the same field names (Pino + structlog), one metric
# filter pattern covers both log groups.
#
# INTERVIEW Q: Monitoring vs observability?
# A: Monitoring watches known signals and alerts on them (CPU, error rate,
#    p95 latency). Observability is being able to answer NEW questions about the
#    system from its outputs: logs, metrics and traces, tied together by IDs like
#    the request ID in this project.
# INTERVIEW Q: What would you alert on for a web API?
# A: The "golden signals": latency (p95/p99), traffic (requests per minute),
#    errors (5xx rate) and saturation (CPU, memory, DB connections), plus an
#    external "is it up" check. Alert on symptoms users feel, not every metric,
#    or people learn to ignore the alerts.
