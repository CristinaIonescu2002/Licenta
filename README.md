# Licenta
 

### Instructiuni

- front
    - ```npm run dev```
    - ```http://localhost:5173```
## Testare doar fronend cu docker
- `cd adoptipet-frontend`
- `docker build -t adoptipet-frontend .`
- `docker run -p 5173:3000 adoptipet-frontend`

- back
    - `http://localhost:8080/swagger-ui/index.html#/`

## Testare doar backend cu docker
- `cd adoptipet-backend`
- `docker build -t adoptipet-backend`
- `docker run -p 8080:8080 adoptipet-backend`

- figma
    - `https://www.figma.com/design/Xde92VPh85KzqMSJDFQjFm/Licenta?node-id=0-1&p=f&t=S7hpL2QJSG4LE1zp-0`

- iconite
    - `https://www.flaticon.com/`
### Comenzi

# Pornește tot proiectul
docker-compose up --build

# Oprește totul
docker-compose down

# Doar backend
docker-compose up backend

# Doar frontend
docker-compose up frontend

# Vezi containerele active
docker ps
