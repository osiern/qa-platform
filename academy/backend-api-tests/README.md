# Backend and API tests

Pytest integration suite for the `qa-platform` shop. Tests use the running local Compose stand and cover HTTP API behavior, PostgreSQL persistence and constraints, Redis sessions and cart, Kafka payment processing, gRPC inventory, and key end-to-end flows.

## Run

From the `qa-platform` root, prepare the clients and start the isolated test environment.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.lock.txt
.venv/bin/python -m grpc_tools.protoc -I. --python_out=. --grpc_python_out=. shop/proto/inventory.proto
sh scripts/dc.sh up -d --build
```

Run the complete suite from this directory:

```sh
../../.venv/bin/python -m pytest -n 2 -m regression --junitxml=../artifacts/backend.xml
```

Select an area with its marker:

```sh
../../.venv/bin/python -m pytest -m smoke
../../.venv/bin/python -m pytest -m api
../../.venv/bin/python -m pytest -m 'grpc or postgres or sql or redis or kafka'
../../.venv/bin/python -m pytest -m e2e
../../.venv/bin/python -m pytest -m docker
```

The stand must be healthy before running tests. Each test creates uniquely named data and removes its own records and cache keys. Allure results are written to `academy/artifacts/allure-results/backend-api-tests`.

## Running in CI

Push and pull request runs execute the full regression suite with two pytest workers. Manual runs can select the smoke subset for the backend step. The regression suite already includes smoke tests. CI compares up to ten non-skipped results per test on the same commit using cached JUnit outcomes. A change of outcome is a signal to investigate. The first run establishes a baseline. No retries hide failures.

## Test design

- `ShopApi` shares a transport across auth, catalog, cart and order operations. Use typed methods for valid input and `request` for deliberately invalid payloads. The HTTP report includes the route, status and response size. Bodies and headers are omitted.
- `make_user` and `make_product` register cleanup as records are created. User cleanup runs before product cleanup so foreign keys stay valid.
- Kafka tests read every partition without joining the worker group. Duplicate tests wait for its committed offset. The multi-partition case creates and removes a unique two-partition topic. Run these tests only on the local or CI test cluster.
- Redis expiration tests shorten TTL only for keys created by that test. Dependency failures are simulated in-process with the ASGI app.
- OpenAPI checks compare live JSON and declared fields against independent consumer models. The gRPC suite also checks field numbers and wire types.

## Coverage

| Path | Coverage |
| --- | --- |
| `tests/api/` | HTTP status codes, schemas, validation, authentication, authorization, catalog, cart, orders and idempotency |
| `tests/backend/database/` | SQL persistence, PostgreSQL constraints, transactions, locking, concurrent checkout and cleanup |
| `tests/backend/redis/` | Session and cart data, key types, TTL and API/cache consistency |
| `tests/backend/kafka/` | Outbox, payment events, worker processing and duplicate handling |
| `tests/backend/grpc/` | Inventory contract, authorization, error codes and database consistency |
| `tests/e2e/` | Order, discounted payment, retries, cancellation and stock restoration across services |
| `tests/platform/` | Compose health, dependencies, ports, volumes, service discovery and logs |
| `clients/` | Small HTTP, SQL, Redis, Kafka, gRPC and Compose helpers shared by tests |

## Known application defects

- Product search does not escape `%` and `_` in `ILIKE`; the API test records this as a strict expected failure.
- A malformed Kafka payment event can stop the worker; the current application has no dead-letter queue.
