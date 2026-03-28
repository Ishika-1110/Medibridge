import re
from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from .. import db
from ..models.users import User
from ..models.entities import Entity
from ..utils.response_helper import success_response, error_response
from ..utils.audit_logger import log_action

onboarding_bp = Blueprint('onboarding', __name__)

# Regex for validation
PINCODE_REGEX = r'^[1-9][0-9]{5}$'
PHONE_REGEX = r'^[6-9][0-9]{9}$'

@onboarding_bp.route('/submit', methods=['POST'])
@jwt_required()
def submit_onboarding():
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    
    if not user:
        return error_response("User not found", "USER_NOT_FOUND", 404)

    # Check if user already submitted onboarding
    if Entity.query.filter_by(user_id=user_id).first():
        return error_response("Onboarding already submitted for this user.", "ENTITY_EXISTS", 409)

    data = request.get_json()
    
    # Required fields check
    entity_type = data.get('entity_type')
    address = data.get('address')
    city = data.get('city')
    state = data.get('state')
    pincode = data.get('pincode')
    contact_number = data.get('contact_number')

    if not all([entity_type, address, city, state, pincode, contact_number]):
        return error_response("Missing required demographic fields", "FIELDS_REQUIRED", 400)

    # Role-specific required fields
    license_number = data.get('license_number')
    org_registration_number = data.get('org_registration_number')

    if user.role == 'seller' and not license_number:
        return error_response("License number is required for sellers", "LICENSE_REQUIRED", 400)
    
    if user.role == 'buyer' and entity_type == 'ngo' and not org_registration_number:
        return error_response("Registration number is required for NGOs", "REGISTRATION_REQUIRED", 400)

    # Validation
    if not re.match(PINCODE_REGEX, str(pincode)):
        return error_response("Invalid Indian pincode format", "INVALID_PINCODE", 400)
    
    if not re.match(PHONE_REGEX, str(contact_number)):
        return error_response("Invalid Indian mobile number format", "INVALID_PHONE", 400)

    # Create entity
    new_entity = Entity(
        user_id=user_id,
        entity_type=entity_type,
        license_number=license_number,
        org_registration_number=org_registration_number,
        address=address,
        city=city,
        state=state,
        pincode=pincode,
        lat=data.get('lat'),
        lng=data.get('lng'),
        contact_number=contact_number,
        approval_status='pending'
    )
    
    db.session.add(new_entity)
    db.session.commit()

    # Log action
    log_action(user_id, 'ONBOARDING_SUBMITTED', 'entity', new_entity.id, {"entity_type": entity_type})

    return success_response(message="Onboarding submitted successfully. Awaiting approval.", status_code=201)

@onboarding_bp.route('/status', methods=['GET'])
@jwt_required()
def get_onboarding_status():
    user_id = get_jwt_identity()
    entity = Entity.query.filter_by(user_id=user_id).first()
    
    if not entity:
        return success_response(data={"approval_status": None}, message="No onboarding submission found.")
    
    return success_response(data={
        "approval_status": entity.approval_status,
        "rejection_reason": entity.rejection_reason
    })
