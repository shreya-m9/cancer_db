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

.DEFAULT_GOAL := help
.PHONY: help up down reset shell queries logs status install api web-install web

help: ## Show this help
	@grep -hE '^[a-z_-]+:.*## ' $(firstword $(MAKEFILE_LIST)) | awk -F':.*## ' '{printf "  make %-12s %s\n", $$1, $$2}'

up: ## Build and start the database (waits until healthy)
	$(COMPOSE) up -d --build --wait

down: ## Stop the database (keeps data)
	$(COMPOSE) down

reset: ## Wipe the data volume and rebuild from scratch
	$(COMPOSE) down -v
	$(COMPOSE) up -d --build --wait

shell: ## Open a mysql shell on cancer_db
	$(MYSQL) cancer_db

queries: ## Run cancer_sample_queries.sql
	$(COMPOSE) exec -T -e MYSQL_PWD db mysql -uroot -t < cancer_sample_queries.sql

logs: ## Follow the database logs
	$(COMPOSE) logs -f db

status: ## Show container status
	$(COMPOSE) ps

install: ## Create .venv and install the API's Python dependencies
	python3 -m venv .venv
	.venv/bin/pip install -r requirements.txt

api: ## Run the API with auto-reload at http://localhost:8000/docs
	.venv/bin/uvicorn app.main:app --reload

web-install: ## Install the frontend's npm packages
	cd frontend && npm install

web: ## Run the React dev server at http://localhost:5173 (needs 'make api' running)
	cd frontend && npm run dev
