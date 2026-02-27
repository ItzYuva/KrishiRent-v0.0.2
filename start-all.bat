@echo off
echo Starting Discovery Server...
start "Discovery Server" cmd /k "cd discovery-server && ..\mvnw.cmd spring-boot:run"
echo Waiting 15 seconds for Discovery Server to boot...
timeout /t 15

echo Starting API Gateway...
start "API Gateway" cmd /k "cd api-gateway && ..\mvnw.cmd spring-boot:run"

echo Starting Microservices...
start "User Service" cmd /k "cd user-service && ..\mvnw.cmd spring-boot:run"
start "Equipment Service" cmd /k "cd equipment-service && ..\mvnw.cmd spring-boot:run"
start "Booking Service" cmd /k "cd booking-service && ..\mvnw.cmd spring-boot:run"
start "Payment Service" cmd /k "cd payment-service && ..\mvnw.cmd spring-boot:run"

echo All services are starting up!

echo Starting Frontend Server...
start "KrishiRent Frontend" cmd /k "cd krishirent-frontend && npm start"

echo KrishiRent completely launched!
