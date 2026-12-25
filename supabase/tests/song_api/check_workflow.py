from client import REST, request, rpc, uid

args = {"p_actor": uid(1), "p_list": uid(6), "p_section": "praise", "p_position": 2,
        "p_selection": {"title": "New Grace", "key": "G", "youtubeUrl": "https://youtu.be/abcdefghijk",
                        "artist": "Sample"},
        "p_expected_item": None, "p_expected_version": None, "p_source": "manual",
        "p_leader": uid(11), "p_confirmed": False}
assert rpc("save_shared_setlist_song", args, "service")["status"] == "saved"
assert rpc("save_shared_setlist_song", args, "service")["status"] == "conflict"
matches = rpc("search_setlist_songs", {"p_setlist": uid(6), "p_query": "New Grace"}, 1)
assert len(matches) == 1
code, slots = request(REST + "/setlist_items?setlist_id=eq." + uid(6) + "&position=eq.2", user="service")
assert code == 200 and len(slots) == 1
slot = slots[0]
assert slot["service_key"] == "G" and slot["song_leader_member_id"] == uid(11)
assert rpc("update_shared_song_leader", {"p_actor": uid(1), "p_list": uid(6), "p_item": slot["id"],
    "p_source": "manual", "p_leader": None, "p_expected_source": "manual",
    "p_expected_leader": uid(11), "p_confirmed": False}, "service")["status"] == "saved"
assert rpc("remove_shared_song_slot", {"p_actor": uid(1), "p_list": uid(6), "p_item": slot["id"],
    "p_version": slot["song_version_id"], "p_confirmed": False}, "service")["status"] == "saved"
print("REST save, stale conflict, search, leader update and removal passed")

concerns = rpc("admin_read_song_duplicates", {"p_offset": 0}, 3)
concern = next(c for c in concerns if {c["song_a"], c["song_b"]} == {uid(8), uid(40)})
preview = rpc("admin_song_duplicate_preview", {"p_concern": concern["concern_id"]}, 3)
merge = {"p_concern": concern["concern_id"], "p_keep": uid(8), "p_token": "stale"}
assert rpc("admin_merge_songs", merge, 3, 400)["message"] == "MERGE_PREVIEW_CHANGED"
merge["p_token"] = preview["token"]
assert rpc("admin_merge_songs", merge, 3) == uid(8)
rpc("admin_correct_song_leader", {"p_setlist": uid(42), "p_item": uid(43), "p_leader": uid(11), "p_note": None}, 3)
history = rpc("read_setlist_song_history_with_leader",
              {"p_setlist": uid(6), "p_song": uid(8), "p_limit": 10, "p_offset": 0}, 1)
assert any(row["item_id"] == uid(43) and row["song_leader"] == "Singer A" for row in history)
assert all(row["song_id"] != uid(40) for row in rpc("search_setlist_songs",
    {"p_setlist": uid(6), "p_query": "Audit Song"}, 1))
assert any(row["action"] == "merged" for row in rpc("admin_read_song_audit", {"p_offset": 0}, 3))
print("REST guarded merge, correction, archived search and audit passed")
