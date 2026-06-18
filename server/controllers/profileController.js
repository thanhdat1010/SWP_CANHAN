import userDao from '../dao/userDao.js'

class ProfileController {
  async getProfile(req, res) {
    try {
      const accountId = req.user?.id
      if (!accountId) {
        return res.status(401).json({ message: 'Bạn cần đăng nhập để xem hồ sơ.' })
      }

      const user = await userDao.findById(accountId)
      if (!user) {
        return res.status(404).json({ message: 'Người dùng không tồn tại.' })
      }

      return res.status(200).json({
        profile: user.profile,
        account: {
          username: user.username,
          role: user.role,
          type: user.type,
        },
      })
    } catch (err) {
      return res.status(500).json({ message: err.message })
    }
  }

  async updateProfile(req, res) {
    try {
      const accountId = req.user?.id
      if (!accountId) {
        return res.status(401).json({ message: 'Bạn cần đăng nhập để cập nhật hồ sơ.' })
      }

      const { full_name, phone, address, dob } = req.body
      if (!full_name || !phone || !address || !dob) {
        return res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin hồ sơ.' })
      }

      const updated = await userDao.updateProfile(accountId, { full_name, phone, address, dob })
      if (!updated) {
        return res.status(404).json({ message: 'Không tìm thấy người dùng để cập nhật.' })
      }

      return res.status(200).json({ message: 'Cập nhật hồ sơ thành công.', profile: updated.profile })
    } catch (err) {
      return res.status(500).json({ message: err.message })
    }
  }
}

export default new ProfileController()
