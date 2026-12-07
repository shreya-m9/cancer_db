# Secrets live in .env (git-ignored). Copy .env.example to get started.
ifeq (,$(wildcard .env))
$(error .env not found: run 'cp .env.example .env' and set MYSQL_ROOT_PASSWORD)
endif
include .env
export MYSQL_ROOT_PASSWORD
export MYSQL_PWD := $(MYSQL_ROOT_PASSWORD)

COMPOSE := docker compose
# Pass the password via MYSQL_PWD instead of -p, so it isn't on the mysql command line.
MYSQL   := $(COMPOSE) exec -e MYSQL_PWD db mysql -uroot

API_PORT := 8000
WEB_PORT := 5173
# Background servers write their process id (*.pid) and output (*.log) here.
RUN := .run

.DEFAULT_GOAL := help
.PHONY: help up down restart reset status logs db-up db-logs shell queries \
        install web-install api web api-start web-start api-stop web-stop

help: ## Show this help
	@grep -hE '^[a-z_-]+:.*## ' $(firstword $(MAKEFILE_LIST)) | awk -F':.*## ' '{printf "  make %-12s %s\n", $$1, $$2}'

# ---------------------------------------------------------------- everything

up: db-up api-start web-start ## Start everything: database, API and frontend
	@echo ""
	@echo "  Dashboard  http://localhost:$(WEB_PORT)"
	@echo "  API docs   http://localhost:$(API_PORT)/docs"
	@echo "  Logs       make logs    Stop  make down"

down: web-stop api-stop ## Stop everything (keeps the data)
	$(COMPOSE) down

restart: down up ## Stop everything, then start it again

reset: web-stop api-stop ## Wipe the database, rebuild it from the SQL/CSVs, start everything
	$(COMPOSE) down -v
	@$(MAKE) --no-print-directory up

status: ## Show what's running
	@$(COMPOSE) ps
	@echo ""
	@for name in api web; do \
	  if [ -f $(RUN)/$$name.pid ] && kill -0 $$(cat $(RUN)/$$name.pid) 2>/dev/null; then \
	    echo "  $$name: running (pid $$(cat $(RUN)/$$name.pid))"; \
	  else echo "  $$name: stopped"; fi; \
	done

logs: ## Follow the API and frontend logs (Ctrl+C to stop watching)
	@tail -n 20 -f $(RUN)/api.log $(RUN)/web.log

# ---------------------------------------------------------------- database

db-up: ## Start only the database (waits until healthy)
	$(COMPOSE) up -d --build --wait

db-logs: ## Follow the database logs
	$(COMPOSE) logs -f db

shell: ## Open a mysql shell on cancer_db
	$(MYSQL) cancer_db

queries: ## Run cancer_sample_queries.sql
	$(COMPOSE) exec -T -e MYSQL_PWD db mysql -uroot -t < cancer_sample_queries.sql

# ---------------------------------------------------------------- dependencies
# File targets: these only run when the packages are missing or the dependency list changed.

.venv/bin/uvicorn: requirements.txt
	python3 -m venv .venv
	.venv/bin/pip install -r requirements.txt
	@touch $@

frontend/node_modules: frontend/package.json
	cd frontend && npm install
	@touch $@

install: .venv/bin/uvicorn ## Install the API's Python packages (automatic on 'make up')

web-install: frontend/node_modules ## Install the frontend's npm packages (automatic on 'make up')

# ---------------------------------------------------------------- background servers
# start: skip if already running; refuse if something else holds the port;
#        otherwise launch in the background, record its pid, and wait until it answers.

api-start: .venv/bin/uvicorn
	@mkdir -p $(RUN)
	@if [ -f $(RUN)/api.pid ] && kill -0 $$(cat $(RUN)/api.pid) 2>/dev/null; then \
	  echo "API already running"; \
	elif lsof -iTCP:$(API_PORT) -sTCP:LISTEN -t >/dev/null 2>&1; then \
	  echo "Port $(API_PORT) is already in use (a 'make api' in another terminal?). Stop that first."; exit 1; \
	else \
	  nohup .venv/bin/uvicorn app.main:app --reload --port $(API_PORT) > $(RUN)/api.log 2>&1 & echo $$! > $(RUN)/api.pid; \
	  printf "Starting API"; \
	  for i in $$(seq 1 60); do \
	    curl -sf -o /dev/null http://localhost:$(API_PORT)/api/lookups && { echo " ready"; exit 0; }; \
	    kill -0 $$(cat $(RUN)/api.pid) 2>/dev/null || break; \
	    printf "."; sleep 0.5; \
	  done; \
	  echo " failed. Last lines of $(RUN)/api.log:"; tail -n 15 $(RUN)/api.log; exit 1; \
	fi

web-start: frontend/node_modules
	@mkdir -p $(RUN)
	@if [ -f $(RUN)/web.pid ] && kill -0 $$(cat $(RUN)/web.pid) 2>/dev/null; then \
	  echo "Frontend already running"; \
	elif lsof -iTCP:$(WEB_PORT) -sTCP:LISTEN -t >/dev/null 2>&1; then \
	  echo "Port $(WEB_PORT) is already in use (a 'make web' in another terminal?). Stop that first."; exit 1; \
	else \
	  (cd frontend && exec nohup ./node_modules/.bin/vite --port $(WEB_PORT) --strictPort) > $(RUN)/web.log 2>&1 & echo $$! > $(RUN)/web.pid; \
	  printf "Starting frontend"; \
	  for i in $$(seq 1 60); do \
	    curl -sf -o /dev/null http://localhost:$(WEB_PORT) && { echo " ready"; exit 0; }; \
	    kill -0 $$(cat $(RUN)/web.pid) 2>/dev/null || break; \
	    printf "."; sleep 0.5; \
	  done; \
	  echo " failed. Last lines of $(RUN)/web.log:"; tail -n 15 $(RUN)/web.log; exit 1; \
	fi

# stop: ask nicely (TERM), wait up to 5s, then force (KILL). Safe to run when already stopped.
api-stop web-stop: %-stop:
	@pidfile=$(RUN)/$*.pid; \
	if [ -f $$pidfile ] && kill -0 $$(cat $$pidfile) 2>/dev/null; then \
	  pid=$$(cat $$pidfile); kill $$pid; \
	  for i in $$(seq 1 10); do kill -0 $$pid 2>/dev/null || break; sleep 0.5; done; \
	  kill -0 $$pid 2>/dev/null && kill -9 $$pid; \
	  echo "Stopped $*"; \
	fi; \
	rm -f $$pidfile

# ---------------------------------------------------------------- foreground (for debugging)

api: .venv/bin/uvicorn ## Run only the API in this terminal, with live output
	.venv/bin/uvicorn app.main:app --reload --port $(API_PORT)

web: frontend/node_modules ## Run only the frontend in this terminal, with live output
	cd frontend && npm run dev -- --port $(WEB_PORT)
