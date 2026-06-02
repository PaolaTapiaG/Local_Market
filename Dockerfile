FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

COPY Practica2.sln ./
COPY Api/Api.csproj Api/
COPY Aplication/Aplication.csproj Aplication/
COPY Dominio/Dominio.csproj Dominio/
COPY Infraestructura/Infraestructura.csproj Infraestructura/

RUN dotnet restore Api/Api.csproj

COPY . .
RUN dotnet publish Api/Api.csproj -c Release -o /app/publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app
COPY --from=build /app/publish .

EXPOSE 8080
ENTRYPOINT ["dotnet", "Api.dll"]