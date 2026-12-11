# Patchbay — start and stop the viewer. Run it from this folder (or `make -C patchbay …` from the
# repository root); `make` alone lists what there is. Only what macOS ships is used: make, lsof, curl,
# nohup and open.

# The server's own variables are the defaults (PATCHBAY_HOST, PATCHBAY_PORT).
# `make start PORT=4174` overrides the port for that one command, so pass the same PORT= to the others.
HOST := $(or $(PATCHBAY_HOST),127.0.0.1)
PORT := $(or $(PATCHBAY_PORT),4173)
DATA := $(or $(PATCHBAY_DATA),data)
LOG  := $(DATA)/server.log
URL  := http://$(HOST):$(PORT)
ENV  := PATCHBAY_HOST="$(HOST)" PATCHBAY_PORT=$(PORT)

# The pid of the Patchbay server listening on $(PORT), or nothing.
PID := lsof -nP -a -t -iTCP:$(PORT) -sTCP:LISTEN 2>/dev/null | while read p; do ps -p $$p -o command= 2>/dev/null | grep -q 'server/index[.]ts' && echo $$p && break; done

# The one port a process listens on. The server steps to the next free port if the one it asked for is taken.

.PHONY: help start stop restart status logs open

help:
	@echo "Patchbay — the viewer at $(URL)"
	@echo "  make start     build the stylesheet, start the server in the background, open the browser"
	@echo "  make stop      stop it"
	@echo "  make restart   stop, then start"
	@echo "  make status    is it up and answering"
	@echo "  make logs      the last 50 lines of $(LOG), then follow it"
	@echo "  make open      open the viewer in the browser"
	@echo "  Another port: make start PORT=4174, and the same PORT= on every other command."

## Builds the stylesheet, starts the server in the background and waits until it answers on $(PORT).
start:
	@if [ -n "$$($(PID))" ]; then echo "Patchbay is already running — $(URL)"; exit 0; fi; \
	if lsof -nP -a -t -iTCP:$(PORT) -sTCP:LISTEN >/dev/null 2>&1; then \
		echo "Port $(PORT) is in use by another program. Free it, or use another: make start PORT=4174"; exit 1; \
	fi; \
	mkdir -p "$(DATA)" || exit 1; \
	out=$$(npm run --silent build:css 2>&1) || { printf '%s\n' "$$out"; echo "The stylesheet did not build."; exit 1; }; \
	printf '\n=== %s  make start\n' "$$(date '+%Y-%m-%d %H:%M:%S')" >> "$(LOG)"; \
	$(ENV) nohup node server/index.ts >> "$(LOG)" 2>&1 < /dev/null & \
	n=$$!; \
	i=0; ready=0; \
	while [ $$i -lt 75 ]; do \
		if ! kill -0 $$n 2>/dev/null; then \
			echo "Patchbay stopped while starting. The end of $(LOG):"; tail -n 15 "$(LOG)"; exit 1; \
		fi; \
		if curl -sf --max-time 2 $(URL)/api/state >/dev/null 2>&1; then ready=1; break; fi; \
		i=$$((i + 1)); sleep 0.2; \
	done; \
	at=$$(lsof -nP -a -p $$n -iTCP -sTCP:LISTEN -Fn 2>/dev/null | sed -n 's/^n.*:\([0-9]*\)$$/\1/p' | head -n 1); \
	if [ -z "$$at" ]; then echo "Patchbay (pid $$n) is not listening yet after 15 s. The log: make logs"; exit 1; fi; \
	if [ "$$at" != "$(PORT)" ]; then \
		echo "Port $(PORT) was taken as Patchbay started, so it listens on http://$(HOST):$$at instead (pid $$n)."; \
		echo "Use that port on every command: make status PORT=$$at   make stop PORT=$$at"; exit 1; \
	fi; \
	if [ $$ready != 1 ]; then echo "Patchbay (pid $$n) is not answering on $(URL) after 15 s. The log: make logs"; exit 1; fi; \
	echo "Patchbay is running — $(URL)   (pid $$n; log: $(LOG))"; \
	if [ "$$PATCHBAY_NO_OPEN" = "1" ]; then exit 0; fi; $(MAKE) --no-print-directory open

## SIGTERM is the server's own clean stop.
stop:
	@p="$$($(PID))"; \
	if [ -z "$$p" ]; then echo "Patchbay is not running on port $(PORT)."; exit 0; fi; \
	echo "Stopping Patchbay (pid $$p)…"; kill -TERM $$p; \
	i=0; \
	while kill -0 $$p 2>/dev/null; do \
		i=$$((i + 1)); \
		if [ $$i -gt 150 ]; then echo "It has not stopped after 15 s. The log: make logs. If it is stuck for good: kill -9 $$p"; exit 1; fi; \
		sleep 0.1; \
	done; \
	echo "Patchbay stopped."

restart:
	@$(MAKE) --no-print-directory stop && $(MAKE) --no-print-directory start

## Exit status is non-zero when the server is not running.
status:
	@p="$$($(PID))"; \
	if [ -z "$$p" ]; then echo "Patchbay is not running on port $(PORT)."; exit 1; \
	elif [ ! -n "$$(curl -sf --max-time 2 $(URL)/api/state 2>/dev/null)" ]; then echo "Patchbay is running (pid $$p) but not answering yet."; \
	else echo "Patchbay is running — $(URL)   (pid $$p, since $$(ps -p $$p -o lstart= | sed 's/[[:space:]]*$$//'))"; fi

## Following ends with Ctrl-C; the server keeps running.
logs:
	@if [ ! -f "$(LOG)" ]; then echo "There is no log yet. $(LOG) is written by make start."; exit 1; fi; \
	echo "Following $(LOG) — Ctrl-C stops following, not Patchbay."; \
	tail -n 50 -f "$(LOG)"

open:
	@open $(URL)
