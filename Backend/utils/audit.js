import { AuditLog } from '../models/AuditLog.js'

export function audit(req, action, target = '', meta = {}) {
  AuditLog.create({
    actor: req.user?._id,
    actorEmail: req.user?.email || 'system',
    action,
    target,
    meta,
  }).catch(() => {})
}
