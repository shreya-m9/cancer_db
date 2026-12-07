FROM mysql:8.4

# Schema + seed data, baked into the image so file permissions are predictable.
COPY cancer_db_gen.sql /cancer_db/cancer_db_gen.sql
COPY data/ /cancer_db/data/
COPY docker/init.sh /docker-entrypoint-initdb.d/init.sh
RUN chmod -R a+rX /cancer_db && chmod 755 /docker-entrypoint-initdb.d/init.sh

CMD ["mysqld", "--local-infile=1"]
