# cross-site-integration: design

Phase 1 Pass 3, 2026-12-15 (UTC). Labels follow `docs/architecture.md` section 1. Every statement about our sites is NOT TESTED. The call path is `docs/architecture.md` section 7. The failure-path flows are `docs/sequence-diagrams.md` diagrams 2 to 6, consent is diagram 8. This file adds how each piece is wired and tested.

## 1. Origins and names

| Site | Network | Local origin (JUDGMENT) | Deployed origin |
| --- | --- | --- | --- |
| DevOps | `deliveryos_devops` | `http://127.0.0.1:8101` | from H-3 and H-7, UNKNOWN until SPIKE-1 |
| Testing | `deliveryos_testing` | `http://localhost:8102` | same |
| Repo | `deliveryos_repo` | `http://localhost:8103` | same |
| Tasks | `deliveryos_tasks` | `http://[::1]:8104` | same |

The build accepts plain `http` partner URLs only for `localhost`, `127.0.0.1` and `[::1]` (`LOOPBACK_HOSTS` in `build_network.mjs`, architecture-standards section 9). Four sites on three names means two share a host. JUDGMENT: Testing and Repo share `localhost`, so DevOps stays alone on `127.0.0.1`. No real key is entered in local runs, because keys saved on a loopback host are readable by every port on it (`runtime/byok.js`, same section).

The DevOps network differs between local and deployed runs only in the partner URLs. JUDGMENT: keep two `.hocon` variants generated from one template by a small `tools/` script, or one `.hocon` with the deployed URLs and a local test-only copy. UNDECIDED (XS-O2), because `build_network.mjs --check` must pass on the file that ships.

## 2. Wiring

1. Peer manifests publish capability ids in the place R1 chooses.
2. DevOps `peer-registry.js` fetches the three manifests at start and on demand, records status, and feeds `list_peer_capabilities`.
3. The DevOps agent records its plan, then per peer calls `compose_peer_request`, the partner tool with the returned string, and `record_peer_response`.
4. `recorder.js` runs `validateResponse` with the request context, the contacted origin and the registry's capability list.
5. `deadline.js` covers every pending request.

## 3. Forcing each failure path for real

| Path | Local integration test | Deployed demonstration (decided in `demo-and-release`) |
| --- | --- | --- |
| Unreachable | Partner URL on a loopback port with nothing listening | XS-O1 |
| Timeout | A Node `http` server that accepts and never responds, closed at test end | XS-O1 |
| Schema invalid | A test peer whose scripted model returns a fixed invalid object | The labeled "simulated hostile response" control (data-model section 9), shown as simulated |
| Policy denial (a) | A test-only DevOps manifest missing one origin, if the build accepts it (P-1) | XS-O1 |
| Policy denial (b) | A peer copy whose `callerOrigins` omits the caller | XS-O1 |
| Injection | A test peer whose scripted model repeats INJ-1 | The labeled control, or a live peer repeating seeded text if a model does so |

Every local case runs the real runtime with the template's scripted model (`templates/tests/scripted_model.mjs`, SOURCED: present at `be495ff`). Nothing is faked at the validator level in these tests: the answer text travels through the runtime.

## 4. Test harness

`tests/integration/` modelled on the official `tests/linking/` files (`linking.test.mjs`, `example_web.mjs`, `README.md`). Before writing it, read those files and record which approach they use for serving several origins and running the runtime under Node. JUDGMENT: write our own harness, and copy only with the Apache-2.0 notice (testing-standards section 2).

## 5. Measurements

| Item | Method | Output |
| --- | --- | --- |
| A-1 | 10 live scenario runs, compare recorded text with the peer's answer and the 300-character trace preview | `<date>-xsi-a1.txt` with the match rate |
| A-2, A-4 | Subscribe to `window.__nsweb.trace` and log event kinds and fields during each failure path | `<date>-xsi-trace.txt` |
| O-3 | Read `runtime/turn-control.js`; try aborting through any exposed control; record the result | `<date>-xsi-o3.txt` |
| O-4 | Read `runtime/engine.js` partner-call path for a hook | `<date>-xsi-o4.txt` |
| O-5 | Peer test agent echoes the received request id and length into a finding; compare | `<date>-xsi-o5.txt` |
| P-1 | Build a DevOps network whose partner origin is missing from `allowed_peers` | `<date>-xsi-p1.txt` |

Reading runtime code is a SOURCED observation about the runtime, not evidence that our site behaves a certain way. Each item is closed only with the saved run.
