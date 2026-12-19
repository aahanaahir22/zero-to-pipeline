-- SYNTHETIC TEST FIXTURE ONLY; these are not historical prospects.
INSERT INTO campaign VALUES('SYN-01','Synthetic QA','synthetic','2026-01-01','2026-01-31');
INSERT INTO account VALUES('S1','Synthetic A','UAE','Services'),('S2','Synthetic B','UK','Services');
INSERT INTO contact VALUES('C1','S1','Owner'),('C2','S2','Manager');
INSERT INTO outreach VALUES('O1','SYN-01','C1','2026-01-01','LinkedIn','A'),('O2','SYN-01','C1','2026-01-03','LinkedIn','A'),('O3','SYN-01','C2','2026-01-01','LinkedIn','B');
INSERT INTO response VALUES('R1','O1','2026-01-02',1),('R2','O2','2026-01-04',1);
INSERT INTO meeting VALUES('M1','SYN-01','S1','2026-01-04'),('M2','SYN-01','S1','2026-01-05');
INSERT INTO opportunity VALUES('P1','SYN-01','S1','2026-01-01','Closed-won',1000,1,'2026-01-08',NULL),('P2','SYN-01','S2','2026-01-01','Discovery',2000,.25,NULL,NULL);
INSERT INTO stage_history VALUES('H1','P1','Outreach','2026-01-01'),('H2','P1','Discovery','2026-01-04'),('H3','P1','Closed-won','2026-01-08'),('H4','P2','Discovery','2026-01-05');
INSERT INTO quotation VALUES('Q1','P1',1,1200,'2026-01-05'),('Q2','P1',2,1000,'2026-01-07');
INSERT INTO payment VALUES('PAY1','P1',400,'2026-01-08'),('PAY2','P1',600,'2026-01-20');
