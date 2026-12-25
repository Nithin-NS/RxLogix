-- Local development credentials only. Rotate all credentials for staging.
CREATE ROLE rx_app LOGIN PASSWORD 'rx-dev-only';
CREATE ROLE safety_app LOGIN PASSWORD 'safety-dev-only';
CREATE DATABASE rxlogix OWNER rx_app;
CREATE DATABASE safety OWNER safety_app;
REVOKE CONNECT ON DATABASE rxlogix FROM PUBLIC;
REVOKE CONNECT ON DATABASE safety FROM PUBLIC;
\connect rxlogix
SET ROLE rx_app;
\i /schema/leads.sql
RESET ROLE;
\connect safety
SET ROLE safety_app;
\i /schema/safety.sql
RESET ROLE;
