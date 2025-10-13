import React from 'react'
import VideoComponent from './videoComponent'
import ChatComponent from './chatComponent'

function ParentComponent() {
    return (
        <div>ParentComponent
            <VideoComponent />
            <ChatComponent />
        </div>
    )
}

export default ParentComponent