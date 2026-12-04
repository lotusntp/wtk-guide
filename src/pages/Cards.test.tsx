// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import Cards from './Cards'

afterEach(cleanup)

const mounts = [
  ['เต็กเลา', 'ม้า +1', 'horse-plus'],
  ['เจ้าหวงเฟยเตี้ยน', 'ม้า +1', 'horse-flyinglightning'],
  ['ตี้หลู', 'ม้า −1', 'horse-minus'],
  ['ต้าหยวน', 'ม้า −1', 'horse-dayuan'],
  ['เซ็กเธาว์ (ม้าแดง)', 'ม้า −1', 'horse-redhare'],
]

function renderCards(route = '/cards') {
  render(<MemoryRouter initialEntries={[route]}><Cards /></MemoryRouter>)
}

describe('mount card gallery', () => {
  it('shows all five supplied mounts as separate clickable images', () => {
    renderCards()
    expect(screen.getByRole('status').textContent).toBe('พบ 31 ใบ')
    fireEvent.click(screen.getByRole('button', { name: 'พาหนะ' }))
    expect(screen.getByRole('status').textContent).toBe('พบ 5 ใบ')
    expect(screen.getAllByRole('img')).toHaveLength(5)
    for (const [name, group, id] of mounts) {
      const photo = screen.getByRole('img', { name: `ภาพหน้าการ์ด ${name}` })
      const tile = photo.closest('button')!
      expect(photo.getAttribute('src')).toContain(`${id}.webp`)
      expect(within(tile).getByText(group)).toBeTruthy()
      fireEvent.click(tile)
      const dialog = within(screen.getByRole('dialog', { name }))
      expect(dialog.getByRole('img', { name: `ภาพหน้าการ์ด ${name}` }).getAttribute('src')).toContain(`${id}.webp`)
      expect(dialog.getAllByRole('img')).toHaveLength(1)
      fireEvent.click(dialog.getByRole('button', { name: 'ปิด' }))
    }
  })

  it('opens the horse category from a link, keeps it in large-image mode and searches by individual name', () => {
    renderCards('/cards?category=horse')
    expect(screen.getByRole('button', { name: 'พาหนะ' }).getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(screen.getByRole('button', { name: 'แสดงการ์ดแบบภาพใหญ่' }))
    expect(screen.getByRole('status').textContent).toBe('พบ 5 ใบ')
    fireEvent.change(screen.getByRole('textbox', { name: 'ค้นหาการ์ด' }), { target: { value: 'ต้าหยวน' } })
    expect(screen.getByRole('status').textContent).toBe('พบ 1 ใบ')
    expect(screen.getAllByRole('img')).toHaveLength(1)
    expect(screen.getByRole('img', { name: 'ภาพหน้าการ์ด ต้าหยวน' })).toBeTruthy()
  })
})
