// Point leaderboard command handler
const db = require('../database/db');
module.exports = async (msg, args, sock) => {
  const from = msg.key.remoteJid;
  function getRank(point) {
    if (point >= 5001 && point <= 9000) return 'Mulyono';
    if (point >= 2001) return 'SSS';
    if (point >= 1001) return 'SS';
    if (point >= 901) return 'S';
    if (point >= 701) return 'AAA';
    if (point >= 601) return 'AA';
    if (point >= 500) return 'A';
    if (point >= 390) return 'B';
    if (point >= 270) return 'C';
    if (point >= 160) return 'D';
    if (point >= 76) return 'E';
    if (point >= 1) return 'F';
    return '-';
  }
  db.all('SELECT name, point FROM users ORDER BY point DESC LIMIT 10', [], async (err, rows) => {
    if (err || !rows || rows.length === 0) {
      await sock.sendMessage(from, { text: 'Belum ada data poin.' });
      return;
    }
    let text = '🏆 Top 10 Poin Leaderboard:\n\n';
    rows.forEach((row, i) => {
      text += `${i + 1}. ${row.name} — ${row.point} poin [${getRank(row.point)}]\n`;
    });
    await sock.sendMessage(from, { text });
  });
};
