import standardRoom from '../../assets/rooms/standard-room.svg'
import deluxeRoom from '../../assets/rooms/deluxe-room.svg'
import premiumRoom from '../../assets/rooms/premium-room.svg'
import executiveRoom from '../../assets/rooms/executive-room.svg'
import familyRoom from '../../assets/rooms/family-room.svg'
import suiteRoom from '../../assets/rooms/suite-room.svg'
import presidentialSuite from '../../assets/rooms/presidential-suite.svg'

const roomVisuals = [
  {
    key: 'standard',
    match: ['standard', 'single'],
    name: '🏨 Standard Room',
    image: standardRoom,
    amenities: ['Wi‑Fi', 'TV', 'Điều hòa', 'Bàn làm việc'],
  },
  {
    key: 'deluxe',
    match: ['deluxe', 'double'],
    name: '🛏 Deluxe Room',
    image: deluxeRoom,
    amenities: ['Wi‑Fi', 'Mini bar', 'View phố', 'Breakfast'],
  },
  {
    key: 'premium',
    match: ['premium'],
    name: '👑 Premium Room',
    image: premiumRoom,
    amenities: ['Wi‑Fi', 'Bồn tắm', 'Smart TV', 'Coffee'],
  },
  {
    key: 'executive',
    match: ['executive'],
    name: '💎 Executive Room',
    image: executiveRoom,
    amenities: ['Lounge', 'Work desk', 'View cao', 'Mini bar'],
  },
  {
    key: 'family',
    match: ['family'],
    name: '🌟 Family Room',
    image: familyRoom,
    amenities: ['4 khách', 'Sofa', 'Kids area', 'Kitchenette'],
  },
  {
    key: 'suite',
    match: ['suite'],
    name: '🏛 Suite Room',
    image: suiteRoom,
    amenities: ['Living room', 'Bathtub', 'Butler', 'Sea view'],
  },
  {
    key: 'presidential',
    match: ['presidential'],
    name: '👑 Presidential Suite',
    image: presidentialSuite,
    amenities: ['VIP lounge', 'Private bar', 'Jacuzzi', 'Panorama'],
  },
]

export function getRoomVisual(typeName = '') {
  const normalized = String(typeName).toLowerCase()
  return roomVisuals.find((item) => item.match.some((keyword) => normalized.includes(keyword))) || roomVisuals[0]
}

export function applyCardTilt(event) {
  const card = event.currentTarget
  const rect = card.getBoundingClientRect()
  const x = event.clientX - rect.left
  const y = event.clientY - rect.top
  const rotateY = ((x / rect.width) - 0.5) * 8
  const rotateX = ((0.5 - y / rect.height)) * 8
  card.style.setProperty('--rotate-x', `${rotateX.toFixed(2)}deg`)
  card.style.setProperty('--rotate-y', `${rotateY.toFixed(2)}deg`)
}

export function resetCardTilt(event) {
  const card = event.currentTarget
  card.style.setProperty('--rotate-x', '0deg')
  card.style.setProperty('--rotate-y', '0deg')
}

export default roomVisuals
