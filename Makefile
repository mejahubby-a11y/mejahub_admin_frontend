.PHONY: install dev build typecheck lint format format-check test coverage ci

install:
	npm install

dev:
	npm run dev

build:
	npm run build

typecheck:
	npm run typecheck

lint:
	npm run lint

format:
	npm run format

format-check:
	npm run format:check

test:
	npm run test

coverage:
	npm run test:coverage

ci: typecheck lint format-check coverage
