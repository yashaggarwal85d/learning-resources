# FACT-CHECK: sd.design-distributed-cache

Adversarial fact-check, self-review, 2 January 2027, against the fetched sources, `examples.py` and `lab/cache_lab.py` (Redis 7.0.15). No independent reviewer.

| # | Claim | Evidence | Status |
|---|---|---|---|
| 1 | 99% to 98% takes the database from 17,361 to 34,722 reads a second | `examples.py`, from stated assumptions | Confirmed |
| 2 | One Redis process served over 92,000 reads a second | Lab: 92,223 to 97,308, client on the same machine | Confirmed |
| 3 | 10% of items gives 89% of hits; 99% needs 81% | `examples.py`, popularity 1/rank | **Corrected**: the text now also says the cache must keep the right items. In the lab the ideal is 81% and LFU reached 77.3% |
| 4 | Real traffic is often more skewed | Twitter: read-heavy clusters have a median α around 1.4 | Confirmed, quote added |
| 5 | Write the database, then delete | Azure and Facebook | Confirmed |
| 6 | Modulo moves 96% of keys, the ring 4.3% | `examples.py`: 95.6% and 4.9% simulated, 95.7% and 4.3% in theory | Confirmed; the reel shows the theory |
| 7 | Fullest node 3.9 times its share with 1 point, 1.2 with 150 | `examples.py`, one set of names | Confirmed, said as "our" |
| 8 | A scan takes LRU from 71.8% to 58.1%, LFU from 77.3% to 75.9% | Lab | Confirmed for this workload |
| 9 | 200 rebuilds at once with no protection, 1 with a lock | Lab, three runs each | Confirmed |
| 10 | Random early refresh still gives about 40 | Lab | **Wrong, corrected**: the test key's 1 s expiry was shorter than the window in which early refresh starts. With 3 s it peaks at 3 to 6. Both figures are now in the notes |
| 11 | Leases cut peak queries from 17K to 1.3K a second | Facebook, for keys prone to herds | Confirmed |
| 12 | A late fill leaves the old value; a lease refuses it | Lab, and Meta 2022 | Confirmed |
| 13 | A dead node sends 95,486 reads a second to the database | `examples.py` | Confirmed |
| 14 | The spare pool "fills in minutes" | Facebook: hit rates exceed 35% in under 4 minutes | **Corrected** to "starts helping within minutes" |
| 15 | Newer eviction designs use queues | S3-FIFO, SOSP 2023 | **Source added**; it had none |
| 16 | Redis samples 5 keys by default | Redis docs | Confirmed |
| 17 | 200 local copies leave 200 reads a second | Arithmetic, one refresh per server per second | Confirmed; assumes each server refreshes once |

## Red team

- **Predict 4.** Under a steeper curve the answer is lower. The explanation says so.
- **Predict 7.** True for hash modulo with any neighbouring node counts.
- **Predict 11.** Assumes all clients look during the 200 ms rebuild; the question says they keep reading.
- **Predict 13.** "Nothing" is right if the fill lands before the delete. The question fixes the order.
- **Predict 16.** Copies on several nodes also work; the explanation gives that as the alternative.
