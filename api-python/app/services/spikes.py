import statistics  # noqa: F401  (you'll use it in P4)

# TODO P4: error spike detection with z-scores
#
# WHAT: A z-score says how unusual a value is: how many standard deviations it
#   sits above (or below) the average.
#     z = (value - mean) / standard_deviation
#   If a service usually has 10 +/- 3 errors per hour, then 40 errors gives
#   z = (40 - 10) / 3 = 10, which is clearly a spike. 13 errors is z = 1, normal noise.
# WHY NOT A FIXED THRESHOLD ("alert above 50 errors")? A busy service may
#   always have 50, and a quiet one may be on fire at 5. A z-score compares each
#   service to its own normal.
#
# CONTRACT
#   detect_spikes(buckets, threshold=3.0, min_errors=5) -> list of dicts
#   buckets: the output of queries.error_rate_buckets, oldest first; each has
#            "bucket" (datetime) and "errors" (int), plus other keys you ignore.
#   Returns one dict per spike, oldest first:
#     {"bucket": ..., "errors": ..., "expected": <mean, rounded to 2 dp>,
#      "z_score": <rounded to 2 dp>}
#
# STEPS
#   1. Fewer than 3 buckets -> return [] (not enough history to know what's normal).
#   2. counts = [b["errors"] for b in buckets]
#      mean = statistics.fmean(counts); std = statistics.pstdev(counts)
#   3. std == 0 (every bucket the same) -> return [] (nothing is unusual,
#      and you'd divide by zero).
#   4. Keep buckets where z >= threshold AND errors >= min_errors. min_errors
#      stops a jump from 0 to 2 errors counting as a spike on a quiet service.
# CHECK: pytest tests/test_spikes.py   (you write those tests in P6)
#
# INTERVIEW Q: What's the weakness of mean and standard deviation here?
# A: The spikes themselves pull the mean up and inflate the standard deviation,
#    which can hide the spikes ("masking"). Robust alternatives use the median
#    and MAD (median absolute deviation), or compare each bucket only to a
#    rolling window of the buckets BEFORE it.
#
# INTERVIEW Q: Population vs sample standard deviation (pstdev vs stdev)?
# A: pstdev divides by n and treats the data as the whole population. stdev
#    divides by n - 1 to estimate a larger population from a sample. Here we
#    describe exactly these buckets, so pstdev.


def detect_spikes(buckets: list[dict], threshold: float = 3.0, min_errors: int = 5) -> list[dict]:
    # Your code goes here
    raise NotImplementedError("TODO P4: detect_spikes() not implemented")
