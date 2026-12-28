DROP TABLE ztp_room_documents, ztp_room_events, ztp_room_sessions, ztp_room_invites, ztp_room_rate, ztp_deal_rooms;
REVOKE USAGE ON SCHEMA public FROM ztp_room_app;
REVOKE ztp_room_app FROM CURRENT_USER;
DROP ROLE ztp_room_app;
