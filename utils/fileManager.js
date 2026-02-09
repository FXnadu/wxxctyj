// utils/fileManager.js
const fs = wx.getFileSystemManager()

const fileManager = {
  /**
   * 写入文件（自动处理JSON序列化）
   * @param {string} filePath 
   * @param {any} data 
   * @param {boolean} [isJson=true] 是否自动JSON序列化
   */
  async writeFile(filePath, data, isJson = true) {
    try {
      await this.ensureDirExists(filePath)
      const content = isJson ? JSON.stringify(data) : data
      return this._exec('writeFile', { filePath, data: content, encoding: 'utf8' })
    } catch (err) {
      console.error('写入文件失败:', err)
      throw new Error(`文件写入失败: ${err.errMsg || err.message}`)
    }
  },

  /**
   * 读取文件（自动处理JSON解析）
   * @param {string} filePath 
   * @param {boolean} [isJson=true] 是否自动解析JSON
   */
  async readFile(filePath, isJson = true) {
    try {
      const res = await this._exec('readFile', { filePath, encoding: 'utf8' })
      return isJson ? JSON.parse(res.data) : res.data
    } catch (err) {
      if (err.errMsg.includes('no such file')) {
        return isJson ? null : '' // 根据需求返回对应类型的空值
      }
      console.error('读取文件失败:', err)
      throw err
    }
  },

  /** 确保目录存在 */
  async ensureDirExists(filePath) {
    const dirPath = filePath.substring(0, filePath.lastIndexOf('/'))
    try {
      await this._exec('access', { path: dirPath })
    } catch {
      await this._exec('mkdir', { dirPath, recursive: true })
    }
  },

  /** 通用执行方法 */
  _exec(method, options) {
    return new Promise((resolve, reject) => {
      fs[method]({
        ...options,
        success: resolve,
        fail: reject
      })
    })
  },

  saveFile: (tempFilePath) => fileManager._exec('saveFile', { tempFilePath }),
  getFileInfo: (filePath) => fileManager._exec('getFileInfo', { filePath }),
  removeSavedFile: (filePath) => fileManager._exec('removeSavedFile', { filePath }),
  access: (path) => fileManager._exec('access', { path }),

  // 新增实用方法
  async fileExists(filePath) {
    try {
      await this.access(filePath)
      return true
    } catch {
      return false
    }
  },


  async appendFile(filePath, data, isJson = true) {
    const content = isJson ? JSON.stringify(data) : data
    return this._exec('appendFile', { 
      filePath, 
      data: content + '\n', 
      encoding: 'utf8' 
    })
  }
}

module.exports = fileManager
