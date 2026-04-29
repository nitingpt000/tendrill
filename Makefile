.DEFAULT_GOAL := help

COMPOSE          ?= docker compose
COMPOSE_INFRA    := $(COMPOSE) -f docker-compose.yml
COMPOSE_FULL     := $(COMPOSE) -f docker-compose.yml -f docker-compose.app.yml
PNPM             ?= pnpm
API_DIR          := apps/api
WEB_DIR          := apps/web
TF_DIR           := infra/terraform
ENV              ?= dev

# ----------------------------------------------------------------------------
# help
# ----------------------------------------------------------------------------

.PHONY: help
help: ## Show this help
	@awk 'BEGIN {FS = ":.*##"; printf "\nTargets:\n"} /^[a-zA-Z_0-9-]+:.*?##/ { printf "  \033[36m%-20s\033[0m %s\n", $$1, $$2 }' $(MAKEFILE_LIST)

# ----------------------------------------------------------------------------
# infra (postgres + redis only)
# ----------------------------------------------------------------------------

.PHONY: up down restart ps logs psql redis-cli
up: ## Start postgres + redis
	$(COMPOSE_INFRA) up -d

down: ## Stop postgres + redis (keeps volumes)
	$(COMPOSE_INFRA) down

restart: ## Restart postgres + redis
	$(COMPOSE_INFRA) restart

ps: ## List compose containers
	$(COMPOSE_INFRA) ps

logs: ## Tail postgres + redis logs
	$(COMPOSE_INFRA) logs -f --tail=200

psql: ## Open a psql shell against the local Postgres
	$(COMPOSE_INFRA) exec postgres psql -U tendril -d tendril

redis-cli: ## Open a redis-cli shell against the local Redis
	$(COMPOSE_INFRA) exec redis redis-cli

# ----------------------------------------------------------------------------
# full stack (postgres + redis + api + web, all containerised)
# ----------------------------------------------------------------------------

.PHONY: stack-build stack-up stack-down stack-logs stack-rebuild
stack-build: ## Build api + web images
	$(COMPOSE_FULL) build

stack-up: ## Start the full containerised stack
	$(COMPOSE_FULL) up -d

stack-down: ## Stop the full stack
	$(COMPOSE_FULL) down

stack-logs: ## Tail full-stack logs
	$(COMPOSE_FULL) logs -f --tail=200

stack-rebuild: ## Rebuild and restart api + web
	$(COMPOSE_FULL) up -d --build api web

# ----------------------------------------------------------------------------
# database
# ----------------------------------------------------------------------------

.PHONY: db-generate db-migrate db-deploy db-seed db-reset db-studio
db-generate: ## Generate the Prisma client
	$(PNPM) --filter @tendrill/api run db:generate

db-migrate: ## Create + apply a migration in dev mode
	$(PNPM) --filter @tendrill/api run db:migrate

db-deploy: ## Apply pending migrations without prompts (CI / prod)
	$(PNPM) --filter @tendrill/api run db:migrate:deploy

db-seed: ## Load fixture data
	$(PNPM) --filter @tendrill/api run db:seed

db-reset: ## Drop, re-create, migrate, seed (destructive)
	$(PNPM) --filter @tendrill/api run db:reset

db-studio: ## Open Prisma Studio at http://localhost:5555
	$(PNPM) --filter @tendrill/api run db:studio

# ----------------------------------------------------------------------------
# app (host-side dev)
# ----------------------------------------------------------------------------

.PHONY: install dev api-dev web-dev typecheck lint test build clean
install: ## Install workspace dependencies
	$(PNPM) install

dev: ## Run web + api in watch mode (host)
	$(PNPM) dev

api-dev: ## Run only the API in watch mode
	$(PNPM) --filter @tendrill/api run dev

web-dev: ## Run only the web app in watch mode
	$(PNPM) --filter @tendrill/web run dev

typecheck: ## Typecheck the workspace
	$(PNPM) typecheck

lint: ## Lint the workspace
	$(PNPM) lint

test: ## Run all package tests
	$(PNPM) test

build: ## Build all apps (host)
	$(PNPM) build

clean: ## Remove dist / .next / .turbo / node_modules
	$(PNPM) clean

# ----------------------------------------------------------------------------
# bootstrap (one-shot for fresh clones)
# ----------------------------------------------------------------------------

.PHONY: bootstrap
bootstrap: install up db-deploy db-seed ## Install, start db, apply migrations, seed
	@echo "Bootstrap complete. Run 'make dev' to start the apps."

# ----------------------------------------------------------------------------
# terraform
# ----------------------------------------------------------------------------

.PHONY: tf-init tf-plan tf-apply tf-destroy tf-fmt tf-validate tf-output
tf-init: ## terraform init
	cd $(TF_DIR) && terraform init

tf-plan: ## terraform plan (ENV=dev by default)
	cd $(TF_DIR) && terraform plan -var "environment=$(ENV)" -out=tfplan-$(ENV)

tf-apply: ## terraform apply the most recent plan
	cd $(TF_DIR) && terraform apply tfplan-$(ENV)

tf-destroy: ## terraform destroy (DESTRUCTIVE — confirm twice)
	cd $(TF_DIR) && terraform destroy -var "environment=$(ENV)"

tf-fmt: ## terraform fmt -recursive
	cd $(TF_DIR) && terraform fmt -recursive

tf-validate: ## terraform validate
	cd $(TF_DIR) && terraform validate

tf-output: ## Show terraform outputs
	cd $(TF_DIR) && terraform output
