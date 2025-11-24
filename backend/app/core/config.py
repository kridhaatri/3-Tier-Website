from urllib.parse import quote

# Azure SQL Credentials - Direct (No .env complexity!)
AZURE_SQL_SERVER = "ritserver.database.windows.net"
AZURE_SQL_DATABASE = "ritserver"
AZURE_SQL_USERNAME = "ritserver@ritserver"
AZURE_SQL_PASSWORD = "Ritesh@12345"

# Security
SECRET_KEY = "your-secret-key-here-change-in-production"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

# CORS
FRONTEND_URL = "http:/52.138.215.74:80"


class Settings:
    """Simple settings class without pydantic complexity"""
    
    def __init__(self):
        self.AZURE_SQL_SERVER = AZURE_SQL_SERVER
        self.AZURE_SQL_DATABASE = AZURE_SQL_DATABASE
        self.AZURE_SQL_USERNAME = AZURE_SQL_USERNAME
        self.AZURE_SQL_PASSWORD = AZURE_SQL_PASSWORD
        self.SECRET_KEY = SECRET_KEY
        self.ALGORITHM = ALGORITHM
        self.ACCESS_TOKEN_EXPIRE_MINUTES = ACCESS_TOKEN_EXPIRE_MINUTES
        self.FRONTEND_URL = FRONTEND_URL
    
    @property
    def DATABASE_URL(self) -> str:
        # URL-encode password for special characters
        encoded_password = quote(self.AZURE_SQL_PASSWORD, safe='')
        return (
            f"mssql+pymssql://{self.AZURE_SQL_USERNAME}:{encoded_password}"
            f"@{self.AZURE_SQL_SERVER}:1433/{self.AZURE_SQL_DATABASE}"
        )


settings = Settings()
print(f"✅ Server configured for: {settings.AZURE_SQL_SERVER}")
