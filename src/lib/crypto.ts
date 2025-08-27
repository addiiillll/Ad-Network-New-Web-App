import crypto from "crypto"
import CryptoJS from "crypto-js"

const API_KEY_SECRET = process.env.API_KEY_SECRET || "fallback-secret-key"

export function generateApiKey(): string {
  return `ak_${crypto.randomBytes(32).toString("hex")}`
}

export function generateApiSecret(): string {
  return crypto.randomBytes(64).toString("hex")
}

export function encryptApiSecret(secret: string): string {
  return CryptoJS.AES.encrypt(secret, API_KEY_SECRET).toString()
}

export function decryptApiSecret(encryptedSecret: string): string {
  const bytes = CryptoJS.AES.decrypt(encryptedSecret, API_KEY_SECRET)
  return bytes.toString(CryptoJS.enc.Utf8)
}

export function hashPassword(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const bcrypt = require("bcryptjs")
    bcrypt.hash(password, 12, (err: Error, hash: string) => {
      if (err) reject(err)
      else resolve(hash)
    })
  })
}

export function verifyPassword(password: string, hash: string): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const bcrypt = require("bcryptjs")
    bcrypt.compare(password, hash, (err: Error, result: boolean) => {
      if (err) reject(err)
      else resolve(result)
    })
  })
}
