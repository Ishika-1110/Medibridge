from .. import db
from ..models.audit_logs import AuditLog

def log_action(actor_id, action, target_type=None, target_id=None, metadata=None):
    """
    Synchronously records a user action into the audit_logs table.
    Call this AFTER db.session.commit() for the primary action to ensure data consistency.
    """
    try:
        log = AuditLog(
            actor_id=actor_id,
            action=action,
            target_type=target_type,
            target_id=target_id,
            metadata_json=metadata
        )
        db.session.add(log)
        db.session.commit()
        return True
    except Exception as e:
        # In a real app, we might log this error to a file or monitoring service
        print(f"FAILED TO WRITE AUDIT LOG: {str(e)}")
        return False
        
# Action names used in Phase 1:
# USER_REGISTERED (future)
# ONBOARDING_SUBMITTED
# ENTITY_APPROVED
# ENTITY_REJECTED
