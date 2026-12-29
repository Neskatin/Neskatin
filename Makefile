.DEFAULT_GOAL := build
.PHONY: build preview help

OPEN := $(if $(filter Darwin,$(shell uname -s)),open,xdg-open)

build: source/node_modules ## Rebuild README.md and the images from source/profile.ts
	@node source/build.ts

preview: build ## Rebuild and open the preview in the browser
	@$(OPEN) source/preview.html

help: ## Show the available commands
	@grep -E '^[a-z]+:.*##' $(MAKEFILE_LIST) | sed -E 's/^([a-z]+):.*## (.*)/  make \1	\2/'

source/node_modules: source/package-lock.json
	@npm ci --prefix source --no-fund --no-audit
	@touch $@
