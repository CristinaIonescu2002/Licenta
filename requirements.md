# ✅ AdoptiPet - Requirements Dev

Acest fisier contine tot ce trebuie instalat inainte de a rula aplicatia local sau in containere.

---

## 🧱 Backend (Spring Boot)
**Limbaj:** Java 21  
**Build tool:** Maven (cu wrapper `./mvnw`)

### 📦 Dependinte importante (deja incluse in pom.xml):
- spring-boot-starter-web
- spring-boot-starter-data-jpa
- spring-boot-starter-security
- spring-boot-starter-validation
- spring-boot-starter-mail
- springdoc-openapi-starter-webmvc-ui
- flyway-core + flyway-database-postgresql
- postgresql
- mapstruct

🟢 **Nu necesita instalari separate** daca rulezi din Docker.

---

## ⚛️ Frontend (React + Vite + Tailwind)
**Limbaj:** TypeScript  
**Build tool:** Vite

### 📦 Pachete NPM necesare:
```bash
npm install axios react-router-dom lucide-react
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
npx shadcn-ui@latest init
npm install -g serve
```

### 📝 Configurari Tailwind
`tailwind.config.js`:
```js
content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"]
```

`src/index.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

---

## 🐳 Docker Comenzi utile
```bash
docker-compose up --build      # porneste tot
docker-compose down            # opreste tot
docker-compose logs -f backend # vezi loguri backend
```

---

## 🔗 Accese rapide
- Backend: http://localhost:8080
- Frontend: http://localhost:5173
- Swagger: http://localhost:8080/swagger-ui.html
- DBeaver DB: `localhost:5432`, database `adoptipet`, user/pass `postgres`