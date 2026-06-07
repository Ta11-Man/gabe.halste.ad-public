# Makefile for Gabe Halstead Portfolio

# Variables
PYTHON := python
HUGO := hugo
NPM := npm

# Phony targets
.PHONY: all build clean serve deploy help

# Default target
all: build

# Build the project
build:
	@echo "Generating projects..."
	$(PYTHON) generate_projects.py
	@echo "Optimizing images..."
	$(NPM) run optimize:images
	@echo "Minifying assets..."
	$(NPM) run minify
	@echo "Building with Hugo..."
	$(HUGO)

# Clean built files (optional, adjust based on need)
clean:
	@echo "Cleaning public directory..."
	if exist public rmdir /s /q public

# Serve the project locally
serve:
	@echo "Serving public directory..."
	cd public && npx serve -c serve.json

fast:
	@echo "Serving static directory..."
	cd static && npx serve -c serve.json

# Deploy to server (uses scp command from package.json)
deploy: build
	@echo "Deploying to server..."
	scp -P $(DEPLOY_PORT) -r public/* $(DEPLOY_USER)@$(DEPLOY_HOST):$(DEPLOY_PATH)

# Help command to list targets
help:
	@echo "Available commands:"
	@echo "  make build   - Build the website (generate, optimize, minify, hugo)"
	@echo "  make clean   - Remove the public directory"
	@echo "  make serve   - Serve the website locally"
	@echo "  make deploy  - Build and deploy to the server"
	@echo "  make all     - Default (runs build)"
