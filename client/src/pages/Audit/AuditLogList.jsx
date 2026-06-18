import { useEffect, useState } from 'react'
import { getAuditLogs } from '../../api/auditApi'
import formatDate from '../utils/formatDate'

export default function AuditLogList() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const res = await getAuditLogs({ limit: 100 })
        setLogs(res.data || [])
      } catch (err) {
        setError(err?.response?.data?.message || 'Không tải được audit log.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  return (
    <>
      <div className="page-header">
        <div>
          <span className="eyebrow">Security</span>
          <h1>Audit Logs</h1>
          <p>Theo dõi các thao tác quan trọng: đăng nhập, đặt phòng, check-in, check-out, đổi trạng thái phòng và tạo hóa đơn.</p>
        </div>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="table-wrap" style={{ marginTop: 16 }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Người dùng</th>
              <th>Hành động</th>
              <th>Đối tượng</th>
              <th>Thời gian</th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan="5" className="empty-state">Đang tải audit log...</td></tr>}
            {!loading && logs.length === 0 && <tr><td colSpan="5" className="empty-state">Chưa có audit log.</td></tr>}
            {logs.map((log) => (
              <tr key={log.audit_log_id}>
                <td>#{log.audit_log_id}</td>
                <td>{log.username || 'System'}</td>
                <td><span className="badge badge-Booked">{log.action_type}</span></td>
                <td>{log.entity_name} {log.entity_id ? `#${log.entity_id}` : ''}</td>
                <td>{formatDate(log.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
