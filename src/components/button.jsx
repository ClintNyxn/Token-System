import React from 'react'

const Button = ({text}) => {
  return (
      <button className='rounded-lg bg-black text-white px-3 py-2 hover:bg-gray-900 active:bg-gray-800'>{text}</button>
  )
}

export default Button
