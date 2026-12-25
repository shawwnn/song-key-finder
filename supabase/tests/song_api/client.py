"""Local-only HTTP client for the disposable test stack."""
import json
import os
import urllib.error
import urllib.request
from urllib.parse import urlsplit

from tokens import token, uid

AUTH = os.environ["SONG_AUTH_URL"]
REST = os.environ["SONG_REST_URL"]
for url in (AUTH, REST):
    parts = urlsplit(url)
    if parts.scheme != "http" or parts.hostname != "127.0.0.1" or not parts.port or parts.username:
        raise ValueError("Only local test endpoints are allowed")
OPENER = urllib.request.build_opener(urllib.request.ProxyHandler({}))


def request(url, data=None, user=None):
    headers = {"Content-Type": "application/json"}
    if user:
        headers["Authorization"] = "Bearer " + token(user)
    req = urllib.request.Request(url, data=None if data is None else json.dumps(data).encode(), headers=headers)
    try:
        with OPENER.open(req, timeout=10) as response:
            return response.status, json.load(response)
    except urllib.error.HTTPError as error:
        return error.code, json.loads(error.read())


def rpc(name, args, user=None, status=200):
    code, body = request(REST + "/rpc/" + name, args, user)
    if code != status:
        raise AssertionError(f"{name} expected {status}, received {code}: {body}")
    return body
