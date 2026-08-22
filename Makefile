.PHONY: dev dev-build build test test-unit test-coverage lint lint-fix typecheck format format-check clean help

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
# Cleanup
# ===========================================

clean: ## Clean build artifacts and containers
	docker compose down -v
	rm -rf dist node_modules coverage

# ===========================================
# Help
# ===========================================

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

.DEFAULT_GOAL := help
