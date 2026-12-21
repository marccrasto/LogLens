# TODO P6 (part 1): tests for detect_spikes (P4)
#
# detect_spikes is a pure function, the easiest kind to test: no client, no
# fake database, just inputs and expected outputs.
#
# STEPS
#   1. Write a small helper that builds buckets from a list of error counts:
#        def make_buckets(counts): return [{"bucket": datetime(2026, 12, 20, h, tzinfo=UTC), "errors": c} for h, c in enumerate(counts)]
#   2. Write tests for:
#      - one obvious spike, e.g. [10, 11, 9, 10, 12, 10, 60]: exactly one result, the last bucket
#      - flat data [5, 5, 5, 5]: no spikes (and no ZeroDivisionError)
#      - fewer than 3 buckets: []
#      - min_errors: a quiet service [0, 0, 0, 0, 0, 0, 3] isn't a spike with the default min_errors=5
#      - the result's "expected" and "z_score" are rounded to 2 decimal places
#   3. Use @pytest.mark.parametrize to run one test over several inputs:
#        @pytest.mark.parametrize("counts", [[], [4], [4, 9]])
#        def test_not_enough_history(counts):
#            assert detect_spikes(make_buckets(counts)) == []
#      It's like Jest's test.each.
# CHECK: pytest -v tests/test_spikes.py
#
# INTERVIEW Q: What makes a good unit test?
# A: It tests one behaviour, is fast and deterministic (no real network, clock
#    or randomness), and its name says what it checks. Cover the normal case
#    plus the edges: empty input, one item, boundaries and invalid input.
#    Arrange-Act-Assert keeps it readable.
#
# INTERVIEW Q: Unit vs integration vs end-to-end tests?
# A: Unit: one function in isolation (this file). Integration: several parts
#    together, e.g. the endpoint with a real Postgres (testcontainers, or a
#    Postgres service in CI). End-to-end: the whole system through its real
#    interface, like a browser. Lots of unit tests, fewer integration tests,
#    a handful of E2E: the testing pyramid.
