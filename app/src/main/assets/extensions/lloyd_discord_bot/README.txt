Lloyd Discord Bot Login (Firefox / Lloyd Browser Add-on)
=========================================================
สำหรับทดสอบเชื่อมต่อและจัดการ Discord Bot Token ของคุณเองผ่าน Official Discord API v10
(หมายเหตุ: Discord ไม่อนุญาตให้นำ Bot Token ไปล็อกอินหน้าเว็บ discord.com แบบบัญชีผู้ใช้ทั่วไปได้)

วิธีติดตั้งใน Lloyd Browser / Iceraven (Android):
1. แตกไฟล์ หรือเปลี่ยนนามสกุลไฟล์ .zip เป็น .xpi
2. หากเป็น add-on ที่ยังไม่ได้ sign ให้เปิดแท็บใหม่พิมพ์ about:config
   แล้วตั้งค่า xpinstall.signatures.required เป็น false (รองรับใน Nightly / Iceraven / Lloyd Browser)
3. ไปที่เมนู Add-ons -> ติดตั้งจากไฟล์ (.xpi / .zip)
4. เปิดไอคอน "Lloyd Bot Login" แล้ววาง Bot Token ของคุณเพื่อทดสอบได้ทันที

ไฟล์ภายใน:
- manifest.json  (WebExtension Manifest V2)
- popup.html / popup.css / popup.js
- icons/icon-48.png, icon-96.png, icon-128.png
