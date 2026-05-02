# Part 2 — Stateful App: Session Persistence with NGINX IP Hash

Demonstrates the **stateful problem** in load balancing — and how IP hash routing solves it.

## What This Project Does

Two Node.js app containers, each with its own PostgreSQL database, sit behind NGINX. You can:

1. **See the problem** — switch NGINX to round-robin, write a message, refresh — sometimes you'll land on the other container and see no data (different DB).
2. **See the fix** — switch to IP hash, your IP always routes to the same container, data is consistent.

## Architecture

```
Client
  │
  ▼
NGINX :90  (ip_hash load balancer)
  ├──► app1 :3000  ──► postgres-1
  └──► app2 :3000  ──► postgres-2
```

- **app1** — blue UI, writes/reads from `postgres-1`
- **app2** — green UI, writes/reads from `postgres-2`
- **NGINX** — currently configured with `ip_hash` (session persistence)

## Prerequisites

- [Docker](https://docs.docker.com/get-docker/) + Docker Compose

## Quick Start

```bash
git clone <repo-url>
cd statefull-app-task
docker compose up --build
```

Open **http://localhost:90** in your browser.

## Experiment 1 — Reproduce the Stateful Problem

1. Open [nginx/nginx.conf](nginx/nginx.conf)
2. Change `ip_hash;` → remove it (plain round-robin):

```nginx
upstream apps {
  server app1:3000;
  server app2:3000;
}
```

3. Restart NGINX:

```bash
docker compose restart nginx
```

4. Go to http://localhost:90, type a message, submit.
5. Keep refreshing — you'll alternate between App 1 (blue) and App 2 (green). The message disappears on the other container because **each has its own separate DB**.

## Experiment 2 — Fix with IP Hash

1. Restore `ip_hash;` in [nginx/nginx.conf](nginx/nginx.conf):

```nginx
upstream apps {
  ip_hash;
  server app1:3000;
  server app2:3000;
}
```

2. Restart NGINX:

```bash
docker compose restart nginx
```

3. Now your IP always routes to the same container — data stays consistent.

## Experiment 3 — Test from a Different IP

Connect another device (phone, laptop) on your home network and open http://`<your-machine-IP>`:90.

- Different source IP → NGINX hashes it differently → lands on the other container.
- Confirms IP hash routes different clients to different backends.

Find your machine IP:

```bash
# macOS/Linux
ifconfig | grep "inet " | grep -v 127.0.0.1

# Windows
ipconfig
```

## Project Structure

```
statefull-app-task/
├── app-1/
│   ├── index.js        # Express app (blue), connects to postgres-1
│   ├── package.json
│   └── Dockerfile
├── app-2/
│   ├── index.js        # Express app (green), connects to postgres-2
│   ├── package.json
│   └── Dockerfile
├── nginx/
│   └── nginx.conf      # ip_hash upstream config
├── docker-compose.yml  # Wires everything together
└── Readme.md
```

## Key Concept

| Load Balancing | Behavior | Stateful Safe? |
|----------------|----------|----------------|
| Round-robin | Requests rotate across all backends | No — different DB per backend |
| IP hash | Same client IP → same backend always | Yes — consistent session |

IP hash is a simple form of session persistence. Production alternatives include sticky cookies, shared session stores (Redis), or a single shared database.

## Tear Down

```bash
docker compose down -v
```

`-v` removes the postgres volumes (clears all stored messages).
