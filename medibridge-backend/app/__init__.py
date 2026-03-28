from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from flask_migrate import Migrate
from flask_bcrypt import Bcrypt
from .config import config

db = SQLAlchemy()
jwt = JWTManager()
migrate = Migrate()
bcrypt = Bcrypt()

def create_app(config_name='default'):
    app = Flask(__name__)
    app.config.from_object(config[config_name])
    config[config_name].init_app(app)

    db.init_app(app)
    jwt.init_app(app)
    CORS(app, resources={r"/api/*": {"origins": app.config['FRONTEND_URL']}})
    migrate.init_app(app, db)
    bcrypt.init_app(app)

    # Import models to ensure they are registered with SQLAlchemy
    from .models.users import User
    from .models.entities import Entity
    from .models.audit_logs import AuditLog
    from .models.token_blocklist import TokenBlocklist

    # JWT blocklist check
    @jwt.token_in_blocklist_loader
    def check_if_token_revoked(jwt_header, jwt_payload: dict) -> bool:
        """Callback to check if a JTI is in the blocklist database."""
        jti = jwt_payload["jti"]
        token = db.session.scalar(db.select(TokenBlocklist).filter_by(jti=jti))
        return token is not None

    # Blueprint registrations
    from .routes.auth import auth_bp
    from .routes.onboarding import onboarding_bp
    from .routes.admin import admin_bp
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(onboarding_bp, url_prefix='/api/onboarding')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')

    return app
