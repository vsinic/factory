from alembic import context

from glacier.db import Base, creer_moteur

with creer_moteur().connect() as connexion:
    context.configure(connection=connexion, target_metadata=Base.metadata)
    with context.begin_transaction():
        context.run_migrations()
