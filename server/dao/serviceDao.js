import { sql, isDbConnected } from '../config/db.js'
import { mockData, getNextId } from '../data/mockData.js'

class ServiceDao {
  async getServices() {
    if (!isDbConnected()) return mockData.services.sort((a, b) => Number(a.service_id) - Number(b.service_id))
    const result = await sql.query`
      SELECT
        s.service_id,
        s.service_name,
        s.price,
        s.description,
        s.unit_name,
        s.image_url,
        c.category_name,
        c.category_code
      FROM dbo.Services s
      LEFT JOIN dbo.ServiceCategories c ON c.service_category_id = s.service_category_id
      WHERE s.is_active = 1
      ORDER BY s.service_id DESC
    `
    return result.recordset
  }

  async getDefaultCategoryId() {
    const result = await sql.query`
      SELECT TOP 1 service_category_id
      FROM dbo.ServiceCategories
      WHERE category_code = 'Other'
      ORDER BY service_category_id
    `
    if (result.recordset[0]) return result.recordset[0].service_category_id
    const inserted = await sql.query`
      INSERT INTO dbo.ServiceCategories (category_code, category_name, description)
      OUTPUT INSERTED.service_category_id
      VALUES ('Other', N'Dịch vụ khác', N'Dịch vụ phát sinh khác')
    `
    return inserted.recordset[0].service_category_id
  }

  async createService(payload) {
    const serviceName = payload.service_name || payload.serviceName
    const price = Number(payload.price || 0)
    const description = payload.description || ''
    if (!serviceName || price <= 0) throw new Error('Tên dịch vụ và giá phải hợp lệ.')

    if (!isDbConnected()) {
      const service = { service_id: getNextId(mockData.services, 'service_id'), service_name: serviceName, price, description }
      mockData.services.push(service)
      return service
    }

    const categoryId = payload.service_category_id || await this.getDefaultCategoryId()
    const result = await sql.query`
      INSERT INTO dbo.Services (service_category_id, service_code, service_name, price, unit_name, description, is_active)
      OUTPUT INSERTED.service_id, INSERTED.service_name, INSERTED.price, INSERTED.description
      VALUES (${categoryId}, ${`SVC${Date.now()}`.slice(0, 30)}, ${serviceName}, ${price}, N'Lần', ${description}, 1)
    `
    return result.recordset[0]
  }

  async updateService(serviceId, payload) {
    const serviceName = payload.service_name || payload.serviceName
    const price = Number(payload.price || 0)
    const description = payload.description || ''
    if (!serviceName || price <= 0) throw new Error('Tên dịch vụ và giá phải hợp lệ.')

    if (!isDbConnected()) {
      const service = mockData.services.find((item) => Number(item.service_id) === Number(serviceId))
      if (!service) return null
      service.service_name = serviceName
      service.price = price
      service.description = description
      return service
    }

    await sql.query`
      UPDATE dbo.Services
      SET service_name = ${serviceName}, price = ${price}, description = ${description}
      WHERE service_id = ${serviceId}
    `
    const services = await this.getServices()
    return services.find((item) => Number(item.service_id) === Number(serviceId)) || null
  }

  async deleteService(serviceId) {
    if (!isDbConnected()) {
      const index = mockData.services.findIndex((item) => Number(item.service_id) === Number(serviceId))
      if (index < 0) return false
      mockData.services.splice(index, 1)
      return true
    }
    const result = await sql.query`UPDATE dbo.Services SET is_active = 0 WHERE service_id = ${serviceId}`
    return result.rowsAffected?.[0] > 0
  }

  async getOrders() {
    if (!isDbConnected()) {
      return mockData.serviceUsages.map((order) => {
        const service = mockData.services.find((item) => Number(item.service_id) === Number(order.service_id)) || {}
        return { ...order, order_id: order.usage_id, service_name: service.service_name, price: service.price, total_price: Number(service.price || 0) * Number(order.quantity || 0), order_status: order.order_status || 'Ordered' }
      })
    }

    const result = await sql.query`
      SELECT
        so.service_order_id AS order_id,
        so.service_order_id AS usage_id,
        so.order_code,
        so.stay_id,
        so.customer_id,
        c.full_name AS guest_name,
        so.room_id,
        r.room_number,
        soi.service_id,
        s.service_name,
        soi.unit_price AS price,
        soi.quantity,
        so.total_amount AS total_price,
        so.order_status,
        so.ordered_at AS order_time
      FROM dbo.ServiceOrders so
      JOIN dbo.ServiceOrderItems soi ON soi.service_order_id = so.service_order_id
      JOIN dbo.Services s ON s.service_id = soi.service_id
      JOIN dbo.Customers c ON c.customer_id = so.customer_id
      JOIN dbo.Rooms r ON r.room_id = so.room_id
      ORDER BY so.service_order_id DESC
    `
    return result.recordset
  }

  async createOrder(payload) {
    let stayId = Number(payload.stay_id || payload.stayId)
    const serviceId = Number(payload.service_id || payload.serviceId)
    const quantity = Math.max(1, Number(payload.quantity || 1))
    if (!serviceId) throw new Error('Thiếu thông tin dịch vụ.')

    if (!isDbConnected()) {
      if (!stayId) {
        const active = mockData.stays.find((stay) => stay.status === 'Active')
        stayId = active?.stay_id
      }
      if (!stayId) throw new Error('Không có lượt ở đang hoạt động để gọi dịch vụ.')
      const order = { usage_id: getNextId(mockData.serviceUsages, 'usage_id'), stay_id: stayId, service_id: serviceId, quantity, order_status: 'Ordered', order_time: new Date().toISOString() }
      mockData.serviceUsages.push(order)
      return order
    }

    if (!stayId) {
      const activeStay = await sql.query`SELECT TOP 1 stay_id FROM dbo.Stays WHERE stay_status = 'Active' ORDER BY stay_id DESC`
      stayId = activeStay.recordset[0]?.stay_id
    }
    if (!stayId) throw new Error('Không có lượt ở đang hoạt động để gọi dịch vụ.')

    const result = await sql.query`
      EXEC dbo.sp_CreateServiceOrder
        @StayId = ${stayId},
        @ServiceId = ${serviceId},
        @Quantity = ${quantity},
        @RequestedByUserId = ${payload.requested_by_user_id || null},
        @OrderNote = ${payload.note || null}
    `
    return result.recordset[0]
  }

  async updateOrderStatus(orderId, status) {
    if (!isDbConnected()) {
      const order = mockData.serviceUsages.find((item) => Number(item.usage_id) === Number(orderId))
      if (!order) return null
      order.order_status = status
      return order
    }
    await sql.query`
      UPDATE dbo.ServiceOrders
      SET order_status = ${status},
          accepted_at = CASE WHEN ${status} = 'Accepted' THEN SYSUTCDATETIME() ELSE accepted_at END,
          completed_at = CASE WHEN ${status} = 'Completed' THEN SYSUTCDATETIME() ELSE completed_at END,
          cancelled_at = CASE WHEN ${status} = 'Cancelled' THEN SYSUTCDATETIME() ELSE cancelled_at END
      WHERE service_order_id = ${orderId}
    `
    const orders = await this.getOrders()
    return orders.find((item) => Number(item.order_id) === Number(orderId)) || null
  }
}

export default new ServiceDao()
