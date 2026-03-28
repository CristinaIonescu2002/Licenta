up: # pornire totala
	docker compose up

down: # opreste
	docker compose down

down_v: # opreste si sterge volume
	docker compose down -v

build:
	docker compose build

rebuild: # build + run
	# docker compose down
	docker compose up --build

backend:
	docker compose up backend

frontend:
	docker compose up frontend

db:
	docker compose up adoptipet-db

logs: # vedem loguri live daca implementam asta
	docker compose logs -f

ps: # ca sa vedem containerele active
	docker ps

stop: # opreste containerele - pt oprire temporara
	docker stop adoptipet-backend adoptipet-frontend adoptipet-db

