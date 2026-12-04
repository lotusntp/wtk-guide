import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="panel mx-auto max-w-lg p-8 text-center">
      <h1 className="h-title">ไม่พบหน้านี้</h1>
      <p className="mt-2 muted">ทัพหลงทาง! กลับไปตั้งหลักที่หน้าแรกก่อน</p>
      <Link to="/" className="btn-gold mt-6">กลับหน้าแรก</Link>
    </div>
  )
}
