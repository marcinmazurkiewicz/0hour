#!/bin/bash

set -e

echo "Setting up ZeroHourClock..."

if ! command -v docker &> /dev/null; then
    echo "Docker not found. Please install Docker first: https://get.docker.com"
    exit 1
fi

if ! docker compose version &> /dev/null; then
    echo "Docker Compose plugin not found. Please install/update Docker."
    exit 1
fi

# No .env is required for development (no server-side config, no
# secrets — see ADR-002). Production needs one non-secret variable,
# SITE_ADDRESS; see .env.example and DEPLOYMENT.md.

echo "Starting the development environment..."
docker compose up --build -d

echo ""
echo "Setup complete."
echo ""
echo "Next steps:"
echo "   1. Open http://localhost:5173"
echo ""
echo "Commands:"
echo "   make dev       - Start development (foreground)"
echo "   make test      - Run tests"
echo "   make test-e2e  - Run end-to-end tests"
echo "   make help      - Show all commands"
