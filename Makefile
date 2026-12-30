# =============================================================================
# Makefile for the GitHub profile
#
# Shortcuts for the common development commands. Run `make` or `make help`
# to list all targets.
# =============================================================================

# setsid keeps the browser launch alive when the terminal closes right after make
OPEN := $(if $(filter Darwin,$(shell uname -s)),open,setsid xdg-open)

.DEFAULT_GOAL := help

.PHONY: help
help: ## Show this help
	@awk 'BEGIN {FS = ":.*##"; printf "Usage: make \033[36m<target>\033[0m\n\nTargets:\n"} \
		/^[a-zA-Z0-9_-]+:.*##/ { printf "  \033[36m%-15s\033[0m %s\n", $$1, $$2 }' $(MAKEFILE_LIST)

.PHONY: restore
restore: ## Install the locked dependencies
	pnpm install --frozen-lockfile

.PHONY: build
build: restore ## Rebuild README.md and the images from source/profile.ts
	pnpm run build

.PHONY: preview
preview: build ## Rebuild and open the preview in the browser
	$(OPEN) source/preview.html

.PHONY: format
format: ## Apply code formatting
	pnpm run format

.PHONY: lint
lint: ## Check formatting, code, and types
	pnpm run lint

.PHONY: lint-fix
lint-fix: ## Fix lint and formatting problems
	pnpm run lint:fix

.PHONY: outdated
outdated: ## List outdated packages
	pnpm outdated

.PHONY: clean
clean: ## Remove the local preview
	rm -f source/preview.html

.PHONY: check
check: restore lint build ## Run all pre-PR checks
