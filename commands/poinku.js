// Poinku command handler
const db = require('../database/db');
module.exports = async (msg, args, sock) => {
  const from = msg.key.remoteJid;
  const sender = msg.key.participant || msg.key.remoteJid;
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
  db.get('SELECT name, point FROM users WHERE id = ?', [sender], async (err, row) => {
    if (err || !row) {
      await sock.sendMessage(from, { text: 'Kamu belum punya poin.' });
      return;
    }
    const text = `👤 ${row.name}\nPoin: ${row.point}\nRank: ${getRank(row.point)}`;
    await sock.sendMessage(from, { text });
  });
};
