from app.db import init_db, session_scope
from app.github_sync import sync_public

if __name__ == "__main__":
    init_db()
    session = session_scope()
    try:
        print(sync_public(session))
    finally:
        session.close()
