##### Indicatii


- creare container + creare bs 
    - `docker run -d --name adoptipet-db -p 5432:5432 -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=adoptipet -v adoptipet_pgdata:/var/lib/postgresql/data postgres`
```
    docker run -d \
    --name adoptipet-db \
    -p 5432:5432 \
    -e POSTGRES_USER=postgres \
    -e POSTGRES_PASSWORD=postgres \
    -e POSTGRES_DB=adoptipet \
    -v adoptipet_pgdata:/var/lib/postgresql/data \
    postgres
```
- pornire container `docker start adoptipet-db`
- stergere container
    - `docker stop adoptipet-db`
    - `docker rm adoptipet-db`
    - `docker volume rm adoptipet_pgdata` - stergere tot inclusiv baza de date
