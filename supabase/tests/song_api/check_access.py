from client import AUTH, REST, request, rpc, uid

code, user = request(AUTH + "/user", user=1)
assert code == 200 and user["id"] == uid(1), f"GoTrue user verification failed: {code}"
code, _ = request(REST + "/rpc/search_setlist_songs", {"p_setlist": uid(6), "p_query": "Audit Song"})
assert code in (401, 403, 404)
assert rpc("search_setlist_songs", {"p_setlist": uid(6), "p_query": "Audit Song"}, 1)
assert rpc("search_setlist_songs", {"p_setlist": uid(7), "p_query": "Audit Song"}, 1, 403)["message"] == (
    "SETLIST_ACCESS_DENIED"
)
assert rpc("admin_song_duplicate_count", {}, 1, 403)["message"] == "ADMIN_REQUIRED"
assert rpc("read_setlist_song_leaders", {"p_setlist": uid(6)}, 1)
assert rpc("search_setlist_songs", {"p_setlist": uid(7), "p_query": "Audit Song"}, "service")
code, _ = request(REST + "/rpc/save_shared_setlist_song", {"p_actor": uid(1), "p_list": uid(6),
    "p_section": "praise", "p_position": 2, "p_selection": {"title": "Bypass"},
    "p_expected_item": None, "p_expected_version": None, "p_source": None, "p_leader": None,
    "p_confirmed": False}, 1)
assert code in (403, 404)
code, _ = request(REST + "/rpc/update_setlist_song_details", {"p_setlist": uid(6), "p_section": "praise",
    "p_position": 1, "p_key": "G", "p_url": None, "p_set_key": True, "p_set_url": False}, 1)
assert code in (403, 404)
print("GoTrue verification and REST access boundaries passed")
