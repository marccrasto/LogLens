# TODO P6 (part 2): endpoint tests for /analytics/latency (P3) and /analytics/spikes (P5)
#
# Follow tests/test_error_rate.py: set fake_conn.rows, call the endpoint with
# `client`, check the status and body.
#
# Cover:
#   latency
#     - returns routes in the shape of LatencyResponse
#     - limit=0 and limit=500 get 422
#     - the SQL received the right hours and limit (look in fake_conn.queries)
#   spikes
#     - fake rows with an obvious spike -> the response lists it
#     - threshold=0 gets 422 (gt=0)
#     - Bonus: monkeypatch detect_spikes to check the endpoint passes the threshold through:
#         def test_x(client, monkeypatch):
#             calls = []
#             monkeypatch.setattr("app.routers.analytics.detect_spikes",
#                                 lambda buckets, threshold: calls.append(threshold) or [])
#       monkeypatch is a built-in fixture (like jest.spyOn / jest.mock), undone after the test.
#       Note the path: patch the name where it's USED (app.routers.analytics), not where it's defined.
#
# INTERVIEW Q: Why patch where a function is used, not where it's defined?
# A: `from x import f` copies a reference to f into the importing module.
#    Patching x.f afterwards doesn't change that copy. Patch the name the code
#    under test actually looks up.
