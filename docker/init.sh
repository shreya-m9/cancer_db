#!/bin/bash
# Runs once, on the container's first start (empty data volume).
# cd so the relative 'data/...' paths in LOAD DATA LOCAL INFILE resolve.
set -e
cd /cancer_db
mysql --local-infile=1 -uroot -p"$MYSQL_ROOT_PASSWORD" < cancer_db_gen.sql
