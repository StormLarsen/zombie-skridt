const express = require('express');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/games', require('./routes/games'));
app.use('/api/games/:id/leaderboard', require('./routes/leaderboard'));
app.use('/api/games/:id/results', require('./routes/results'));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Zombie Skridt kører på http://localhost:${PORT}`);
});
