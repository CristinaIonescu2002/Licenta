FROM eclipse-temurin:21-jdk-alpine

# Seteaza directorul de lucru
WORKDIR /app

# Copiaza tot codul în container
COPY . .

# Ruleaza build cu Maven wrapper (fara teste)
RUN ./mvnw clean package -DskipTests

# Ruleaza aplicatia
CMD ["java", "-jar", "target/adoptipet-backend-0.0.1-SNAPSHOT.jar"]
