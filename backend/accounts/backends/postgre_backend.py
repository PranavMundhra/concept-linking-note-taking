# accounts/backends/postgres_backend.py

from django.contrib.auth.backends import BaseBackend
from django.contrib.auth.models import User
from accounts.services.auth_service import authenticate_user


class PostgresAuthBackend(BaseBackend):
    def authenticate(self, request, username=None, password=None, **kwargs):
        """
        Django will call this during authenticate()
        """

        email = username  # Django passes username param

        result = authenticate_user(email=email, password=password)

        if result is None:
            return None

        user = User(
            id=result["id"],
            username=result["email"],
            email=result["email"],
            is_active=result["is_active"],
        )

        return user

    def get_user(self, user_id):
        return None
