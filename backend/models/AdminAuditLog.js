const mongoose = require('mongoose');

const AdminAuditLogSchema = new mongoose.Schema({
  action: {
    type: String,
    required: true,
    trim: true,
  },
  targetType: {
    type: String,
    enum: ['user', 'report', 'wall_post', 'system'],
    default: 'system',
  },
  targetId: {
    type: String,
    default: '',
  },
  details: {
    type: String,
    default: '',
  },
}, { timestamps: true });

AdminAuditLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('AdminAuditLog', AdminAuditLogSchema);
