// Sendpoint command handler
const db = require('../database/db');
module.exports = async (msg, args, sock) => {
  const from = msg.key.remoteJid;
  const isGroup = from.endsWith('@g.us');
  const sender = msg.key.participant || msg.key.remoteJid;
  if (!isGroup) {
    await sock.sendMessage(from, { text: 'Fitur ini hanya bisa digunakan di grup.' });
    return;
  }
  if (!args[0] || !/^\d{8,15}$/.test(args[0])) {
    await sock.sendMessage(from, { text: 'Format: !sendpoint [no hp tanpa +62/0], contoh: !sendpoint 81234567890' });
    return;
  }
  const targetJid = args[0].replace(/^0/, '') + '@s.whatsapp.net';
  const amount = parseInt(args[1]) || 1;
  if (amount < 1) {
    await sock.sendMessage(from, { text: 'Minimal transfer 1 poin.' });
    return;
  }
  if (targetJid === sender) {
    await sock.sendMessage(from, { text: 'Tidak bisa transfer ke diri sendiri.' });
    return;
  }
  db.get('SELECT point FROM users WHERE id = ?', [sender], (err, row) => {
    if (err || !row || row.point < amount) {
      sock.sendMessage(from, { text: 'Poin kamu tidak cukup.' });
      return;
    }
    db.run('UPDATE users SET point = point - ? WHERE id = ?', [amount, sender], (err2) => {
      if (err2) {
        sock.sendMessage(from, { text: 'Gagal mengurangi poin.' });
        return;
      }
      db.run('INSERT INTO users (id, name, point) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET point = point + ?;',
        [targetJid, '-', amount, amount], (err3) => {
        if (err3) {
          sock.sendMessage(from, { text: 'Gagal menambah poin ke penerima.' });
          return;
        }
        sock.sendMessage(from, { text: `Berhasil mengirim ${amount} poin ke ${args[0]}` });
      });
    });
  });
};
