-- psql, repository root. Run once in an empty TEST database.
SET search_path=revops_training,public;
\copy accounts FROM 'revops/data/accounts.csv' CSV HEADER
\copy contacts FROM 'revops/data/contacts.csv' CSV HEADER
\copy leads FROM 'revops/data/leads.csv' CSV HEADER
\copy opportunities FROM 'revops/data/opportunities.csv' CSV HEADER
\copy activities FROM 'revops/data/activities.csv' CSV HEADER
\copy transitions FROM 'revops/data/transitions.csv' CSV HEADER
\copy targets FROM 'revops/data/targets.csv' CSV HEADER
\copy campaigns FROM 'revops/data/campaigns.csv' CSV HEADER
