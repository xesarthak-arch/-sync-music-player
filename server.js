const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

let roomState = {
    isPlaying: false,
    currentTime: 0,
    currentSong: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
};

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // Send current state to new user
    socket.emit('sync-state', roomState);

    socket.on('play-pause', (isPlaying) => {
        roomState.isPlaying = isPlaying;
        io.emit('sync-play-pause', isPlaying);
    });

    socket.on('seek', (time) => {
        roomState.currentTime = time;
        io.emit('sync-seek', time);
    });

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
    });
});

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
