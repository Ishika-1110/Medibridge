from flask import Blueprint, request
from flask_jwt_extended import (
    create_access_token, 
    create_refresh_token, 
    get_jwt_identity, 
    get_jwt, 
    jwt_required
)
from .. import db, bcrypt
from ..models.users import User
from ..models.token_blocklist import TokenBlocklist
from ..utils.response_helper import success_response, error_response

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    
    # Basic validation
    name = data.get('name')
    email = data.get('email')
    password = data.get('password')
    role = data.get('role')

    if not all([name, email, password, role]):
        return error_response("Missing required fields", "FIELDS_REQUIRED", 400)

    if role not in ['seller', 'buyer']:
        return error_response("Invalid role", "INVALID_ROLE", 400)

    if User.query.filter_by(email=email).first():
        return error_response("Email already registered", "EMAIL_EXISTS", 409)

    # Hash password and create user
    hashed_password = bcrypt.generate_password_hash(password).decode('utf-8')
    new_user = User(
        name=name,
        email=email,
        password_hash=hashed_password,
        role=role,
        status='pending'
    )
    
    db.session.add(new_user)
    db.session.commit()

    return success_response(message="User registered successfully. Status: Pending", status_code=201)

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    if not email or not password:
        return error_response("Email and password required", "CREDENTIALS_REQUIRED", 400)

    user = User.query.filter_by(email=email).first()

    if not user or not bcrypt.check_password_hash(user.password_hash, password):
        return error_response("Invalid email or password", "INVALID_CREDENTIALS", 401)

    if user.status == 'rejected':
        return error_response("Your account has been rejected. Please contact support.", "USER_REJECTED", 403)

    # Tokens
    access_token = create_access_token(identity=str(user.id))
    refresh_token = create_refresh_token(identity=str(user.id))

    return success_response(
        data={
            "access_token": access_token,
            "refresh_token": refresh_token,
            "user": user.to_dict()
        },
        message="Logged in successfully"
    )

@auth_bp.route('/refresh', methods=['POST'])
@jwt_required(refresh=True)
def refresh():
    identity = get_jwt_identity()
    access_token = create_access_token(identity=identity)
    return success_response(data={"access_token": access_token})

@auth_bp.route('/logout', methods=['POST'])
@jwt_required(refresh=True)
def logout():
    jti = get_jwt()["jti"]
    db.session.add(TokenBlocklist(jti=jti))
    db.session.commit()
    return success_response(message="Successfully logged out")

@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def get_me():
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    if not user:
        return error_response("User not found", "USER_NOT_FOUND", 404)
    return success_response(data=user.to_dict())
