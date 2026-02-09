import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth import authenticate


@csrf_exempt
def login_view(request):

    # Handle preflight request
    if request.method == "OPTIONS":
        response = JsonResponse({}, status=200)
    elif request.method == "POST":
        try:
            body = json.loads(request.body)
        except json.JSONDecodeError:
            response = JsonResponse({"error": "Invalid JSON"}, status=400)
        else:
            email = body.get("email")
            password = body.get("password")

            if not email or not password:
                response = JsonResponse(
                    {"error": "email and password required"}, status=400
                )
            else:
                user = authenticate(username=email, password=password)

                if user is None:
                    response = JsonResponse(
                        {"error": "Invalid credentials"}, status=401
                    )
                else:
                    response = JsonResponse({
                        "message": "Login successful",
                        "user": {
                            "id": user.id,
                            "email": user.email,
                        },
                        "token": "mock-access-token",
                    })
    else:
        response = JsonResponse({"error": "POST required"}, status=405)

    # 🔥 ADD CORS HEADERS FOR ALL RESPONSES
    response["Access-Control-Allow-Origin"] = "*"
    response["Access-Control-Allow-Methods"] = "POST, OPTIONS"
    response["Access-Control-Allow-Headers"] = "Content-Type"

    return response
