import { useEffect, useState } from 'react'
import { TextFlippingBoard } from './TextFlippingBoard'

const MESSAGES = [
  'DESIGNED FOR THE DETAILS',
  'COPY · PASTE · SHIP',
  'ACCESSIBLE BY DEFAULT',
  'TOKENS IN EVERY PIXEL',
]

export default function TextFlippingBoardPreview() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % MESSAGES.length), 4200)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="demo-stack" style={{ alignItems: 'center' }}>
      <TextFlippingBoard text={MESSAGES[index]} />
      <span className="demo-hint">Airport-style split-flap board · cycles messages</span>
    </div>
  )
}
