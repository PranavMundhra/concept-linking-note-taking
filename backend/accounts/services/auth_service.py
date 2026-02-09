def authenticate_user(email: str, password: str):
    MOCK_USERS = {
        "user1@example.com" : {
            "id":1,
            "email" : "user1@example.com",
            "password" : "123456",
            "is_active" : True,
            "role" : "user"
        },
        "user2@example.com" : {
            "id":2,
            "email" : "user2@example.com",
            "password" : "123456",
            "is_active" : True,
            "role" : "user"
        }
    }


    user = MOCK_USERS.get(email)

    if not user:
        return None
    
    if user["password"] != password:
        return None
    
    return {
        "id":user["id"],
        "email":user["email"],
        "role":user["role"],
        "is_active":user["is_active"],
    }
