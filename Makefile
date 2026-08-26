.PHONY: dev dev-build build test test-unit test-coverage test-e2e lint lint-fix typecheck format format-check docker-build prod-build prod-up prod-down prod-logs clean help

# ===========================================
# Development
# ===========================================
# No db-* targets: ZeroHourClock has no database (ADR-002).

dev: ## Start development environment
	docker compose up

dev-build: ## Rebuild and start development environment
	docker compose up --build

build: ## Production build (local, outside Docker)
	npm run build

# ===========================================
# Testing
# ===========================================

test: ## Run all tests
	npm test

test-unit: ## Run unit/component tests
	npm run test:unit

test-coverage: ## Run tests with coverage
	npm run test:coverage

test-e2e: ## Run E2E tests (Playwright, real mobile-viewport browser)
	npm run test:e2e

# ===========================================
# Code Quality
# ===========================================

lint: ## Run linter
	npm run lint

lint-fix: ## Fix linting issues
	npm run lint:fix

typecheck: ## Run TypeScript type check
	npm run typecheck

format: ## Format code
	npm run format

format-check: ## Check formatting without writing
	npm run format:check

# ===========================================
# Production
# ===========================================
# No database service: ZeroHourClock has no backend (ADR-002) — the only
# production service is Caddy, serving the static build on a loopback-only
# port. The VPS's own host-level Caddy reverse_proxy's the real domain to
# it and owns TLS (ADR-007, supersedes ADR-004). Optionally set APP_PORT
# in .env (see .env.example).

docker-build: ## Build the production Docker image (Caddy runner stage)
	docker build --target runner -t zerohourclock:latest .

prod-build: ## Build production images via docker compose
	docker compose -f docker-compose.prod.yml build

prod-up: ## Start production environment
	docker compose -f docker-compose.prod.yml up -d

prod-down: ## Stop production environment
	docker compose -f docker-compose.prod.yml down

prod-logs: ## View production logs
	docker compose -f docker-compose.prod.yml logs -f

# ===========================================
# Cleanup
# ===========================================

clean: ## Clean build artifacts and containers
	docker compose down -v
	rm -rf dist node_modules coverage test-results playwright-report

# ===========================================
# Help
# ===========================================

help: ## Show this help
	@grep -E '^[a-zA-Z0-9_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

.DEFAULT_GOAL := help
