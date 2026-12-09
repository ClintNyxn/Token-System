import React from 'react'

const Welcome= () => {
    return(
        <div className="h-screen w-screen flex flex-col">
            <nav className="h-20 w-full flex justify-end items-center gap-8 px-8">
                <button>
                    <a href="/login">Login</a>
                </button>
                <button>
                    <a href="/signup">Sign-up</a>
                </button>
            </nav>
            <div className="flex-1 w-full flex justify-center items-center">
                <span>Welcome to Token System, Never forget a coupon again</span>
            </div>
        </div>
    )
}

export default Welcome
