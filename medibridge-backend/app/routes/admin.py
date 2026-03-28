from flask import Blueprint, request
from sqlalchemy import select, desc
from .. import db
from ..models.users import User
from ..models.entities import Entity
from ..models.audit_logs import AuditLog
from ..middleware.decorators import role_required
from ..utils.response_helper import success_response, error_response
from ..utils.audit_logger import log_action
from flask_jwt_extended import get_jwt_identity

admin_bp = Blueprint('admin', __name__)

@admin_bp.route('/entities/pending', methods=['GET'])
@role_required('admin')
def get_pending_entities():
    """
    Returns only entities where approval_status is 'pending'.
    Joined with user info (name, email, role).
    """
    stmt = (
        select(Entity, User)
        .join(User, Entity.user_id == User.id)
        .where(Entity.approval_status == 'pending')
        .order_by(Entity.created_at.asc()) # Oldest first for fair processing
    )
    
    results = db.session.execute(stmt).all()
    
    pending_list = []
    for entity, user in results:
        data = entity.to_dict()
        data['user_name'] = user.name
        data['user_email'] = user.email
        data['user_role'] = user.role
        pending_list.append(data)
        
    return success_response(data=pending_list)

@admin_bp.route('/entities/all', methods=['GET'])
@role_required('admin')
def get_all_entities():
    """
    Returns all entities with filtering by status, entity_type, and city.
    """
    status = request.args.get('status')
    entity_type = request.args.get('entity_type')
    city = request.args.get('city')
    page = request.args.get('page', 1, type=int)
    per_page = 20

    stmt = select(Entity, User).join(User, Entity.user_id == User.id)
    
    if status:
        stmt = stmt.where(Entity.approval_status == status)
    if entity_type:
        stmt = stmt.where(Entity.entity_type == entity_type)
    if city:
        stmt = stmt.where(Entity.city.ilike(f"%{city}%"))

    stmt = stmt.order_by(desc(Entity.created_at))
    
    # Simple pagination
    results = db.session.execute(stmt).all()
    
    all_list = []
    for entity, user in results:
        data = entity.to_dict()
        data['user_name'] = user.name
        data['user_email'] = user.email
        all_list.append(data)
        
    return success_response(data=all_list)

@admin_bp.route('/entities/<int:entity_id>/approve', methods=['POST'])
@role_required('admin')
def approve_entity(entity_id):
    admin_id = get_jwt_identity()
    entity = db.session.get(Entity, entity_id)

    if not entity:
        return error_response("Entity not found", "ENTITY_NOT_FOUND", 404)
    
    if entity.approval_status == 'approved':
        return success_response(message="Entity already approved")

    user = db.session.get(User, entity.user_id)
    
    try:
        entity.approval_status = 'approved'
        user.status = 'approved' # Synchronized status
        db.session.commit()
        
        log_action(admin_id, 'ENTITY_APPROVED', 'entity', entity.id, {
            "user_id": user.id,
            "entity_type": entity.entity_type
        })
        
        return success_response(message=f"Entity {entity_id} approved successfully")
    except Exception as e:
        db.session.rollback()
        return error_response(f"Approval failed: {str(e)}", "TRANSACTION_FAILED", 500)

@admin_bp.route('/entities/<int:entity_id>/reject', methods=['POST'])
@role_required('admin')
def reject_entity(entity_id):
    admin_id = get_jwt_identity()
    data = request.get_json()
    reason = data.get('rejection_reason')

    if not reason or len(reason) < 10:
        return error_response("Rejection reason required (min 10 chars)", "REASON_REQUIRED", 400)

    entity = db.session.get(Entity, entity_id)
    if not entity:
        return error_response("Entity not found", "ENTITY_NOT_FOUND", 404)

    user = db.session.get(User, entity.user_id)
    
    try:
        entity.approval_status = 'rejected'
        entity.rejection_reason = reason
        user.status = 'rejected' # Synchronized status
        db.session.commit()
        
        log_action(admin_id, 'ENTITY_REJECTED', 'entity', entity.id, {
            "user_id": user.id,
            "reason": reason
        })
        
        return success_response(message=f"Entity {entity_id} rejected successfully")
    except Exception as e:
        db.session.rollback()
        return error_response(f"Rejection failed: {str(e)}", "TRANSACTION_FAILED", 500)

@admin_bp.route('/audit-logs', methods=['GET'])
@role_required('admin')
def get_audit_logs():
    """
    Returns paginated list of all audit logs.
    """
    stmt = select(AuditLog).order_by(desc(AuditLog.timestamp)).limit(100)
    results = db.session.execute(stmt).scalars().all()
    
    return success_response(data=[log.to_dict() for log in results])
