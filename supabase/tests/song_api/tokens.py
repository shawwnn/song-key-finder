"""Ephemeral JWTs for synthetic fixture identities, with no sign-ins or passwords."""
import base64
import hashlib
import hmac
import json
import os
import time


def uid(number):
    return f"00000000-0000-4000-8000-{number:012d}"


def encode(value):
    return base64.urlsafe_b64encode(value).rstrip(b"=").decode()


def token(number):
    header = encode(b'{"alg":"HS256","typ":"JWT"}')
    identity = {"role": "service_role"} if number == "service" else {
        "sub": uid(number), "role": "authenticated", "aud": "authenticated"}
    claims = {**identity, "iat": int(time.time()), "exp": int(time.time()) + 3600}
    message = header + "." + encode(json.dumps(claims, separators=(",", ":")).encode())
    signature = hmac.new(os.environ["SONG_JWT_SECRET"].encode(), message.encode(), hashlib.sha256).digest()
    return message + "." + encode(signature)
